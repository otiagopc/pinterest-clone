import { state } from '../storage/state.js';
import { renderDetailContent } from './detailRenderer.js';
import { forceSavePending } from './detailEditor.js';

// abrir modal de detalhe do pin pelo id
export function openDetailModal(id) {
  const pin = state.pins.find(p => p.id === id);
  if (!pin) return;

  state.activeDetailPinId = id;

  renderDetailContent(pin);

  const modal = document.getElementById("pinDetailModal");
  if (modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
  }
}

// fechar modal de detalhe do pin
export function closeDetailModal() {
  forceSavePending();
  const modal = document.getElementById("pinDetailModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }
  state.activeDetailPinId = null;
}

// configuracao inicial do modal
export function setupDetailModal() {
  // no momento gerenciado inline e via eventos globais
}

// expor no global para botoes e inline events
window.openDetailModal = openDetailModal;
window.closeDetailModal = closeDetailModal;
window.setupDetailModal = setupDetailModal;
