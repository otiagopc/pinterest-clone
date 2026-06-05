// config e dados iniciais
export const DEFAULT_UNIVERSES = ["COLD SKETCHES", "MIDNIGHT RADIO", "LO-FI DIARIES", "ANALOG DREAMS"];
export const TYPE_TO_UNIVERSE = {
  image: "COLD SKETCHES",
  audio: "MIDNIGHT RADIO",
  text: "LO-FI DIARIES",
  video: "ANALOG DREAMS"
};

export const TYPE_SUBTYPES = {
  image: ["polaroid", "collage"],
  audio: ["voice", "upload"],
  text: ["diary", "list", "bookmark"],
  video: ["gif", "upload", "youtube"]
};


export const SUBTYPE_LABELS = {
  polaroid: "Foto Polaroid Única [img]",
  collage: "Colagem de Scrapbook (até 3 imgs) [colg]",
  voice: "Gravar Nota de Voz (Microfone) [rec]",
  upload: "Carregar Arquivo Local (MP3/WAV/MP4) [file]",
  diary: "Nota de Diário datilografada [txt]",
  list: "Lista de Tarefas interativa [list]",
  bookmark: "Link de Referência clássico [link]",
  youtube: "Vídeo do YouTube incorporado [yt]",
  gif: "GIF Animado em Loop [gif]"
};

export const DEFAULT_VIBES = ["nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "decay", "album-single"];

export const SVG_PLACEHOLDER = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%230c0d0d'/><rect x='10' y='10' width='380' height='380' fill='none' stroke='%232b2e2e' stroke-width='1'/><line x1='10' y1='10' x2='390' y2='390' stroke='%231b1d1d' stroke-width='1'/><line x1='390' y1='10' x2='10' y2='390' stroke='%231b1d1d' stroke-width='1'/><circle cx='200' cy='200' r='80' fill='none' stroke='%232b2e2e' stroke-width='1' stroke-dasharray='4,4'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='11' fill='%23808383' letter-spacing='2'>[NO_FILE_CONNECTED]</text><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='8' fill='%23808383'>SYS_ERR: 404_VOID</text></svg>`;

export const COLLAGE_PLACEHOLDERS = [
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23f0ede6'/><rect x='15' y='15' width='170' height='140' fill='%230c0d0d'/><line x1='15' y1='15' x2='185' y2='155' stroke='%23151717' stroke-width='1'/><text x='50%' y='87%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='8' fill='%23808383'>POLAROID_RAW</text></svg>`,
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23082545'/><rect x='10' y='10' width='180' height='180' fill='none' stroke='%23ffffff' stroke-width='1' stroke-dasharray='2,2' opacity='0.5'/><path d='M 100,170 Q 70,120 100,50 Q 130,120 100,170 Z' fill='none' stroke='%23ffffff' stroke-width='1.5' opacity='0.75'/><line x1='100' y1='170' x2='100' y2='50' stroke='%23ffffff' stroke-width='1' opacity='0.75'/><text x='50%' y='92%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='8' fill='%23ffffff' opacity='0.8'>CYANOTYPE_CLIP</text></svg>`,
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23041005'/><circle cx='100' cy='100' r='80' fill='none' stroke='%230a3a0c' stroke-width='1'/><line x1='100' y1='20' x2='100' y2='180' stroke='%230a3a0c' stroke-width='0.5'/><line x1='20' y1='100' x2='180' y2='100' stroke='%230a3a0c' stroke-width='0.5'/><path d='M 20,100 Q 60,30 100,100 T 180,100' fill='none' stroke='%2300ff00' stroke-width='1.5' opacity='0.85'/><text x='50%' y='92%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='8' fill='%2300ff00' opacity='0.8'>OSCILLO_SCAN</text></svg>`
];

export const MOCK_PINS = [];

// estado global da aplicacao em memoria
export let state = {
  pins: [],
  universes: [],
  collections: [],
  filters: {
    search: "",
    universe: "all",
    status: "all",
    type: "all",
    vibe: "all",
    favorites: false
  },
  activeTheme: "noir",
  playingPinId: null,
  externalAudio: null,
  activeDetailPinId: null
};
