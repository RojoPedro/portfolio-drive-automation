import VideoLoop from "./VideoLoop";

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;

type Props = {
  src: string;
  className?: string;
  alt?: string;
};

export default function MediaAsset({ src, className, alt = "" }: Props) {
  if (VIDEO_EXT.test(src)) {
    return <VideoLoop src={src} className={className} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}
