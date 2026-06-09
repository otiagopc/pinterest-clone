// Config e dados iniciais
export const DEFAULT_UNIVERSES = ["COLD SKETCHES", "MIDNIGHT RADIO", "LO-FI DIARIES", "ANALOG DREAMS"];
export const TYPE_TO_UNIVERSE = {
  image: "COLD SKETCHES",
  audio: "MIDNIGHT RADIO",
  text: "LO-FI DIARIES",
  video: "ANALOG DREAMS"
};

export const TYPE_SUBTYPES = {
  image: ["polaroid"],
  audio: ["voice", "upload"],
  text: ["diary", "list", "bookmark"],
  video: ["gif", "upload", "youtube"]
};

export const SUBTYPE_LABELS = {
  polaroid: "Foto Polaroid Única [img]",
  voice: "Gravar Nota de Voz (Microfone) [rec]",
  upload: "Carregar Arquivo Local (MP3/WAV/MP4) [file]",
  diary: "Nota de Diário datilografada [txt]",
  list: "Lista de Tarefas interativa [list]",
  bookmark: "Link de Referência clássico [link]",
  youtube: "Vídeo do YouTube incorporado [yt]",
  gif: "GIF Animado em Loop [gif]"
};

export const DEFAULT_VIBES = ["ideia", "em-progresso", "finalizado", "arquivado", "nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "decay", "album-single"];

export const SVG_PLACEHOLDER = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%230c0d0d'/><rect x='10' y='10' width='380' height='380' fill='none' stroke='%232b2e2e' stroke-width='1'/><line x1='10' y1='10' x2='390' y2='390' stroke='%231b1d1d' stroke-width='1'/><line x1='390' y1='10' x2='10' y2='390' stroke='%231b1d1d' stroke-width='1'/><circle cx='200' cy='200' r='80' fill='none' stroke='%232b2e2e' stroke-width='1' stroke-dasharray='4,4'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='11' fill='%23808383' letter-spacing='2'>[NO_FILE_CONNECTED]</text><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='8' fill='%23808383'>SYS_ERR: 404_VOID</text></svg>`;

export const MOCK_PINS = [];

// Estado global da aplicação em memória
export let state = {
  pins: [],
  universes: [],
  collections: [],
  filters: {
    search: "",
    universe: "all",
    type: "all",
    vibe: "all",
    favorites: false
  },
  activeTheme: "noir",
  playingPinId: null,
  externalAudio: null,
  activeDetailPinId: null
};

// ----------------------------------------------------
// PERSISTÊNCIA LOCAL (LocalStorage com cache e debounce)
// ----------------------------------------------------
const pendingSaves = {};
const pendingData = {};

export function saveData(key, data) {
  pendingData[key] = data;

  if (pendingSaves[key]) {
    clearTimeout(pendingSaves[key]);
  }

  pendingSaves[key] = setTimeout(() => {
    try {
      const dataToSave = pendingData[key];
      if (dataToSave !== undefined) {
        localStorage.setItem(key, JSON.stringify(dataToSave));
      }
      delete pendingSaves[key];
      delete pendingData[key];
    } catch (e) {
      console.error("Erro ao salvar dados no storage:", e);
    }
  }, 500);

  return true;
}

export function loadData(key) {
  if (pendingData[key] !== undefined) {
    return pendingData[key];
  }

  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item);
    } catch {
      return item;
    }
  } catch (e) {
    console.error("Erro ao carregar dados do storage:", e);
    return null;
  }
}

// ----------------------------------------------------
// BANCO DE DADOS DE MÍDIAS LOCAIS (IndexedDB)
// ----------------------------------------------------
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

export const mediaStorage = new MediaStorage();

export function saveState() {
  saveData("creative_archive_pins", state.pins);
  saveData("creative_archive_collections", state.collections);
}

// ----------------------------------------------------
// BACKUP E RESTAURAÇÃO (JSON)
// ----------------------------------------------------
export function exportBackup() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const formattedDate = `${yyyy}-${mm}-${dd}`;

  const backup = {
    pins: state.pins,
    universes: state.universes,
    collections: state.collections,
    settings: {
      theme: state.activeTheme
    },
    exportDate: Date.now()
  };

  const jsonString = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", url);
  downloadAnchor.setAttribute("download", `ink-static-backup-${formattedDate}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
}

export function importBackup(jsonData) {
  try {
    const importedState = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    if (importedState && Array.isArray(importedState.pins)) {
      localStorage.clear();

      state.pins = importedState.pins;
      state.collections = importedState.collections || [];
      state.universes = importedState.universes || [];

      saveState();

      // Chamar renderizadores visuais expostos
      if (typeof window.renderUniverses === 'function') window.renderUniverses();
      if (typeof window.renderVibes === 'function') window.renderVibes();
      if (typeof window.renderGallery === 'function') window.renderGallery();
      return true;
    }
    return false;
  } catch (e) {
    console.error("Erro ao importar backup:", e);
    return false;
  }
}

export function handleExportBackup() {
  exportBackup();
}

export function triggerImportBackup() {
  const input = document.getElementById("importBackupInput");
  if (input) input.click();
}

export function handleImportBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const contents = e.target.result;
      const importedState = JSON.parse(contents);

      if (!importedState || !importedState.pins) {
        alert("Erro: Arquivo inválido. O backup deve conter uma lista de pins.");
        event.target.value = "";
        return;
      }

      if (confirm("Deseja substituir os dados atuais?")) {
        const success = importBackup(importedState);
        if (success) {
          alert("Backup importado com sucesso!");
        } else {
          alert("Erro ao importar o arquivo de backup. Verifique o formato.");
        }
      }
    } catch (err) {
      console.error("Erro ao importar arquivo:", err);
      alert("Erro ao importar o arquivo de backup. Verifique o formato.");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

// Expor no global para botões do HTML
window.handleExportBackup = handleExportBackup;
window.triggerImportBackup = triggerImportBackup;
window.handleImportBackup = handleImportBackup;
