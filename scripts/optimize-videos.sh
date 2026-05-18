#!/usr/bin/env bash
# Optimize every .mp4 under public/projects/* that's larger than the threshold.
# Re-encodes to H.264, 1280px max dimension (keeps aspect), CRF 28, faststart,
# no audio, web-friendly pixel format. Replaces the original in place.
#
# Usage:
#   scripts/optimize-videos.sh              # optimize files > 3 MB
#   scripts/optimize-videos.sh --force      # re-encode every video
#   scripts/optimize-videos.sh --threshold=5  # custom threshold in MB

set -euo pipefail

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "✗ ffmpeg not found. Install with: brew install ffmpeg"
  exit 1
fi

FORCE=0
THRESHOLD_MB=3
for arg in "$@"; do
  case "$arg" in
    --force) FORCE=1 ;;
    --threshold=*) THRESHOLD_MB="${arg#*=}" ;;
    *) echo "Unknown arg: $arg"; exit 1 ;;
  esac
done

THRESHOLD_BYTES=$((THRESHOLD_MB * 1024 * 1024))
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
shopt -s nullglob

filesize() {
  if stat -f%z "$1" >/dev/null 2>&1; then
    stat -f%z "$1"          # macOS
  else
    stat -c%s "$1"          # GNU/Linux
  fi
}

printf "Threshold: %d MB  Force: %s\n\n" "$THRESHOLD_MB" "$([ "$FORCE" -eq 1 ] && echo yes || echo no)"

total_before=0
total_after=0
processed=0
skipped=0

for project_dir in "$ROOT"/public/projects/*/; do
  for video in "$project_dir"*.mp4; do
    [ -f "$video" ] || continue
    size=$(filesize "$video")
    size_mb=$((size / 1024 / 1024))

    if [ "$FORCE" -eq 0 ] && [ "$size" -le "$THRESHOLD_BYTES" ]; then
      printf "  • %s  %d MB  (skip)\n" "${video#$ROOT/}" "$size_mb"
      skipped=$((skipped + 1))
      continue
    fi

    printf "  → %s  %d MB → " "${video#$ROOT/}" "$size_mb"

    tmp="${video%.mp4}.tmp.mp4"
    ffmpeg -y -loglevel error -i "$video" \
      -vcodec libx264 -crf 28 -preset slow \
      -pix_fmt yuv420p -movflags +faststart \
      -vf "scale=1280:1280:force_original_aspect_ratio=decrease" \
      -an "$tmp"

    new_size=$(filesize "$tmp")
    new_mb=$((new_size / 1024 / 1024))
    pct=$(awk -v a="$size" -v b="$new_size" 'BEGIN { printf "%.0f", (1 - b/a) * 100 }')
    printf "%d MB  (-%s%%)\n" "$new_mb" "$pct"

    mv "$tmp" "$video"
    total_before=$((total_before + size))
    total_after=$((total_after + new_size))
    processed=$((processed + 1))
  done
done

if [ "$processed" -gt 0 ]; then
  saved=$((total_before - total_after))
  saved_mb=$((saved / 1024 / 1024))
  printf "\nDone. %d optimized, %d skipped. Saved %d MB total.\n" "$processed" "$skipped" "$saved_mb"
else
  printf "\nDone. Nothing to do (everything already under %d MB).\n" "$THRESHOLD_MB"
fi
