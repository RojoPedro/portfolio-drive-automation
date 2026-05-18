export type Project = {
  id: string;
  titolo: string;
  is_top_3: boolean;
  descrizione_breve: string;
  descrizione_dettagliata: string;
  link_prova?: string;

  /**
   * Required for the components (Hero tile, Carousel card, SideTab banner).
   * `getProjects()` fills these via fallback chain from the optional fields below
   * when the canonical `data.json` doesn't set them explicitly.
   */
  video_loop: string;
  hover_asset: string;

  // ─── Canonical schema (used by /public/projects/<id>/data.json) ────────────
  /** Static preview shown in the BestStuff hover card and as ultimate fallback. */
  cover?: string;
  /** 16:9 demo. First choice for carousel cards, side-tab banner, BestStuff backdrop. */
  video_landscape?: string;
  /** 9:16 demo (TikTok-like). Used for narrow Hero tiles. */
  video_portrait?: string;
  /** 1:1 demo. Used for square Hero tiles. */
  video_square?: string;
  /** Tech tag chips shown in the side-tab. */
  stack?: string[];
  /** Extra media for the side-tab gallery — paths to images or videos. */
  gallery?: string[];
};
