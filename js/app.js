import { state, DEFAULT_UNIVERSES, MOCK_PINS } from './storage/state.js';
import { mediaStorage } from './storage/storage.js';
import { setTheme } from './themes/themes.js';
import { renderUniverses } from './universes/universes.js';
import { renderVibes, renderFormVibes, setupNewCollectionListener } from './collections/collections.js';
import { renderGallery } from './gallery/renderGallery.js';
import { initCustomSelects } from './utils/dom.js';
import { setupImageDragDropZones } from './uploads/imageUpload.js';
import { setupAudioDragDropZones, setupVoiceRecorder } from './uploads/audioUpload.js';
import { setupVideoDragDropZones } from './uploads/videoUpload.js';
import { openCreateModal } from './modals/createModal.js';
import { loadData, saveData } from './services/storageService.js';
import './modals/detailModal.js';
import './services/backupService.js';
import { initShortcuts } from './services/shortcutService.js';

// inicializacao do sistema
export function initApp() {
  const storedTheme = loadData("creative_archive_theme");
  if (storedTheme) {
    setTheme(storedTheme);
  }

  mediaStorage.init().then(() => {
    state.universes = [...DEFAULT_UNIVERSES];

    const storedCollections = loadData("creative_archive_collections");
    if (storedCollections) {
      state.collections = storedCollections;
    } else {
      const initialSeed = ["nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "decay", "projeto-zine", "album-single"];
      const existingPinsVibes = new Set();
      
      const storedPinsData = loadData("creative_archive_pins");
      if (storedPinsData) {
        try {
          storedPinsData.forEach(pin => {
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
      saveData("creative_archive_collections", state.collections);
    }

    const storedPins = loadData("creative_archive_pins");
    if (storedPins) {
      state.pins = storedPins;
      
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
        saveData("creative_archive_pins", state.pins);
      }
    } else {
      state.pins = [...MOCK_PINS];
      saveData("creative_archive_pins", state.pins);
    }

    renderUniverses();
    renderVibes();
    renderGallery();
    setupEventListeners();
    renderFormVibes();
    
    // inicializar drag and drops de criacao
    setupImageDragDropZones();
    setupAudioDragDropZones();
    setupVideoDragDropZones();
    setupVoiceRecorder();

    initCustomSelects();
    initShortcuts();
  }).catch(err => {
    console.error("Erro crítico ao inicializar o banco IndexedDB:", err);
  });
}

// escuta de eventos do dom
export function setupEventListeners() {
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

    // delegacao de eventos para fechar a sidebar no mobile
    sidebar.onclick = (e) => {
      if (e.target.classList.contains("delete-tag-btn")) {
        return;
      }
      const item = e.target.closest(".sidebar-list li, .vibe-tag");
      if (item && window.innerWidth < 768) {
        sidebar.classList.remove("active");
        sidebarOverlay.classList.remove("active");
        menuToggleBtn.classList.remove("active");
      }
    };
  }
  
  const searchBar = document.getElementById("searchBar");
  const searchClearBtn = document.getElementById("searchClearBtn");

  if (searchBar && searchClearBtn) {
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
  }
  
  const favoritesToggle = document.getElementById("favoritesToggle");
  if (favoritesToggle) {
    favoritesToggle.onclick = () => {
      state.filters.favorites = !state.filters.favorites;
      favoritesToggle.classList.toggle("active", state.filters.favorites);
      renderGallery();
    };
  }

  const openBtn = document.getElementById("openCreateModalBtn");
  if (openBtn) openBtn.onclick = () => openCreateModal();
  
  const emptyBtn = document.getElementById("emptyCreateBtn");
  if (emptyBtn) emptyBtn.onclick = () => openCreateModal();

  document.querySelectorAll("#statusList li").forEach(item => {
    item.onclick = () => {
      const targetStatus = item.getAttribute("data-status");
      document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));

      if (state.filters.status === targetStatus && targetStatus !== "all") {
        state.filters.status = "all";
        const allLi = document.querySelector("#statusList li[data-status='all']");
        if (allLi) allLi.classList.add("active");
      } else {
        item.classList.add("active");
        state.filters.status = targetStatus;
      }
      renderGallery();
    };
  });

  const clearBtn = document.getElementById("clearAllFilters");
  if (clearBtn) clearBtn.onclick = () => resetAllFilters();
  
  const resetLink = document.getElementById("resetFiltersLink");
  if (resetLink) resetLink.onclick = () => resetAllFilters();

  setupNewCollectionListener();
}

// redefinir filtros ativos
export function resetAllFilters() {
  state.filters = {
    search: "",
    universe: "all",
    status: "all",
    type: "all",
    vibe: "all",
    favorites: false
  };

  const searchBar = document.getElementById("searchBar");
  const searchClearBtn = document.getElementById("searchClearBtn");
  if (searchBar) searchBar.value = "";
  if (searchClearBtn) searchClearBtn.style.display = "none";

  const favoritesToggle = document.getElementById("favoritesToggle");
  if (favoritesToggle) favoritesToggle.classList.remove("active");

  document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));
  const allLi = document.querySelector("#statusList li[data-status='all']");
  if (allLi) allLi.classList.add("active");

  renderUniverses();
  renderVibes();
  renderGallery();
}

// inicializar no carregamento do dom
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});
