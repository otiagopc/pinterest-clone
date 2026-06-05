import { state } from '../storage/state.js';
import { getFilteredPins } from '../gallery/filters.js';
import { openCreateModal, closeCreateModal } from '../modals/createModal.js';
import { openDetailModal, closeDetailModal } from '../modals/detailModal.js';
import { toggleDetailFavorite, deletePin } from '../modals/detailActions.js';

// gerenciar e escutar atalhos de teclado da aplicacao
export function initShortcuts() {
  window.addEventListener('keydown', (e) => {
    // 1. ESC: Fechar qualquer modal ativo a qualquer momento ou desfocar de campos de texto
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

    // verificar se o usuario esta digitando em algum campo
    const activeEl = document.activeElement;
    const isTyping = activeEl && (
      activeEl.tagName === 'INPUT' || 
      activeEl.tagName === 'TEXTAREA' || 
      activeEl.tagName === 'SELECT' || 
      activeEl.isContentEditable
    );

    if (isTyping) return;

    // 2. Tecla N: Registrar nova ideia (abrir modal se nenhum modal estiver aberto)
    if (e.key.toLowerCase() === 'n') {
      const createModal = document.getElementById("pinCreateModal");
      const detailModal = document.getElementById("pinDetailModal");
      
      const isCreateOpen = createModal && createModal.classList.contains("active");
      const isDetailOpen = detailModal && detailModal.classList.contains("active");
      
      if (!isCreateOpen && !isDetailOpen) {
        e.preventDefault();
        openCreateModal("image"); // Abre com o tipo padrao de cold sketch (imagem)
      }
    }

    // 3. Tecla /: Focar no campo de pesquisa
    if (e.key === '/') {
      e.preventDefault();
      const searchBar = document.getElementById("searchBar");
      if (searchBar) {
        searchBar.focus();
        searchBar.select();
      }
    }

    // 4. Setas Esquerda/Direita e Outros Atalhos do Modal de Detalhes (F, DEL)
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
