import { state, DEFAULT_UNIVERSES, MOCK_PINS, mediaStorage, loadData, saveData, saveState } from './storage.js';
import { renderUniverses, renderVibes, renderFormVibes, setupNewCollectionListener, renderGallery, getFilteredPins } from './gallery.js';
import { initCustomSelects } from './utils.js';
import { setupImageDragDropZones, setupAudioDragDropZones, setupVideoDragDropZones, setupVoiceRecorder } from './uploads.js';
import { openCreateModal, closeCreateModal, openDetailModal, closeDetailModal, toggleDetailFavorite, deletePin } from './modals.js';

// ----------------------------------------------------
// ATALHOS DE TECLADO (HOTKEYS)
// ----------------------------------------------------
export function initShortcuts() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const createModal = document.getElementById("pinCreateModal");
      const detailModal = document.getElementById("pinDetailModal");
      
      const isCreateOpen = createModal && createModal.classList.contains("active");
      const isDetailOpen = detailModal && detailModal.classList.contains("active");
      
      if (isCreateOpen || isDetailOpen) {
        if (isCreateOpen) closeCreateModal();
        if (isDetailOpen) closeDetailModal();
        if (document.activeElement) document.activeElement.blur();
      } else {
        const activeEl = document.activeElement;
        const isTyping = activeEl && (
          activeEl.tagName === 'INPUT' || 
          activeEl.tagName === 'TEXTAREA' || 
          activeEl.tagName === 'SELECT' || 
          activeEl.isContentEditable
        );
        if (isTyping) {
          activeEl.blur();
        }
      }
      return;
    }

    const activeEl = document.activeElement;
    const isTyping = activeEl && (
      activeEl.tagName === 'INPUT' || 
      activeEl.tagName === 'TEXTAREA' || 
      activeEl.tagName === 'SELECT' || 
      activeEl.isContentEditable
    );

    if (isTyping) return;

    // Tecla N: Registrar nova ideia
    if (e.key.toLowerCase() === 'n') {
      const createModal = document.getElementById("pinCreateModal");
      const detailModal = document.getElementById("pinDetailModal");
      
      const isCreateOpen = createModal && createModal.classList.contains("active");
      const isDetailOpen = detailModal && detailModal.classList.contains("active");
      
      if (!isCreateOpen && !isDetailOpen) {
        e.preventDefault();
        openCreateModal();
      }
    }

    // Tecla /: Focar busca
    if (e.key === '/') {
      e.preventDefault();
      const searchBar = document.getElementById("searchBar");
      if (searchBar) {
        searchBar.focus();
        searchBar.select();
      }
    }

    // Setas e atalhos de detalhes
    if (state.activeDetailPinId) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        
        const filteredPins = getFilteredPins(state.pins, state.filters);
        if (filteredPins.length === 0) return;
        
        const currentIndex = filteredPins.findIndex(p => p.id === state.activeDetailPinId);
        if (currentIndex === -1) return;
        
        let nextIndex;
        if (e.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % filteredPins.length;
        } else {
          nextIndex = (currentIndex - 1 + filteredPins.length) % filteredPins.length;
        }
        
        openDetailModal(filteredPins[nextIndex].id);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleDetailFavorite();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        deletePin();
      }
    }
  });
}

// ----------------------------------------------------
// INICIALIZAÇÃO DO SISTEMA
// ----------------------------------------------------
export function initApp() {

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
        saveState();
      }
    } else {
      state.pins = [...MOCK_PINS];
      saveState();
    }

    renderUniverses();
    renderVibes();
    renderGallery();
    setupEventListeners();
    renderFormVibes();
    
    // Inicializar drag and drops de criacao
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

// ----------------------------------------------------
// ESCUTA DE EVENTOS DO DOM
// ----------------------------------------------------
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

    // Delegacao de eventos para fechar a sidebar no mobile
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

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});
