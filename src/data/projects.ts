import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Project } from "@/types/project";

// Local, deduplicated placeholder media. Using the 3 real project files instead
// of third-party URLs means the browser fetches at most 3 clips + 3 covers,
// caches them, and every Hero/carousel tile reuses them from cache — no
// external latency, no 20-way bandwidth contention on a slow remote host.
const LOCAL_MEDIA = [
  {
    video: "/projects/grandeschermo/landscape.mp4",
    cover: "/projects/grandeschermo/cover.jpg",
  },
  {
    video: "/projects/sandy/landscape.mp4",
    cover: "/projects/sandy/cover.jpg",
  },
  {
    video: "/projects/mangiamore/landscape.mp4",
    cover: "/projects/mangiamore/cover.jpg",
  },
];

let _vIndex = 0;
const v = (_name: string) => LOCAL_MEDIA[_vIndex++ % LOCAL_MEDIA.length].video;

// ── Placeholders (used until a real /public/projects/<id>/data.json exists) ──
const MOCK_PROJECTS: Project[] = [
  {
    id: "grandeschermo",
    titolo: "Grandeschermo",
    is_top_3: true,
    descrizione_breve: "Tool di sketching collaborativo in tempo reale.",
    descrizione_dettagliata:
      "Aurora Sketch è una lavagna collaborativa pensata per team distribuiti. Sincronizzazione CRDT, presenza live e un motore di rendering vettoriale custom che gestisce migliaia di tratti senza scatti. Costruito con Next.js, Yjs e WebGL.",
    link_prova: "https://example.com/aurora",
    video_loop: v("BigBuckBunny"),
    hover_asset: v("BigBuckBunny"),
  },
  {
    id: "sandy",
    titolo: "Sandy",
    is_top_3: true,
    descrizione_breve: "Mappa interattiva per veri esploratori.",
    descrizione_dettagliata:
      "Sandy trasforma cammini casuali in storie. Tracciamento GPS, suggerimenti generativi di percorsi e una galleria condivisa di derive urbane. Stack: React Native, Mapbox, Supabase.",
    link_prova: "https://example.com/drift",
    video_loop: v("Sintel"),
    hover_asset: v("Sintel"),
  },
  {
    id: "northern-loop",
    titolo: "Northern Loop",
    is_top_3: false,
    descrizione_breve: "Generatore di loop ambient ispirato a paesaggi nordici.",
    descrizione_dettagliata:
      "Northern Loop genera tappeti ambient infiniti partendo da poche note seed. Sintesi granulare in tempo reale, export stem e preset condivisibili.",
    video_loop: v("ForBiggerBlazes"),
    hover_asset: v("ForBiggerBlazes"),
  },
  {
    id: "vector-drift",
    titolo: "Vector Drift",
    is_top_3: false,
    descrizione_breve: "Editor SVG con animazioni dichiarative.",
    descrizione_dettagliata:
      "Vector Drift è un editor SVG focalizzato sulle animazioni: timeline visuale, curve di easing custom e export verso Lottie e Framer Motion.",
    link_prova: "https://example.com/vector",
    video_loop: v("ForBiggerEscapes"),
    hover_asset: v("ForBiggerEscapes"),
  },
  {
    id: "echo-frame",
    titolo: "Echo Frame",
    is_top_3: false,
    descrizione_breve: "Cornice digitale che impara cosa ami guardare.",
    descrizione_dettagliata:
      "Echo Frame è un display da appendere che cura la propria galleria nel tempo: ML on-device per capire cosa attira il tuo sguardo, integrazione con Drive e Photos.",
    video_loop: v("ForBiggerFun"),
    hover_asset: v("ForBiggerFun"),
  },
  {
    id: "cinder-co",
    titolo: "Cinder & Co.",
    is_top_3: false,
    descrizione_breve: "E-commerce headless per piccoli artigiani.",
    descrizione_dettagliata:
      "Cinder & Co. è uno starter e-commerce: storefront Next.js, CMS Sanity, checkout Stripe, e una dashboard analitica essenziale.",
    link_prova: "https://example.com/cinder",
    video_loop: v("ForBiggerJoyrides"),
    hover_asset: v("ForBiggerJoyrides"),
  },
  {
    id: "mira-visual",
    titolo: "Mira Visual",
    is_top_3: false,
    descrizione_breve: "Search visivo basato su embedding multimodali.",
    descrizione_dettagliata:
      "Mira Visual indicizza la tua libreria immagini con CLIP e permette ricerche semantiche miste testo+immagine. Vector store Qdrant, frontend Remix.",
    video_loop: v("ForBiggerMeltdowns"),
    hover_asset: v("ForBiggerMeltdowns"),
  },
  {
    id: "halo-process",
    titolo: "Halo Process",
    is_top_3: false,
    descrizione_breve: "Orchestrator visuale per pipeline ETL.",
    descrizione_dettagliata:
      "Halo Process è un mini Airflow visuale: trascini nodi, colleghi step, e ottieni una pipeline schedulata con retry e osservabilità integrata.",
    video_loop: v("SubaruOutbackOnStreetAndDirt"),
    hover_asset: v("SubaruOutbackOnStreetAndDirt"),
  },
  {
    id: "quartz-engine",
    titolo: "Quartz Engine",
    is_top_3: false,
    descrizione_breve: "Engine 2D minimale per game jam veloci.",
    descrizione_dettagliata:
      "Quartz Engine è un game engine 2D essenziale, pensato per game jam: scene system, input mapper e una pipeline di asset super leggera.",
    link_prova: "https://example.com/quartz",
    video_loop: v("TearsOfSteel"),
    hover_asset: v("TearsOfSteel"),
  },
];

// Point every placeholder at matched local media: a clip plus the cover that
// doubles as its video poster. Real /public/projects/<id>/data.json entries
// override these by id in getProjects().
MOCK_PROJECTS.forEach((p, i) => {
  const m = LOCAL_MEDIA[i % LOCAL_MEDIA.length];
  p.video_loop = m.video;
  p.hover_asset = m.video;
  p.cover = m.cover;
});

// ── Filesystem loader: reads /public/projects/<id>/data.json ────────────────
const PROJECTS_DIR = path.join(process.cwd(), "public", "projects");

type RawProject = Partial<Project> & { id: string; titolo: string };

async function loadFromFilesystem(): Promise<RawProject[]> {
  try {
    const entries = await readdir(PROJECTS_DIR, { withFileTypes: true });
    const folders = entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name);

    const out: RawProject[] = [];
    for (const folder of folders) {
      const dataPath = path.join(PROJECTS_DIR, folder, "data.json");
      try {
        const raw = await readFile(dataPath, "utf-8");
        const parsed = JSON.parse(raw) as RawProject;
        if (!parsed.id || !parsed.titolo) continue;
        out.push(parsed);
      } catch {
        // No data.json in this folder, or invalid JSON — skip silently.
      }
    }
    return out;
  } catch {
    return [];
  }
}

function normalize(raw: RawProject): Project {
  const video_loop =
    raw.video_loop ??
    raw.video_landscape ??
    raw.video_square ??
    raw.video_portrait ??
    raw.cover ??
    "";
  // Prefer video for the BestStuff thumbnail (so the card animates by default)
  // and for the section's super-blurred backdrop. Only fall back to the static
  // `cover` image when no video is available — or set `hover_asset` explicitly
  // in data.json to override.
  const hover_asset =
    raw.hover_asset ??
    raw.video_landscape ??
    raw.video_square ??
    raw.video_portrait ??
    raw.cover ??
    "";
  return {
    id: raw.id,
    titolo: raw.titolo,
    is_top_3: raw.is_top_3 ?? false,
    descrizione_breve: raw.descrizione_breve ?? "",
    descrizione_dettagliata: raw.descrizione_dettagliata ?? "",
    link_prova: raw.link_prova,
    cover: raw.cover,
    video_landscape: raw.video_landscape,
    video_portrait: raw.video_portrait,
    video_square: raw.video_square,
    stack: raw.stack,
    gallery: raw.gallery,
    video_loop,
    hover_asset,
  };
}

export async function getProjects(): Promise<Project[]> {
  const fsProjects = await loadFromFilesystem();
  const fsById = new Map(fsProjects.map((p) => [p.id, p]));

  // Real FS entries override mocks by id; preserves the original mock order.
  const merged: RawProject[] = MOCK_PROJECTS.map((m) => fsById.get(m.id) ?? m);

  // Append any FS-only project not present in the mock list.
  for (const p of fsProjects) {
    if (!MOCK_PROJECTS.some((m) => m.id === p.id)) merged.push(p);
  }

  return merged.map(normalize);
}

export async function getTopProjects(): Promise<Project[]> {
  const all = await getProjects();
  return all.filter((p) => p.is_top_3).slice(0, 3);
}
