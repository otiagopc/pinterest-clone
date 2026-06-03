


// config e dados iniciais
const DEFAULT_UNIVERSES = ["COLD SKETCHES", "MIDNIGHT RADIO", "LO-FI DIARIES", "ANALOG DREAMS", "NET ARCHIVES"];
const TYPE_TO_UNIVERSE = {
  image: "COLD SKETCHES",
  audio: "MIDNIGHT RADIO",
  text: "LO-FI DIARIES",
  video: "ANALOG DREAMS",
  link: "NET ARCHIVES"
};

function getUniverseForPin(type) {
  return TYPE_TO_UNIVERSE[type] || "COLD SKETCHES";
}
const TYPE_SUBTYPES = {
  image: ["polaroid", "collage"],
  audio: ["voice", "upload"],
  text: ["diary", "list"],
  link: ["bookmark", "youtube"],
  video: ["gif", "upload"]
};
const SUBTYPE_LABELS = {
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
const DEFAULT_VIBES = ["nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "decay", "projeto-zine", "album-single"];


const SVG_PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23151717'/><line x1='0' y1='0' x2='400' y2='400' stroke='%232b2e2e' stroke-width='2'/><line x1='400' y1='0' x2='0' y2='400' stroke='%232b2e2e' stroke-width='2'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='14' fill='%23808383'>[REGISTRO_VISUAL]</text></svg>";

const MOCK_IMG_ALBUM = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23151717'/><circle cx='200' cy='200' r='120' fill='none' stroke='%232b2e2e' stroke-width='8'/><circle cx='200' cy='200' r='90' fill='none' stroke='%23808383' stroke-width='2' stroke-dasharray='5,5'/><circle cx='200' cy='200' r='60' fill='none' stroke='%232b2e2e' stroke-width='4'/><circle cx='200' cy='200' r='20' fill='%23d1cdc4'/><text x='50%' y='90%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='12' fill='%23808383'>[CAPA_DE_ALBUM_REG]</text></svg>";

const MOCK_IMG_SKETCH = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23151717'/><path d='M 40,40 L 360,360 M 360,40 L 40,360' stroke='%232b2e2e' stroke-width='1'/><rect x='80' y='80' width='240' height='240' fill='none' stroke='%23808383' stroke-width='2' stroke-dasharray='10,5'/><text x='50%' y='90%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='12' fill='%23SKETCH_DIGITALIZADO_09]</text></svg>";

const MOCK_IMG_NIGHT = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23151717'/><circle cx='200' cy='200' r='140' fill='none' stroke='%232b2e2e' stroke-width='1'/><circle cx='200' cy='200' r='80' fill='none' stroke='%232b2e2e' stroke-width='1'/><line x1='200' y1='30' x2='200' y2='370' stroke='%232b2e2e' stroke-width='1'/><line x1='30' y1='200' x2='370' y2='200' stroke='%232b2e2e' stroke-width='1'/><path d='M 100,200 Q 150,50 200,200 T 300,200' fill='none' stroke='%23437d9f' stroke-width='3'/><text x='50%' y='90%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='12' fill='%23808383'>[CENA_NOTURNA_CRT]</text></svg>";

const COLLAGE_PLACEHOLDERS = [
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23151717'/><line x1='10' y1='10' x2='190' y2='190' stroke='%232b2e2e' stroke-width='1'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%23808383'>[COLAGEM_01]</text></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%231d2118'/><circle cx='100' cy='100' r='50' fill='none' stroke='%23313829' stroke-width='1'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%23808383'>[COLAGEM_02]</text></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='100%' height='100%' fill='%23101c23'/><rect x='40' y='40' width='120' height='120' fill='none' stroke='%231c303c' stroke-width='1'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%23808383'>[COLAGEM_03]</text></svg>"
];

const MOCK_PINS = [
  {
    id: "reg-1",
    title: "Capa do Álbum Inacabado",
    type: "image",
    subtype: "polaroid",
    universe: "COLD SKETCHES",
    status: "em progresso",
    favorite: true,
    vibes: ["midnight", "noisy", "decay"],
    imageUrl: MOCK_IMG_ALBUM,
    description: "Estudo visual para o single de estreia. Textura granulada e cores lavadas para refletir a sonoridade lo-fi. Foto tirada em uma câmera analógica de rolo antigo com defeito de revelação.",
    createdAt: "2026-05-18T23:12:00-03:00"
  },
  {
    id: "reg-3",
    title: "Rascunho de Letra - Eco do Silêncio",
    type: "text",
    subtype: "diary",
    universe: "LO-FI DIARIES",
    status: "ideia",
    favorite: false,
    vibes: ["intimate", "nostalgic", "soft"],
    textContent: "as luzes da avenida\npiscam sem pressa\num eco do silêncio\nque você deixou aqui\ngravado em fitas velhas\nque ninguém mais vai ouvir.",
    description: "Esboço de letra escrito no trem sob chuva leve. Vibe nostálgica e intimista. Talvez vire letra para o Universo Midnight Radio.",
    createdAt: "2026-05-22T18:30:00-03:00"
  },
  {
    id: "reg-5",
    title: "Inspiração Estética: Tumblr de Arquivo",
    type: "link",
    subtype: "bookmark",
    universe: "NET ARCHIVES",
    status: "ideia",
    favorite: false,
    vibes: ["dreamy", "nostalgic"],
    linkUrl: "https://cargocollective.com/",
    linkLabel: "Cargo Collective Archive",
    description: "Excelente moodboard de zines digitais e designs antigos. Referência importante de tipografia editorial e texturas de papel escaneado.",
    createdAt: "2026-05-10T14:22:00-03:00"
  },
  {
    id: "reg-7",
    title: "Ilustração Digitalizada #09",
    type: "image",
    subtype: "polaroid",
    universe: "COLD SKETCHES",
    status: "em progresso",
    favorite: false,
    vibes: ["lonely", "soft", "decay"],
    imageUrl: MOCK_IMG_SKETCH,
    description: "Sketch de caneta digitalizado e levemente dessaturado. Expressa a solidão urbana e sensação analógica digital que procuro nessa era.",
    createdAt: "2026-05-21T11:40:00-03:00"
  },
  {
    id: "reg-9",
    title: "Cena Noturna da Cidade",
    type: "image",
    subtype: "polaroid",
    universe: "COLD SKETCHES",
    status: "ideia",
    favorite: false,
    vibes: ["midnight", "neon", "rain"],
    imageUrl: MOCK_IMG_NIGHT,
    description: "Referência visual de luzes de neon refletidas na calçada molhada durante a chuva de ontem à noite. Inspiração para textura.",
    createdAt: "2026-05-23T19:00:00-03:00"
  }
];


// estado global do app
let state = {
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
  externalAudio: null
};


// controle de midias locais com indexeddb
class MediaStorage {
  constructor() {
    this.dbName = "creative_archive_media";
    this.storeName = "assets";
    this.db = null;
  }

  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };

      request.onsuccess = (e) => {
        this.db = e.target.result;
        resolve(this.db);
      };

      request.onerror = (e) => {
        console.error("IndexedDB opening failed:", e.target.error);
        reject(e.target.error);
      };
    });
  }

  saveMedia(file) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const key = `file-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.put(file, key);

      request.onsuccess = () => {
        resolve(key);
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }

  getMedia(key) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const transaction = this.db.transaction([this.storeName], "readonly");
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = (e) => {
        resolve(e.target.result); 
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }

  deleteMedia(key) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }
}

const mediaStorage = new MediaStorage();


function resolveMediaSrc(srcString, element, property = "src") {
  if (!srcString) return;

  if (srcString.startsWith("db://")) {
    const dbKey = srcString.replace("db://", "");
    mediaStorage.getMedia(dbKey).then(blob => {
      if (blob) {
        const objectURL = URL.createObjectURL(blob);
        element[property] = objectURL;
      } else {
        console.warn("Blob not found for key:", dbKey);
      }
    }).catch(err => {
      console.error("Failed to load local media blob:", err);
    });
  } else {
    element[property] = srcString;
  }
}


function getDefaultSubtype(type) {
  switch (type) {
    case "image": return "polaroid";
    case "audio": return "upload";
    case "text": return "diary";
    case "link": return "bookmark";
    case "video": return "gif";
    default: return "";
  }
}

function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  let videoId = "";
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    videoId = match[2];
  }
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : "";
}


function setupDragDropZone(zoneId, inputId, previewId) {
  const zone = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!zone || !input) return;

  
  input.onclick = (e) => {
    e.stopPropagation();
  };

  zone.onclick = () => {
    input.click();
  };

  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    zone.classList.add("drag-over");
  });

  zone.addEventListener("dragleave", () => {
    zone.classList.remove("drag-over");
  });

  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("drag-over");
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileSelected(file, input, preview);
    }
  });

  input.onchange = () => {
    if (input.files && input.files.length > 0) {
      handleFileSelected(input.files[0], input, preview);
    }
  };
}

function handleFileSelected(file, input, previewElement) {
  if (!file) return;

  if (previewElement) {
    previewElement.style.display = "block";
    previewElement.innerHTML = `<span>Carregando arquivo...</span>`;
  }

  mediaStorage.saveMedia(file).then(key => {
    const dbUrl = "db://" + key;
    input.dataset.dbUrl = dbUrl;

    if (previewElement) {
      previewElement.innerHTML = "";
      if (file.type.startsWith("image/")) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.alt = file.name;
        previewElement.appendChild(img);
      } else if (file.type.startsWith("audio/")) {
        previewElement.innerHTML = `<span style="color:var(--accent-color);">[ÁUDIO PRONTO: ${limitString(file.name, 25)}]</span>`;
      } else if (file.type.startsWith("video/") || file.name.endsWith(".gif")) {
        previewElement.innerHTML = `<span style="color:var(--accent-color);">[MÍDIA PRONTA: ${limitString(file.name, 25)}]</span>`;
      } else {
        previewElement.innerHTML = `<span>[CARREGADO: ${limitString(file.name, 25)}]</span>`;
      }
    }
  }).catch(err => {
    console.error("Erro ao salvar arquivo no IndexedDB:", err);
    if (previewElement) {
      previewElement.innerHTML = `<span style="color:var(--heart-active);">Erro ao carregar</span>`;
    }
  });
}

function setupAllDragDropZones() {
  setupDragDropZone("imageSingleDropZone", "imageSingleFileInput", "imageSinglePreview");
  setupDragDropZone("collageDropZone1", "collageFileInput1", "collagePreview1");
  setupDragDropZone("collageDropZone2", "collageFileInput2", "collagePreview2");
  setupDragDropZone("collageDropZone3", "collageFileInput3", "collagePreview3");
  setupDragDropZone("audioDropZone", "audioFileInput", "audioPreview");
  setupDragDropZone("videoDropZone", "videoFileInput", "videoPreview");
}

function setupEditDragDropZones(pin) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (pin.type === "image") {
    if (subtype === "polaroid") {
      setupDragDropZone("editImageSingleDropZone", "editImageSingleFileInput", "editImageSinglePreview");
      if (pin.imageUrl) {
        const preview = document.getElementById("editImageSinglePreview");
        if (preview) {
          preview.style.display = "block";
          if (pin.imageUrl.startsWith("db://")) {
            const dbKey = pin.imageUrl.replace("db://", "");
            mediaStorage.getMedia(dbKey).then(blob => {
              if (blob) preview.innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="Preview">`;
            });
          } else {
            preview.innerHTML = `<img src="${pin.imageUrl}" alt="Preview">`;
          }
        }
      }
    } else if (subtype === "collage") {
      const urls = pin.collageUrls || [];
      for (let i = 1; i <= 3; i++) {
        setupDragDropZone(`editCollageDropZone${i}`, `editCollageFileInput${i}`, `editCollagePreview${i}`);
        if (urls[i - 1]) {
          const preview = document.getElementById(`editCollagePreview${i}`);
          if (preview) {
            preview.style.display = "block";
            const url = urls[i - 1];
            if (url.startsWith("db://")) {
              const dbKey = url.replace("db://", "");
              mediaStorage.getMedia(dbKey).then(blob => {
                if (blob) preview.innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="Preview">`;
              });
            } else {
              preview.innerHTML = `<img src="${url}" alt="Preview">`;
            }
          }
        }
      }
    }
  } else if (pin.type === "audio") {
    if (subtype === "upload") {
      setupDragDropZone("editAudioDropZone", "editAudioFileInput", "editAudioPreview");
      if (pin.audioUrl) {
        const preview = document.getElementById("editAudioPreview");
        if (preview) {
          preview.style.display = "block";
          if (pin.audioUrl.startsWith("db://")) {
            preview.innerHTML = `<span style="color:var(--accent-color);">[ÁUDIO SALVO]</span>`;
          } else {
            preview.innerHTML = `<span style="color:var(--accent-color);">[LINK DE ÁUDIO SALVO]</span>`;
          }
        }
      }
    } else if (subtype === "voice") {
      setupEditVoiceRecorder();
    }
  } else if (pin.type === "video") {
    if (subtype === "gif" || subtype === "upload") {
      setupDragDropZone("editVideoDropZone", "editVideoFileInput", "editVideoPreview");
      if (pin.videoUrl) {
        const preview = document.getElementById("editVideoPreview");
        if (preview) {
          preview.style.display = "block";
          if (pin.videoUrl.startsWith("db://")) {
            preview.innerHTML = `<span style="color:var(--accent-color);">[MÍDIA SALVA]</span>`;
          } else {
            preview.innerHTML = `<span style="color:var(--accent-color);">[LINK DE MÍDIA SALVO]</span>`;
          }
        }
      }
    }
  }
}


let mediaRecorder = null;
let audioChunks = [];
let recordingInterval = null;
let recordingSeconds = 0;
const MAX_RECORDING_SECONDS = 15;

function setupVoiceRecorder() {
  const recBtn = document.getElementById("voiceRecBtn");
  const statusDiv = document.getElementById("voiceRecStatus");
  if (!recBtn) return;

  recBtn.onclick = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopRecording();
    } else {
      startRecording();
    }
  };

  function startRecording() {
    audioChunks = [];
    recordingSeconds = 0;
    statusDiv.textContent = "SOLICITANDO ACESSO AO MICROFONE...";

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunks.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          stream.getTracks().forEach(track => track.stop());

          const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
          statusDiv.textContent = "SALVANDO NO BANCO DE DADOS LOCAL...";
          
          mediaStorage.saveMedia(audioBlob).then(key => {
            const dbUrl = "db://" + key;
            document.getElementById("createAudioUrl").value = dbUrl;
            statusDiv.innerHTML = `<span style="color:var(--accent-color);">[NOTA DE VOZ GRAVADA COM SUCESSO]</span>`;
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
            recBtn.style.borderColor = "var(--border-color)";
          }).catch(err => {
            console.error("Erro ao salvar áudio gravado:", err);
            statusDiv.textContent = "ERRO AO SALVAR ÁUDIO";
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
          });
        };

        mediaRecorder.start();
        recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (0s)]`;
        recBtn.style.borderColor = "var(--heart-active)";
        statusDiv.textContent = "GRAVANDO... MÁXIMO 15 SEGUNDOS.";

        recordingInterval = setInterval(() => {
          recordingSeconds++;
          recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (${recordingSeconds}s)]`;
          if (recordingSeconds >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
        }, 1000);
      })
      .catch(err => {
        console.error("Erro ao acessar microfone:", err);
        statusDiv.textContent = "ACESSO NEGADO AO MICROFONE OU NÃO DISPONÍVEL";
      });
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    }
    if (recordingInterval) {
      clearInterval(recordingInterval);
      recordingInterval = null;
    }
  }
}

function setupEditVoiceRecorder() {
  const recBtn = document.getElementById("editVoiceRecBtn");
  const statusDiv = document.getElementById("editVoiceRecStatus");
  if (!recBtn) return;

  let editMediaRecorder = null;
  let editAudioChunks = [];
  let editRecordingInterval = null;
  let editRecordingSeconds = 0;

  recBtn.onclick = () => {
    if (editMediaRecorder && editMediaRecorder.state === "recording") {
      stopRecording();
    } else {
      startRecording();
    }
  };

  function startRecording() {
    editAudioChunks = [];
    editRecordingSeconds = 0;
    statusDiv.textContent = "SOLICITANDO ACESSO AO MICROFONE...";

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        editMediaRecorder = new MediaRecorder(stream);
        editMediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            editAudioChunks.push(event.data);
          }
        };

        editMediaRecorder.onstop = () => {
          stream.getTracks().forEach(track => track.stop());

          const audioBlob = new Blob(editAudioChunks, { type: "audio/webm" });
          statusDiv.textContent = "SALVANDO NO BANCO DE DADOS LOCAL...";
          
          mediaStorage.saveMedia(audioBlob).then(key => {
            const dbUrl = "db://" + key;
            document.getElementById("editAudioUrl").value = dbUrl;
            statusDiv.innerHTML = `<span style="color:var(--accent-color);">[NOTA DE VOZ GRAVADA COM SUCESSO]</span>`;
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
            recBtn.style.borderColor = "var(--border-color)";
          }).catch(err => {
            console.error("Erro ao salvar áudio gravado:", err);
            statusDiv.textContent = "ERRO AO SALVAR ÁUDIO";
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
          });
        };

        editMediaRecorder.start();
        recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (0s)]`;
        recBtn.style.borderColor = "var(--heart-active)";
        statusDiv.textContent = "GRAVANDO... MÁXIMO 15 SEGUNDOS.";

        editRecordingInterval = setInterval(() => {
          editRecordingSeconds++;
          recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (${editRecordingSeconds}s)]`;
          if (editRecordingSeconds >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
        }, 1000);
      })
      .catch(err => {
        console.error("Erro ao acessar microfone:", err);
        statusDiv.textContent = "ACESSO NEGADO AO MICROFONE OU NÃO DISPONÍVEL";
      });
  }

  function stopRecording() {
    if (editMediaRecorder && editMediaRecorder.state === "recording") {
      editMediaRecorder.stop();
    }
    if (editRecordingInterval) {
      clearInterval(editRecordingInterval);
      editRecordingInterval = null;
    }
  }
}






// inicializacao do sistema
function initApp() {
  
  const storedTheme = localStorage.getItem("creative_archive_theme");
  if (storedTheme) {
    setTheme(storedTheme);
  }

  
  mediaStorage.init().then(() => {
    
    state.universes = [...DEFAULT_UNIVERSES];

    
    const storedCollections = localStorage.getItem("creative_archive_collections");
    if (storedCollections) {
      state.collections = JSON.parse(storedCollections);
    } else {
      
      const initialSeed = ["nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "decay", "projeto-zine", "album-single"];
      const existingPinsVibes = new Set();
      
      
      const storedPinsData = localStorage.getItem("creative_archive_pins");
      if (storedPinsData) {
        try {
          const pins = JSON.parse(storedPinsData);
          pins.forEach(pin => {
            if (pin.vibes && Array.isArray(pin.vibes)) {
              pin.vibes.forEach(v => existingPinsVibes.add(v.trim().toLowerCase()));
            }
          });
        } catch (e) {
          console.error("Erro ao migrar vibes antigas", e);
        }
      } else {
        MOCK_PINS.forEach(pin => {
          if (pin.vibes) pin.vibes.forEach(v => existingPinsVibes.add(v.trim().toLowerCase()));
        });
      }

      initialSeed.forEach(v => existingPinsVibes.add(v));
      state.collections = Array.from(existingPinsVibes);
      localStorage.setItem("creative_archive_collections", JSON.stringify(state.collections));
    }

    const storedPins = localStorage.getItem("creative_archive_pins");
    if (storedPins) {
      state.pins = JSON.parse(storedPins);

      
      let migrated = false;
      state.pins.forEach(pin => {
        
        if (pin.status === "refinando") {
          pin.status = "em progresso";
          migrated = true;
        } else if (pin.status === "pausado") {
          pin.status = "arquivado";
          migrated = true;
        }

        
      });

      if (migrated) {
        localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
      }
    } else {
      state.pins = [...MOCK_PINS];
      localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
    }

    
    renderSidebarUniverses();
    renderVibeCloud();

    
    renderGallery();

    
    setupEventListeners();

    
    renderFormVibeCheckboxes();

    
    setupAllDragDropZones();
    setupVoiceRecorder();

    
    initCustomSelects();
  }).catch(err => {
    console.error("Erro crítico ao inicializar o banco IndexedDB:", err);
  });
}

function saveState() {
  localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
  localStorage.setItem("creative_archive_universes", JSON.stringify(state.universes));
  localStorage.setItem("creative_archive_collections", JSON.stringify(state.collections));
}

window.setTheme = function (theme) {
  document.body.classList.remove("theme-noir", "theme-vinho", "theme-oliva", "theme-petroleo");
  document.body.classList.add(`theme-${theme}`);
  state.activeTheme = theme;
  localStorage.setItem("creative_archive_theme", theme);

  document.querySelectorAll(".theme-dot").forEach(dot => {
    dot.classList.remove("active");
  });
  document.querySelectorAll(`.dot-${theme}`).forEach(dot => {
    dot.classList.add("active");
  });
};


// escuta de eventos do dom
function setupEventListeners() {
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const sidebar = document.querySelector(".sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");

  if (menuToggleBtn && sidebar && sidebarOverlay) {
    const toggleMenu = () => {
      sidebar.classList.toggle("active");
      sidebarOverlay.classList.toggle("active");
      menuToggleBtn.classList.toggle("active");
    };

    menuToggleBtn.onclick = toggleMenu;
    sidebarOverlay.onclick = toggleMenu;

    sidebar.querySelectorAll(".sidebar-list li, .vibe-tag").forEach(item => {
      item.addEventListener("click", () => {
        if (window.innerWidth < 768) {
          sidebar.classList.remove("active");
          sidebarOverlay.classList.remove("active");
          menuToggleBtn.classList.remove("active");
        }
      });
    });
  }
  
  const searchBar = document.getElementById("searchBar");
  const searchClearBtn = document.getElementById("searchClearBtn");

  searchBar.oninput = (e) => {
    state.filters.search = e.target.value.trim().toLowerCase();
    searchClearBtn.style.display = state.filters.search ? "block" : "none";
    renderGallery();
  };

  searchClearBtn.onclick = () => {
    searchBar.value = "";
    state.filters.search = "";
    searchClearBtn.style.display = "none";
    renderGallery();
  };

  
  const favoritesToggle = document.getElementById("favoritesToggle");
  favoritesToggle.onclick = () => {
    state.filters.favorites = !state.filters.favorites;
    favoritesToggle.classList.toggle("active", state.filters.favorites);
    renderGallery();
  };

  
  document.getElementById("openCreateModalBtn").onclick = () => openPinCreateModal();
  document.getElementById("emptyCreateBtn").onclick = () => openPinCreateModal();

  
  document.querySelectorAll("#statusList li").forEach(item => {
    item.onclick = () => {
      const targetStatus = item.getAttribute("data-status");
      document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));

      if (state.filters.status === targetStatus && targetStatus !== "all") {
        state.filters.status = "all";
        document.querySelector("#statusList li[data-status='all']").classList.add("active");
      } else {
        item.classList.add("active");
        state.filters.status = targetStatus;
      }
      renderGallery();
    };
  });

  
  document.getElementById("clearAllFilters").onclick = () => resetAllFilters();
  document.getElementById("resetFiltersLink").onclick = () => resetAllFilters();

  
  setupNewCollectionListener();
}


function resetAllFilters() {
  state.filters = {
    search: "",
    universe: "all",
    status: "all",
    type: "all",
    vibe: "all",
    favorites: false
  };


  
  document.getElementById("searchBar").value = "";
  document.getElementById("searchClearBtn").style.display = "none";

  document.getElementById("favoritesToggle").classList.remove("active");

  document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));
  document.querySelector("#statusList li[data-status='all']").classList.add("active");

  renderSidebarUniverses();
  renderVibeCloud();
  renderGallery();
}




// renderizar universos na lateral
function renderSidebarUniverses() {
  const ul = document.getElementById("universeList");
  ul.innerHTML = "";

  
  const liAll = document.createElement("li");
  liAll.setAttribute("data-univ", "all");
  liAll.innerHTML = `<span class="bullet">[⊙]</span> TODOS OS REGISTROS`;
  if (state.filters.universe === "all") liAll.className = "active";
  liAll.onclick = () => selectUniverse("all");
  ul.appendChild(liAll);

  state.universes.forEach(uni => {
    const li = document.createElement("li");
    li.setAttribute("data-univ", uni);
    li.innerHTML = `<span class="bullet">[•]</span> ${uni}`;
    if (state.filters.universe === uni) li.className = "active";
    li.onclick = () => selectUniverse(uni);
    ul.appendChild(li);
  });
}

function selectUniverse(uni) {
  if (state.filters.universe === uni && uni !== "all") {
    state.filters.universe = "all";
  } else {
    state.filters.universe = uni;
  }
  renderSidebarUniverses();
  renderGallery();
}



// renderizar nuvem de vibes e colecoes
function renderVibeCloud() {
  const container = document.getElementById("vibeContainer");
  if (!container) return;
  container.innerHTML = "";

  
  const tagAll = document.createElement("span");
  tagAll.className = `vibe-tag ${state.filters.vibe === "all" ? "active" : ""}`;
  tagAll.textContent = "todas_as_coleções";
  tagAll.onclick = () => selectVibe("all");
  container.appendChild(tagAll);

  state.collections.forEach(vibe => {
    const tag = document.createElement("span");
    tag.className = `vibe-tag ${state.filters.vibe === vibe ? "active" : ""}`;
    tag.innerHTML = `${vibe} <span class="delete-tag-btn" title="Excluir Coleção">&times;</span>`;
    
    tag.onclick = (e) => {
      if (e.target.classList.contains("delete-tag-btn")) {
        e.stopPropagation();
        deleteCollection(vibe);
      } else {
        selectVibe(vibe);
      }
    };
    
    container.appendChild(tag);
  });
}

function selectVibe(vibe) {
  if (state.filters.vibe === vibe && vibe !== "all") {
    state.filters.vibe = "all";
  } else {
    state.filters.vibe = vibe;
  }
  renderVibeCloud();
  renderGallery();
}


function renderFormVibeCheckboxes() {
  const container = document.querySelector(".tags-checkbox-grid");
  if (!container) return;
  container.innerHTML = "";
  state.collections.forEach(vibe => {
    const label = document.createElement("label");
    label.className = "tag-checkbox-label";
    label.innerHTML = `
      <input type="checkbox" name="createVibes" value="${vibe}">
      <span>${vibe}</span>
    `;
    container.appendChild(label);
  });
}


window.toggleNewCollectionInput = function () {
  const container = document.getElementById("newCollectionInputContainer");
  const input = document.getElementById("newCollectionInput");
  if (!container || !input) return;
  
  if (container.style.display === "none") {
    container.style.display = "flex";
    input.focus();
  } else {
    container.style.display = "none";
    input.value = "";
  }
};

function setupNewCollectionListener() {
  const input = document.getElementById("newCollectionInput");
  if (!input) return;
  
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const name = input.value.trim().toLowerCase();
      if (name) {
        addNewCollection(name);
        input.value = "";
        document.getElementById("newCollectionInputContainer").style.display = "none";
      }
    }
  });
}

function addNewCollection(name) {
  
  const cleanName = name.replace(/[^a-z0-9\-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!cleanName) {
    alert("Nome de coleção inválido (use apenas letras minúsculas, números e hífen).");
    return;
  }
  
  if (state.collections.includes(cleanName)) {
    alert("Esta coleção já existe.");
    return;
  }
  
  state.collections.push(cleanName);
  saveState();
  renderVibeCloud();
  renderFormVibeCheckboxes();
  
  
  if (activeDetailPinId && isEditingDetail) {
    const pin = state.pins.find(p => p.id === activeDetailPinId);
    if (pin) renderDetailContent(pin);
  }
}

function deleteCollection(name) {
  if (confirm(`Tem certeza de que deseja excluir a coleção "${name}"? Os registros não serão excluídos, mas perderão a marcação desta coleção.`)) {
    
    state.collections = state.collections.filter(c => c !== name);
    
    
    state.pins.forEach(pin => {
      if (pin.vibes) {
        pin.vibes = pin.vibes.filter(v => v !== name);
      }
    });
    
    
    if (state.filters.vibe === name) {
      state.filters.vibe = "all";
    }
    
    saveState();
    renderVibeCloud();
    renderGallery();
    renderFormVibeCheckboxes();
    
    
    if (activeDetailPinId) {
      const pin = state.pins.find(p => p.id === activeDetailPinId);
      if (pin) renderDetailContent(pin);
    }
  }
}




function renderGallery() {
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("emptyState");
  const filterIndicator = document.getElementById("filterIndicator");
  const activeFiltersTags = document.getElementById("activeFiltersTags");
  const clearFiltersBtn = document.getElementById("clearAllFilters");

  gallery.innerHTML = "";

  
  const filteredPins = state.pins.filter(pin => {
    
    if (state.filters.search) {
      const matchTitle = pin.title.toLowerCase().includes(state.filters.search);
      const matchDesc = pin.description.toLowerCase().includes(state.filters.search);
      if (!matchTitle && !matchDesc) return false;
    }
    
    if (state.filters.universe !== "all" && pin.universe !== state.filters.universe) return false;
    
    if (state.filters.status !== "all" && pin.status !== state.filters.status) return false;
    
    if (state.filters.vibe !== "all" && (!pin.vibes || !pin.vibes.includes(state.filters.vibe))) return false;
    
    if (state.filters.favorites && !pin.favorite) return false;

    return true;
  });

  
  const hasActiveFilters = state.filters.search || state.filters.universe !== "all" || state.filters.status !== "all" || state.filters.vibe !== "all" || state.filters.favorites;

  if (hasActiveFilters) {
    filterIndicator.style.display = "flex";
    clearFiltersBtn.style.display = "block";
    activeFiltersTags.innerHTML = "";

    const addBadge = (label, resetFn) => {
      const badge = document.createElement("span");
      badge.className = "filter-tag-badge";
      badge.innerHTML = `${label} <button>&times;</button>`;
      badge.querySelector("button").onclick = resetFn;
      activeFiltersTags.appendChild(badge);
    };

    if (state.filters.search) addBadge(`Busca: "${state.filters.search}"`, () => { document.getElementById("searchBar").value = ""; state.filters.search = ""; renderGallery(); });
    if (state.filters.universe !== "all") addBadge(`Uni: ${state.filters.universe}`, () => { state.filters.universe = "all"; renderSidebarUniverses(); renderGallery(); });
    if (state.filters.status !== "all") addBadge(`Status: ${state.filters.status}`, () => { state.filters.status = "all"; document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active")); document.querySelector("#statusList li[data-status='all']").classList.add("active"); renderGallery(); });
    if (state.filters.vibe !== "all") addBadge(`Vibe: ${state.filters.vibe}`, () => { state.filters.vibe = "all"; renderVibeCloud(); renderGallery(); });
    if (state.filters.favorites) addBadge(`Favoritos`, () => { state.filters.favorites = false; document.getElementById("favoritesToggle").classList.remove("active"); renderGallery(); });
  } else {
    filterIndicator.style.display = "none";
    clearFiltersBtn.style.display = "none";
  }

  
  if (filteredPins.length === 0) {
    gallery.style.display = "none";
    emptyState.style.display = "flex";
    return;
  }

  gallery.style.display = "block";
  emptyState.style.display = "none";

  
  filteredPins.forEach(pin => {
    gallery.appendChild(createPinCard(pin));
  });
}

function createPinCard(pin) {
  const wrapper = document.createElement("div");
  wrapper.className = "pin-wrapper";

  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  const card = document.createElement("div");
  card.className = `pin pin-${pin.type} pin-${subtype} ${pin.favorite ? 'is-favorite' : ''}`;
  card.setAttribute("data-id", pin.id);

  
  card.onclick = () => openPinDetailModal(pin.id);

  
  const header = document.createElement("div");
  header.className = "pin-header";

  const typeLabel = document.createElement("span");
  typeLabel.className = "pin-type";
  typeLabel.textContent = pin.universe;

  const favBtn = document.createElement("button");
  favBtn.className = "pin-fav-btn";
  favBtn.innerHTML = pin.favorite ? "♥" : "♡";
  favBtn.title = pin.favorite ? "Remover dos favoritos" : "Favoritar ideia";
  favBtn.onclick = (e) => {
    e.stopPropagation();
    toggleFavorite(pin.id);
  };

  header.append(typeLabel, favBtn);

  
  const body = document.createElement("div");
  body.className = "pin-body";

  switch (pin.type) {
    case "image":
      if (subtype === "polaroid") {
        const img = new Image();
        img.alt = pin.title;
        img.loading = "lazy";
        resolveMediaSrc(pin.imageUrl || SVG_PLACEHOLDER, img, "src");
        body.appendChild(img);
      } else if (subtype === "collage") {
        body.innerHTML = `
          <div class="collage-layout">
            <img class="collage-img" src="">
            <img class="collage-img" src="">
            <img class="collage-img" src="">
          </div>
        `;
        const imgs = body.querySelectorAll(".collage-img");
        const urls = pin.collageUrls || [];
        for (let i = 0; i < 3; i++) {
          if (urls[i]) {
            resolveMediaSrc(urls[i], imgs[i], "src");
          } else {
            imgs[i].style.display = "none";
          }
        }
      }
      break;

    case "audio":
      const labelText = subtype === "voice" ? "Voz Gravada" : "Áudio Local";
      body.innerHTML = `
        <div class="cassette-shell">
          <div class="cassette-label">${pin.title}</div>
          <div class="cassette-wheels">
            <div class="wheel"></div>
            <div class="wheel"></div>
          </div>
        </div>
        <div class="audio-controls-row">
          <button class="audio-play-btn" title="Reproduzir" data-action="play">▶</button>
          <div class="audio-waveform-container">
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
          </div>
          <span class="audio-time">${labelText.toUpperCase()}</span>
        </div>
      `;

      const playBtn = body.querySelector(".audio-play-btn");
      playBtn.onclick = (e) => {
        e.stopPropagation();
        toggleAudioPlayer(pin, body);
      };

      if (state.playingPinId === pin.id) {
        body.classList.add("playing");
        playBtn.textContent = "■";
      }
      break;

    case "text":
      if (subtype === "diary") {
        body.innerHTML = `
          <div class="text-quote">${pin.textContent || ""}</div>
          <div class="ripped-edge-bottom"></div>
        `;
      } else if (subtype === "list") {
        const checklistContainer = document.createElement("div");
        checklistContainer.className = "checklist-container";
        const listItems = pin.listItems || [];
        listItems.forEach((item) => {
          const itemDiv = document.createElement("div");
          itemDiv.className = `checklist-item ${item.checked ? 'checked' : ''}`;
          
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.checked = item.checked;
          
          const textSpan = document.createElement("span");
          textSpan.textContent = item.text;
          
          itemDiv.append(checkbox, textSpan);
          itemDiv.onclick = (e) => {
            e.stopPropagation();
            item.checked = !item.checked;
            checkbox.checked = item.checked;
            itemDiv.classList.toggle("checked", item.checked);
            saveState();
          };
          checklistContainer.appendChild(itemDiv);
        });
        const ripped = document.createElement("div");
        ripped.className = "ripped-edge-bottom";
        checklistContainer.appendChild(ripped);
        body.appendChild(checklistContainer);
      }
      break;



    case "link":
      if (subtype === "bookmark") {
        body.innerHTML = `
          <div class="link-card-content">
            <span class="link-label-title">${pin.linkLabel || "Acessar link"}</span>
            <p class="link-description">${limitString(pin.description, 80)}</p>
            <span class="link-url-text">${pin.linkUrl}</span>
          </div>
        `;
      } else if (subtype === "youtube") {
        const embedUrl = getYouTubeEmbedUrl(pin.linkUrl);
        if (embedUrl) {
          body.innerHTML = `
            <div class="youtube-embed-container">
              <iframe src="${embedUrl}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
            </div>
          `;
        } else {
          body.innerHTML = `
            <div class="link-card-content">
              <span class="link-label-title">${pin.linkLabel || "Vídeo Youtube"}</span>
              <p class="link-description">[Link do YouTube inválido]</p>
              <span class="link-url-text">${pin.linkUrl}</span>
            </div>
          `;
        }
      }
      break;

    case "video":
      if (subtype === "gif") {
        body.innerHTML = `
          <div class="crt-frame">
            <div class="crt-scanlines"></div>
            <div class="crt-flicker"></div>
            <div class="crt-badge">GIF</div>
            <img class="crt-video" src="" style="width:100%; height:auto; display:block;">
          </div>
        `;
        resolveMediaSrc(pin.videoUrl, body.querySelector("img"), "src");
      } else if (subtype === "upload") {
        body.innerHTML = `
          <div class="crt-frame">
            <div class="crt-scanlines"></div>
            <div class="crt-flicker"></div>
            <div class="crt-badge">REC</div>
            <video class="crt-video" loop muted autoplay playsinline></video>
          </div>
        `;
        resolveMediaSrc(pin.videoUrl, body.querySelector("video"), "src");
      }
      break;
  }

  
  const footer = document.createElement("div");
  footer.className = "pin-footer";

  const titleRow = document.createElement("div");
  titleRow.className = "pin-title-row";

  const title = document.createElement("span");
  title.className = "pin-card-title";
  title.textContent = pin.title;

  titleRow.append(title);

  const metaRow = document.createElement("div");
  metaRow.className = "pin-meta-row";

  const status = document.createElement("span");
  status.className = "pin-status";
  status.textContent = getStatusLabel(pin.status);

  const tagsPrev = document.createElement("div");
  tagsPrev.className = "pin-tags-preview";
  if (pin.vibes) {
    pin.vibes.forEach(tag => {
      const span = document.createElement("span");
      span.className = "pin-tag-inline";
      span.textContent = `#${tag}`;
      tagsPrev.appendChild(span);
    });
  }

  metaRow.append(status, tagsPrev);
  footer.append(titleRow, metaRow);

  card.append(header, body, footer);
  wrapper.appendChild(card);
  return wrapper;
}


function getTypeIcon(type) {
  switch (type) {
    case "image": return "[img]";
    case "audio": return "[aud]";
    case "text": return "[txt]";
    case "link": return "[lnk]";
    case "video": return "[vid]";
    default: return "[pin]";
  }
}

function getStatusLabel(status) {
  switch (status) {
    case "ideia": return "[○] ideia";
    case "em progresso": return "[/] em progresso";
    case "finalizado": return "[x] finalizado";
    case "arquivado": return "[-] arquivado";
    default: return "[?] status";
  }
}

function limitString(str, num) {
  if (!str) return "";
  if (str.length <= num) return str;
  return str.slice(0, num) + "...";
}


function toggleAudioPlayer(pin, containerElement) {
  const isPlaying = containerElement.classList.contains("playing");

  
  stopAllAudio();

  if (!isPlaying) {
    
    state.playingPinId = pin.id;
    containerElement.classList.add("playing");
    const playBtn = containerElement.querySelector(".audio-play-btn");
    if (playBtn) playBtn.textContent = "■";

    
    if (pin.audioUrl) {
      if (state.externalAudio) {
        state.externalAudio.pause();
        state.externalAudio = null;
      }
      if (pin.audioUrl.startsWith("db://")) {
        const dbKey = pin.audioUrl.replace("db://", "");
        mediaStorage.getMedia(dbKey).then(blob => {
          if (blob) {
            const objectURL = URL.createObjectURL(blob);
            state.externalAudio = new Audio(objectURL);
            state.externalAudio.loop = true;
            state.externalAudio.play().catch(err => {
              console.error("Audio playback blocked or failed:", err);
              stopAllAudio();
            });
          }
        }).catch(err => {
          console.error("Failed to load local audio blob:", err);
          stopAllAudio();
        });
      } else {
        state.externalAudio = new Audio(pin.audioUrl);
        state.externalAudio.loop = true;
        state.externalAudio.play().catch(err => {
          console.error("Audio playback blocked or failed:", err);
          stopAllAudio();
        });
      }
    }
  }
}

function stopAllAudio() {
  state.playingPinId = null;
  if (state.externalAudio) {
    state.externalAudio.pause();
    state.externalAudio = null;
  }

  
  document.querySelectorAll(".pin-audio .pin-body").forEach(el => {
    el.classList.remove("playing");
    const btn = el.querySelector(".audio-play-btn");
    if (btn) btn.textContent = "▶";
  });
}


function toggleFavorite(id) {
  const pin = state.pins.find(p => p.id === id);
  if (pin) {
    pin.favorite = !pin.favorite;
    saveState();
    renderGallery();
  }
}




let activeDetailPinId = null;
let isEditingDetail = false;

window.openPinDetailModal = function (id) {
  const pin = state.pins.find(p => p.id === id);
  if (!pin) return;

  activeDetailPinId = id;
  isEditingDetail = false;

  renderDetailContent(pin);

  document.getElementById("pinDetailModal").classList.add("active");
  document.getElementById("pinDetailModal").setAttribute("aria-hidden", "false");
};

window.closePinDetailModal = function () {
  document.getElementById("pinDetailModal").classList.remove("active");
  document.getElementById("pinDetailModal").setAttribute("aria-hidden", "true");
  activeDetailPinId = null;
  isEditingDetail = false;
};

window.toggleEditDetail = function () {
  if (!activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  if (!pin) return;

  isEditingDetail = !isEditingDetail;
  renderDetailContent(pin);
};

window.savePinEdits = function () {
  if (!activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  if (!pin) return;

  
  const titleInput = document.getElementById("detailTitleInput");
  if (titleInput && !titleInput.value.trim()) {
    alert("O título do registro não pode ficar vazio.");
    return;
  }
  if (titleInput) {
    pin.title = titleInput.value.trim();
  }

  
  const descInput = document.getElementById("detailDescriptionInput");
  if (descInput) {
    pin.description = descInput.value.trim();
  }

  
  const selectedVibes = [];
  document.querySelectorAll("input[name='editVibes']:checked").forEach(cb => {
    selectedVibes.push(cb.value);
  });
  pin.vibes = selectedVibes;

  const subtype = pin.subtype || getDefaultSubtype(pin.type);
  pin.subtype = subtype;
  pin.universe = getUniverseForPin(pin.type);

  
  if (pin.type === "image") {
    if (subtype === "polaroid") {
      const fileInput = document.getElementById("editImageSingleFileInput");
      if (fileInput && fileInput.dataset.dbUrl) {
        pin.imageUrl = fileInput.dataset.dbUrl;
      } else {
        const editImageUrl = document.getElementById("editImageUrl");
        if (editImageUrl) pin.imageUrl = editImageUrl.value.trim() || SVG_PLACEHOLDER;
      }
    } else if (subtype === "collage") {
      const urls = [];
      for (let i = 1; i <= 3; i++) {
        const fileInput = document.getElementById(`editCollageFileInput${i}`);
        if (fileInput && fileInput.dataset.dbUrl) {
          urls.push(fileInput.dataset.dbUrl);
        } else if (pin.collageUrls && pin.collageUrls[i - 1]) {
          urls.push(pin.collageUrls[i - 1]);
        }
      }
      pin.collageUrls = urls;
    }
  } else if (pin.type === "audio") {
    if (subtype === "voice") {
      const editAudioUrl = document.getElementById("editAudioUrl");
      if (editAudioUrl && editAudioUrl.value) pin.audioUrl = editAudioUrl.value;
    } else if (subtype === "upload") {
      const fileInput = document.getElementById("editAudioFileInput");
      if (fileInput && fileInput.dataset.dbUrl) {
        pin.audioUrl = fileInput.dataset.dbUrl;
      } else {
        const editAudioUrl = document.getElementById("editAudioUrl");
        if (editAudioUrl) pin.audioUrl = editAudioUrl.value.trim();
      }
    }
  } else if (pin.type === "text") {
    if (subtype === "diary") {
      const textContentInput = document.getElementById("editTextContent");
      if (textContentInput) pin.textContent = textContentInput.value;
    } else if (subtype === "list") {
      const listItemsText = document.getElementById("editListItems");
      if (listItemsText) {
        pin.listItems = listItemsText.value.split("\n")
          .map(item => item.trim())
          .filter(Boolean)
          .map(item => {
            const oldItem = pin.listItems && pin.listItems.find(i => i.text === item);
            return {
              text: item,
              checked: oldItem ? oldItem.checked : false
            };
          });
      }
    }

  } else if (pin.type === "link") {
    const linkUrlInput = document.getElementById("editLinkUrl");
    const linkLabelInput = document.getElementById("editLinkLabel");
    if (linkUrlInput) pin.linkUrl = linkUrlInput.value.trim() || "https://google.com";
    if (linkLabelInput) pin.linkLabel = linkLabelInput.value.trim() || pin.title;
  } else if (pin.type === "video") {
    if (subtype === "gif" || subtype === "upload") {
      const fileInput = document.getElementById("editVideoFileInput");
      if (fileInput && fileInput.dataset.dbUrl) {
        pin.videoUrl = fileInput.dataset.dbUrl;
      } else {
        const videoUrlInput = document.getElementById("editVideoUrl");
        if (videoUrlInput) pin.videoUrl = videoUrlInput.value.trim();
      }
    }
  }

  saveState();
  renderGallery();

  
  isEditingDetail = false;
  renderDetailContent(pin);
};

function renderDetailContent(pin) {
  
  document.getElementById("detailId").textContent = `REG_ID: #${pin.id}`;
  document.getElementById("detailTypeBadge").textContent = pin.universe;
  document.getElementById("detailUniverse").textContent = pin.universe;
  document.getElementById("detailDate").textContent = new Date(pin.createdAt).toLocaleDateString('pt-BR');

  
  document.getElementById("detailStatusSelect").value = pin.status;

  
  const actionsView = document.getElementById("detailActionsView");
  const actionsEdit = document.getElementById("detailActionsEdit");
  if (isEditingDetail) {
    actionsView.style.display = "none";
    actionsEdit.style.display = "flex";
  } else {
    actionsView.style.display = "flex";
    actionsEdit.style.display = "none";
  }

  
  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");
  if (pin.favorite) {
    favBtn.classList.add("active");
    favText.textContent = "FAVORITADO";
  } else {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }

  
  const titleContainer = document.getElementById("detailTitle");
  if (isEditingDetail) {
    titleContainer.innerHTML = `<input type="text" id="detailTitleInput" class="zine-title-input">`;
    document.getElementById("detailTitleInput").value = pin.title;
  } else {
    titleContainer.textContent = pin.title;
  }

  
  const descContainer = document.getElementById("detailDescription");
  if (isEditingDetail) {
    descContainer.innerHTML = `<textarea id="detailDescriptionInput" class="form-input typewriter-input detail-desc-input" rows="5"></textarea>`;
    document.getElementById("detailDescriptionInput").value = pin.description || "";
  } else {
    descContainer.textContent = pin.description || "[Sem anotações no registro]";
  }

  
  const tagsContainer = document.getElementById("detailTags");
  tagsContainer.innerHTML = "";
  if (isEditingDetail) {
    const checkboxGrid = document.createElement("div");
    checkboxGrid.className = "tags-checkbox-grid";
    checkboxGrid.style.width = "100%";
    checkboxGrid.style.border = "none";
    checkboxGrid.style.padding = "0";
    checkboxGrid.style.backgroundColor = "transparent";

    state.collections.forEach(vibe => {
      const label = document.createElement("label");
      label.className = "tag-checkbox-label";
      const checked = pin.vibes && pin.vibes.includes(vibe) ? "checked" : "";
      label.innerHTML = `
        <input type="checkbox" name="editVibes" value="${vibe}" ${checked}>
        <span>${vibe}</span>
      `;
      checkboxGrid.appendChild(label);
    });
    tagsContainer.appendChild(checkboxGrid);
  } else {
    if (pin.vibes && pin.vibes.length > 0) {
      pin.vibes.forEach(tag => {
        const span = document.createElement("span");
        span.className = "detail-tag-pill";
        span.textContent = `#${tag}`;
        tagsContainer.appendChild(span);
      });
    } else {
      tagsContainer.innerHTML = "<span style='color:var(--text-muted); font-size:0.8rem;'>[Sem tags de vibe]</span>";
    }
  }

  
  const mediaContainer = document.getElementById("detailMediaContent");
  mediaContainer.innerHTML = "";

  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (isEditingDetail) {
    switch (pin.type) {
      case "image":
        if (subtype === "polaroid") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">ARQUIVO DE IMAGEM (POLAROID):</label>
              <div class="drag-drop-zone" id="editImageSingleDropZone">
                <span class="drag-drop-text">[ARRASTE UMA IMAGEM OU CLIQUE PARA SELECIONAR]</span>
                <input type="file" id="editImageSingleFileInput" accept="image/*" style="display: none;">
                <div class="drag-drop-preview" id="editImageSinglePreview" style="display: none;"></div>
              </div>
              <input type="hidden" id="editImageUrl" value="${pin.imageUrl || ''}">
            </div>
          `;
        } else if (subtype === "collage") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">ARQUIVOS DA COLAGEM (MÁXIMO 3):</label>
              <div class="collage-uploads-row">
                <div class="drag-drop-zone small-zone" id="editCollageDropZone1">
                  <span class="drag-drop-text">[IMG 1]</span>
                  <input type="file" id="editCollageFileInput1" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview1" style="display: none;"></div>
                </div>
                <div class="drag-drop-zone small-zone" id="editCollageDropZone2">
                  <span class="drag-drop-text">[IMG 2]</span>
                  <input type="file" id="editCollageFileInput2" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview2" style="display: none;"></div>
                </div>
                <div class="drag-drop-zone small-zone" id="editCollageDropZone3">
                  <span class="drag-drop-text">[IMG 3]</span>
                  <input type="file" id="editCollageFileInput3" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview3" style="display: none;"></div>
                </div>
              </div>
            </div>
          `;
        }
        break;

      case "audio":
        if (subtype === "voice") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">GRAVAÇÃO DE VOZ / AMBIENTE (MÁX 15 SEG):</label>
              <div class="voice-recorder-ui">
                <button type="button" id="editVoiceRecBtn" class="btn-create" style="width: 100%;">[🎙️ GRAVAR NOTA DE VOZ]</button>
                <div id="editVoiceRecStatus" style="font-family: var(--font-mono); font-size: 0.7rem; text-align: center; color: var(--text-muted); margin-top: 8px;">PRONTO PARA GRAVAR</div>
              </div>
              <input type="hidden" id="editAudioUrl" value="${pin.audioUrl || ''}">
            </div>
          `;
        } else if (subtype === "upload") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">ARQUIVO DE ÁUDIO LOCAL (MP3/WAV):</label>
              <div class="drag-drop-zone" id="editAudioDropZone">
                <span class="drag-drop-text">[ARRASTE UM ÁUDIO OU CLIQUE PARA SELECIONAR]</span>
                <input type="file" id="editAudioFileInput" accept="audio/*" style="display: none;">
                <div class="drag-drop-preview" id="editAudioPreview" style="display: none;"></div>
              </div>
              <input type="hidden" id="editAudioUrl" value="${pin.audioUrl || ''}">
            </div>
          `;
        }
        break;

      case "text":
        if (subtype === "diary") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">LETRAS / POESIA / FRASES:</label>
              <textarea id="editTextContent" class="form-input typewriter-input" rows="8" style="height: 180px; resize: vertical;">${pin.textContent || ''}</textarea>
            </div>
          `;
        } else if (subtype === "list") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">ITENS DA LISTA (UM POR LINHA):</label>
              <textarea id="editListItems" class="form-input typewriter-input" rows="8" style="height: 180px; resize: vertical;">${(pin.listItems || []).map(i => i.text).join('\n')}</textarea>
            </div>
          `;
        }
        break;

      case "static":
        if (subtype === "ascii") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group" style="width: 100%;">
              <label for="editAsciiContent" class="form-label">ARTE ASCII:</label>
              <textarea id="editAsciiContent" rows="8" class="form-input typewriter-input" style="white-space: pre; font-size: 0.75rem; line-height: 1.2;">${pin.asciiContent || ''}</textarea>
            </div>
          `;
        } else if (subtype === "synth") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">GERADOR SINTÉTICO (WEB AUDIO):</label>
              <select id="editAudioSynth" class="form-input">
                <option value="rain" ${pin.audioSynth === 'rain' ? 'selected' : ''}>Chuva & Ruído Rosa (Ambient Drone)</option>
                <option value="ambient" ${pin.audioSynth === 'ambient' ? 'selected' : ''}>Teclado Lo-Fi (Dreamy Synth)</option>
                <option value="lofi" ${pin.audioSynth === 'lofi' ? 'selected' : ''}>Batida Lo-Fi Inacabada (Old Tape Beat)</option>
                <option value="space" ${pin.audioSynth === 'space' ? 'selected' : ''}>Sinal Espacial (Oscilador Analógico)</option>
              </select>
            </div>
          `;
        } else if (subtype === "crt") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label font-sans" style="font-size:0.75rem;">SIMULAÇÃO CRT INTERATIVA:</label>
              <select id="editVideoSynth" class="form-input">
                <option value="crt-oscilloscope" ${pin.videoSynth === 'crt-oscilloscope' ? 'selected' : ''}>Osciloscópio CRT (Linhas Verdes)</option>
                <option value="static-noise" ${pin.videoSynth === 'static-noise' ? 'selected' : ''}>Ruído Analógico Estático (Televisão Antiga)</option>
              </select>
            </div>
          `;
        }
        break;

      case "link":
        mediaContainer.innerHTML = `
          <div class="edit-media-group">
            <label class="form-label">URL DE REFERÊNCIA:</label>
            <input type="url" id="editLinkUrl" class="form-input" value="${pin.linkUrl || ''}">
            <label class="form-label" style="margin-top: 10px;">NOME DO LINK / ARTISTA / VÍDEO:</label>
            <input type="text" id="editLinkLabel" class="form-input" value="${pin.linkLabel || ''}">
          </div>
        `;
        break;

      case "video":
        if (subtype === "gif" || subtype === "upload") {
          mediaContainer.innerHTML = `
            <div class="edit-media-group">
              <label class="form-label">ARQUIVO DE VÍDEO OU GIF LOCAL:</label>
              <div class="drag-drop-zone" id="editVideoDropZone">
                <span class="drag-drop-text">[ARRASTE UM VÍDEO OU GIF OU CLIQUE PARA SELECIONAR]</span>
                <input type="file" id="editVideoFileInput" accept="video/*,image/gif" style="display: none;">
                <div class="drag-drop-preview" id="editVideoPreview" style="display: none;"></div>
              </div>
              <input type="hidden" id="editVideoUrl" value="${pin.videoUrl || ''}">
            </div>
          `;
        }
        break;
    }
    
    setupEditDragDropZones(pin);
  } else {
    switch (pin.type) {
      case "image":
        if (subtype === "polaroid") {
          mediaContainer.innerHTML = `<img id="detailPolaroidImg" src="" alt="${pin.title}">`;
          resolveMediaSrc(pin.imageUrl || SVG_PLACEHOLDER, mediaContainer.querySelector("#detailPolaroidImg"), "src");
        } else if (subtype === "collage") {
          mediaContainer.innerHTML = `
            <div class="collage-layout" style="height: 350px;">
              <img class="collage-img" src="">
              <img class="collage-img" src="">
              <img class="collage-img" src="">
            </div>
          `;
          const imgs = mediaContainer.querySelectorAll(".collage-img");
          const urls = pin.collageUrls || [];
          for (let i = 0; i < 3; i++) {
            if (urls[i]) resolveMediaSrc(urls[i], imgs[i], "src");
            else imgs[i].style.display = "none";
          }
        }
        break;

      case "audio":
        const labelText = subtype === "voice" ? "Voz Gravada" : "Áudio Local";
        mediaContainer.innerHTML = `
          <div style="text-align: center; color: var(--text-main); font-family: var(--font-mono); width: 100%; max-width: 320px;">
            <div class="cassette-shell" style="border: 2px solid #555; background: #121212; padding: 20px 10px; margin-bottom: 20px;">
              <div class="cassette-label" style="font-size: 0.8rem; padding: 6px;">${pin.title}</div>
              <div class="cassette-wheels" style="margin-top: 15px;">
                <div class="wheel" id="detail-wheel-1"></div>
                <div class="wheel" id="detail-wheel-2"></div>
              </div>
            </div>
            <button id="detailAudioPlayBtn" class="btn-create" style="width: 100%;">TOCAR DEMO</button>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top: 10px;">
              ${labelText.toUpperCase()}
            </div>
          </div>
        `;

        const playAudioBtn = mediaContainer.querySelector("#detailAudioPlayBtn");
        const wheel1 = mediaContainer.querySelector("#detail-wheel-1");
        const wheel2 = mediaContainer.querySelector("#detail-wheel-2");

        const updateDetailCassetteUI = () => {
          if (state.playingPinId === pin.id) {
            playAudioBtn.textContent = "PARAR DEMO";
            wheel1.style.animation = "spin 3s linear infinite";
            wheel2.style.animation = "spin 3s linear infinite";
          } else {
            playAudioBtn.textContent = "TOCAR DEMO";
            wheel1.style.animation = "none";
            wheel2.style.animation = "none";
          }
        };

        updateDetailCassetteUI();

        playAudioBtn.onclick = () => {
          const gridCard = document.querySelector(`.pin[data-id="${pin.id}"] .pin-body`);
          toggleAudioPlayer(pin, gridCard || document.createElement("div"));
          updateDetailCassetteUI();
        };
        break;

      case "text":
        if (subtype === "diary") {
          mediaContainer.innerHTML = `
            <div class="detail-text-scrap">
              <div class="text-quote" style="font-size: 1.05rem;">${pin.textContent || ""}</div>
            </div>
          `;
        } else if (subtype === "list") {
          const checklistDiv = document.createElement("div");
          checklistDiv.className = "checklist-container detail-text-scrap";
          checklistDiv.style.minHeight = "200px";
          const listItems = pin.listItems || [];
          listItems.forEach((item) => {
            const itemDiv = document.createElement("div");
            itemDiv.className = `checklist-item ${item.checked ? 'checked' : ''}`;
            itemDiv.style.fontSize = "1.05rem";
            
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.checked;
            
            const textSpan = document.createElement("span");
            textSpan.textContent = item.text;
            
            itemDiv.append(checkbox, textSpan);
            itemDiv.onclick = (e) => {
              e.stopPropagation();
              item.checked = !item.checked;
              checkbox.checked = item.checked;
              itemDiv.classList.toggle("checked", item.checked);
              saveState();
              renderGallery();
            };
            checklistDiv.appendChild(itemDiv);
          });
          mediaContainer.appendChild(checklistDiv);
        }
        break;


      case "link":
        if (subtype === "bookmark") {
          mediaContainer.innerHTML = `
            <div class="detail-text-scrap" style="text-align: center; max-width: 320px;">
              <h4 class="notes-header">REFERÊNCIA EXTERNA</h4>
              <a href="${pin.linkUrl}" target="_blank" class="btn-create" style="display: block; text-decoration: none; text-align: center; margin: 20px 0;">
                ABRIR SITE EXTERNO
              </a>
              <span style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); word-break: break-all;">
                ${pin.linkUrl}
              </span>
            </div>
          `;
        } else if (subtype === "youtube") {
          const embedUrl = getYouTubeEmbedUrl(pin.linkUrl);
          if (embedUrl) {
            mediaContainer.innerHTML = `
              <div class="youtube-embed-container" style="width: 100%; max-width: 480px; padding-bottom: 270px; height: 0; position: relative;">
                <iframe src="${embedUrl}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top:0; left:0; width:100%; height:100%; border:0;"></iframe>
              </div>
            `;
          } else {
            mediaContainer.innerHTML = `
              <div class="detail-text-scrap" style="text-align: center; max-width: 320px;">
                <h4 class="notes-header">REFERÊNCIA DO YOUTUBE</h4>
                <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--heart-active);">[Link do YouTube inválido]</span>
              </div>
            `;
          }
        }
        break;

      case "video":
        const canvasId = `detail-canvas-crt-${pin.id}`;
        if (subtype === "gif") {
          mediaContainer.innerHTML = `
            <div class="crt-frame" style="width: 100%; max-width: 400px;">
              <div class="crt-scanlines"></div>
              <div class="crt-flicker"></div>
              <div class="crt-badge">GIF</div>
              <img class="crt-video" src="" style="width:100%; max-height:50vh; object-fit:contain; display:block;">
            </div>
          `;
          resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("img"), "src");
        } else if (subtype === "upload") {
          mediaContainer.innerHTML = `
            <div class="crt-frame" style="width: 100%; max-width: 400px;">
              <div class="crt-scanlines"></div>
              <div class="crt-flicker"></div>
              <div class="crt-badge">REC</div>
              <video class="crt-video" loop muted autoplay playsinline style="max-height:50vh;"></video>
            </div>
          `;
          resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("video"), "src");
        }
        break;
    }
  }

  
  initCustomSelects();
  syncCustomSelects();
}


window.updatePinStatusFromDetail = function () {
  if (!activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  const selectVal = document.getElementById("detailStatusSelect").value;
  if (pin) {
    pin.status = selectVal;
    saveState();
    renderGallery();
  }
};


window.toggleFavoriteDetail = function () {
  if (!activeDetailPinId) return;
  toggleFavorite(activeDetailPinId);

  
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");

  if (pin.favorite) {
    favBtn.classList.add("active");
    favText.textContent = "FAVORITADO";
  } else {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }
};


window.deletePinFromDetail = function () {
  if (!activeDetailPinId) return;
  if (confirm("Tem certeza que deseja excluir permanentemente este registro do arquivo criativo?")) {
    state.pins = state.pins.filter(p => p.id !== activeDetailPinId);

    
    if (state.playingPinId === activeDetailPinId) {
      stopAllAudio();
    }

    saveState();
    closePinDetailModal();
    renderGallery();
  }
};





let activeCreateFormType = "image";

window.openPinCreateModal = function () {
  document.getElementById("createPinForm").reset();

  
  document.querySelectorAll(".drag-drop-preview").forEach(preview => {
    preview.style.display = "none";
    preview.innerHTML = "";
  });
  document.querySelectorAll(".drag-drop-zone input[type='file']").forEach(input => {
    delete input.dataset.dbUrl;
  });

  
  const urls = ["createImageUrl", "createAudioUrl", "createVideoUrl"];
  urls.forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = "";
  });

  setCreateFormType("image");

  document.getElementById("pinCreateModal").classList.add("active");
  document.getElementById("pinCreateModal").setAttribute("aria-hidden", "false");
  syncCustomSelects();
};

window.closePinCreateModal = function () {
  document.getElementById("pinCreateModal").classList.remove("active");
  document.getElementById("pinCreateModal").setAttribute("aria-hidden", "true");
};


window.setCreateFormType = function (type) {
  activeCreateFormType = type;

  
  document.querySelectorAll(".type-tab").forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-type") === type) {
      tab.classList.add("active");
    }
  });

  
  document.querySelectorAll(".dynamic-input-group").forEach(group => {
    group.style.display = "none";
  });
  const activeGroup = document.getElementById(`input-group-${type}`);
  if (activeGroup) activeGroup.style.display = "block";

  
  const subtypeSelect = document.getElementById("createSubtype");
  if (subtypeSelect) {
    subtypeSelect.innerHTML = "";
    const subtypes = TYPE_SUBTYPES[type] || [];
    subtypes.forEach(sub => {
      const opt = document.createElement("option");
      opt.value = sub;
      opt.textContent = SUBTYPE_LABELS[sub] || sub;
      subtypeSelect.appendChild(opt);
    });
    
    handleCreateSubtypeChange(subtypes[0]);
  }
  syncCustomSelects();
};

window.handleCreateSubtypeChange = function (subtype) {
  const activeGroup = document.getElementById(`input-group-${activeCreateFormType}`);
  if (!activeGroup) return;

  activeGroup.querySelectorAll(".subtype-input-group").forEach(subGroup => {
    subGroup.style.display = "none";
  });

  let targetId = "";
  if (activeCreateFormType === "image") {
    if (subtype === "polaroid") targetId = "group-image-polaroid";
    else if (subtype === "collage") targetId = "group-image-collage";
  } else if (activeCreateFormType === "audio") {
    if (subtype === "upload") targetId = "group-audio-upload";
    else if (subtype === "voice") targetId = "group-audio-voice";
  } else if (activeCreateFormType === "text") {
    if (subtype === "diary") targetId = "group-text-diary";
    else if (subtype === "list") targetId = "group-text-list";
  } else if (activeCreateFormType === "video") {
    if (subtype === "gif" || subtype === "upload") targetId = "group-video-upload";
  }

  if (targetId) {
    const targetGroup = document.getElementById(targetId);
    if (targetGroup) targetGroup.style.display = "block";
  }
  syncCustomSelects();
};


window.handleCreatePinSubmit = function (e) {
  e.preventDefault();

  const title = document.getElementById("createTitle").value.trim();
  const subtype = document.getElementById("createSubtype").value;
  const universe = getUniverseForPin(activeCreateFormType);
  const description = document.getElementById("createDescription").value.trim();
  const status = document.getElementById("createStatus").value;
  const favorite = document.getElementById("createFavorite").checked;

  
  const vibes = [];
  document.querySelectorAll("input[name='createVibes']:checked").forEach(cb => {
    vibes.push(cb.value);
  });

  const id = `reg-${Date.now()}`;
  const createdAt = new Date().toISOString();

  const newPin = {
    id,
    title,
    universe,
    description,
    status,
    favorite,
    vibes,
    createdAt,
    type: activeCreateFormType,
    subtype
  };

  
  switch (activeCreateFormType) {
    case "image":
      if (subtype === "polaroid") {
        const fileInput = document.getElementById("imageSingleFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.imageUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.imageUrl = document.getElementById("createImageUrl").value.trim() || SVG_PLACEHOLDER;
        }
      } else if (subtype === "collage") {
        newPin.collageUrls = [];
        for (let i = 1; i <= 3; i++) {
          const fileInput = document.getElementById(`collageFileInput${i}`);
          if (fileInput && fileInput.dataset.dbUrl) {
            newPin.collageUrls.push(fileInput.dataset.dbUrl);
          } else {
            
            newPin.collageUrls.push(COLLAGE_PLACEHOLDERS[i - 1]);
          }
        }
      }
      break;

    case "audio":
      if (subtype === "voice") {
        newPin.audioUrl = document.getElementById("createAudioUrl").value.trim();
      } else if (subtype === "upload") {
        const fileInput = document.getElementById("audioFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.audioUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.audioUrl = document.getElementById("createAudioUrl").value.trim();
        }
      }
      break;

    case "text":
      if (subtype === "diary") {
        newPin.textContent = document.getElementById("createPoemText").value;
      } else if (subtype === "list") {
        newPin.listItems = document.getElementById("createListItems").value.split("\n")
          .map(item => item.trim())
          .filter(Boolean)
          .map(item => ({ text: item, checked: false }));
      }
      break;

    case "link":
      newPin.linkUrl = document.getElementById("createLinkUrl").value.trim() || "https://google.com";
      newPin.linkLabel = document.getElementById("createLinkLabel").value.trim() || title;
      break;

    case "video":
      if (subtype === "gif" || subtype === "upload") {
        const fileInput = document.getElementById("videoFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.videoUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.videoUrl = document.getElementById("createVideoUrl").value.trim();
        }
      }
      break;
  }

  state.pins.unshift(newPin); 
  saveState();

  closePinCreateModal();
  renderGallery();
};




function convertToCustomSelect(selectElement) {
  if (selectElement.dataset.customized === "true") return;
  selectElement.dataset.customized = "true";

  
  selectElement.style.display = "none";

  const wrapper = document.createElement("div");
  wrapper.className = "custom-select-wrapper";
  if (selectElement.id) wrapper.id = "wrapper-" + selectElement.id;
  
  
  if (selectElement.classList.contains("meta-select-input")) {
    wrapper.classList.add("meta-select-input-custom");
  }

  const trigger = document.createElement("div");
  trigger.className = "custom-select-trigger";

  
  const selectedOption = selectElement.options[selectElement.selectedIndex] || selectElement.options[0];
  trigger.textContent = selectedOption ? selectedOption.textContent : "";

  const optionsContainer = document.createElement("ul");
  optionsContainer.className = "custom-select-options";

  
  const updateOptions = () => {
    optionsContainer.innerHTML = "";
    Array.from(selectElement.options).forEach((opt, idx) => {
      const li = document.createElement("li");
      li.textContent = opt.textContent;
      li.dataset.value = opt.value;
      if (idx === selectElement.selectedIndex) {
        li.className = "selected";
      }

      li.onclick = (e) => {
        e.stopPropagation();
        selectElement.selectedIndex = idx;
        trigger.textContent = opt.textContent;

        
        const event = new Event('change', { bubbles: true });
        selectElement.dispatchEvent(event);
        if (selectElement.onchange) {
          selectElement.onchange();
        }

        
        wrapper.classList.remove("open");
      };

      optionsContainer.appendChild(li);
    });
  };

  updateOptions();

  
  const observer = new MutationObserver(() => {
    updateOptions();
    const currentSelected = selectElement.options[selectElement.selectedIndex] || selectElement.options[0];
    trigger.textContent = currentSelected ? currentSelected.textContent : "";
  });
  observer.observe(selectElement, { childList: true, subtree: true });

  trigger.onclick = (e) => {
    e.stopPropagation();
    
    document.querySelectorAll(".custom-select-wrapper").forEach(w => {
      if (w !== wrapper) w.classList.remove("open");
    });
    wrapper.classList.toggle("open");
  };

  wrapper.appendChild(trigger);
  wrapper.appendChild(optionsContainer);

  
  selectElement.parentNode.insertBefore(wrapper, selectElement.nextSibling);
}

window.initCustomSelects = function () {
  document.querySelectorAll("select").forEach(select => {
    convertToCustomSelect(select);
  });
};

window.syncCustomSelects = function () {
  document.querySelectorAll("select").forEach(select => {
    if (select.dataset.customized === "true") {
      const wrapper = select.nextSibling;
      if (wrapper && wrapper.classList.contains("custom-select-wrapper")) {
        const trigger = wrapper.querySelector(".custom-select-trigger");
        const selectedOption = select.options[select.selectedIndex];
        if (trigger && selectedOption) {
          trigger.textContent = selectedOption.textContent;
        }
        
        wrapper.querySelectorAll(".custom-select-options li").forEach(li => {
          li.classList.remove("selected");
          if (selectedOption && li.dataset.value === selectedOption.value) {
            li.classList.add("selected");
          }
        });
      }
    }
  });
};


document.addEventListener("click", () => {
  document.querySelectorAll(".custom-select-wrapper").forEach(w => {
    w.classList.remove("open");
  });
});


document.addEventListener("DOMContentLoaded", () => {
  initApp();
});