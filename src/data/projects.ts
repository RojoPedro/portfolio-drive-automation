import type { Project } from "@/types/project";

const SAMPLE_VIDEOS = [
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",
  "https://test-videos.co.uk/vids/sintel/mp4/h264/360/Sintel_360_10s_1MB.mp4",
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_2MB.mp4",
  "https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_2MB.mp4",
];

let _vIndex = 0;
const v = (_name: string) => SAMPLE_VIDEOS[_vIndex++ % SAMPLE_VIDEOS.length];

const PROJECTS: Project[] = [
  {
    id: "aurora-sketch",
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
    id: "pulse-studio",
    titolo: "AI Aircraft",
    is_top_3: true,
    descrizione_breve: "Sequencer audio nel browser per producer indie.",
    descrizione_dettagliata:
      "Pulse Studio è una DAW leggera che gira nel browser: step sequencer, libreria di sample integrata e export multi-formato. Audio processing via WebAudio + AudioWorklet per latenze sotto i 10ms.",
    link_prova: "https://example.com/pulse",
    video_loop: v("ElephantsDream"),
    hover_asset: v("ElephantsDream"),
  },
  {
    id: "drift-atlas",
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

export async function getProjects(): Promise<Project[]> {
  await new Promise((r) => setTimeout(r, 0));
  return PROJECTS;
}

export async function getTopProjects(): Promise<Project[]> {
  const all = await getProjects();
  return all.filter((p) => p.is_top_3).slice(0, 3);
}
