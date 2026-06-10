import { state, DEFAULT_UNIVERSES, DEFAULT_VIBES, MOCK_PINS, mediaStorage, loadData, saveData, saveState } from './storage.js';
import { renderVibes, renderFormVibes, setupNewCollectionListener, renderGallery, getFilteredPins } from './gallery.js';
import { initCustomSelects } from './utils.js';
import { setupFileDragDropZone } from './uploads.js';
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
      state.collections = [...DEFAULT_VIBES];
      saveData("creative_archive_collections", state.collections);
    }

    const storedPins = loadData("creative_archive_pins");
    if (storedPins) {
      state.pins = storedPins;
    } else {
      state.pins = [...MOCK_PINS];
      saveState();
    }



    renderVibes();
    renderGallery();
    setupEventListeners();
    renderFormVibes();
    
    // Inicializar drag and drop unificado de criacao
    setupFileDragDropZone();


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


  renderVibes();
  renderGallery();
}

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

// Registro do Service Worker para suporte PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registrado com sucesso:', reg.scope))
      .catch(err => console.error('Falha ao registrar Service Worker:', err));
  });
}
