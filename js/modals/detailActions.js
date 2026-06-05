import { state } from '../storage/state.js';
import { saveState } from '../storage/storage.js';
import { renderGallery } from '../gallery/renderGallery.js';
import { toggleFavorite, stopAllAudio } from '../gallery/renderPin.js';
import { closeDetailModal } from './detailModal.js';

// excluir o registro de pin a partir do modal de detalhes
export function deletePin() {
  if (!state.activeDetailPinId) return;
  if (confirm("Tem certeza que deseja excluir permanentemente este registro do arquivo criativo?")) {
    state.pins = state.pins.filter(p => p.id !== state.activeDetailPinId);

    if (state.playingPinId === state.activeDetailPinId) {
      stopAllAudio();
    }

    saveState();
    closeDetailModal();
    renderGallery();
  }
}

// favoritar/desfavoritar pin a partir do modal de detalhes
export function toggleDetailFavorite() {
  if (!state.activeDetailPinId) return;
  toggleFavorite(state.activeDetailPinId);

  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");

  if (favBtn && favText && pin) {
    if (pin.favorite) {
      favBtn.classList.add("active");
      favText.textContent = "FAVORITADO";
    } else {
      favBtn.classList.remove("active");
      favText.textContent = "FAVORITAR";
    }
  }
}

// atualizar status do pin a partir da visualizacao de detalhes
export function updatePinStatus() {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  const selectVal = document.getElementById("detailStatusSelect").value;
  if (pin) {
    pin.status = selectVal;
    saveState();
    renderGallery();
  }
}

// expor no global
window.deletePin = deletePin;
window.toggleDetailFavorite = toggleDetailFavorite;
window.updatePinStatus = updatePinStatus;
