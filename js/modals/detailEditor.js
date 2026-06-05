import { state } from '../storage/state.js';
import { saveState } from '../storage/storage.js';

let autoSaveTimeout = null;
let pendingPinToSave = null;

// Enfileira o auto-save com debounce de 2 segundos (inatividade)
export function queueAutoSave(pin) {
  pendingPinToSave = pin;

  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
  }

  autoSaveTimeout = setTimeout(() => {
    forceSavePending();
  }, 2000);
}

// Força o salvamento de alterações pendentes de imediato (ex: ao fechar modal)
export function forceSavePending() {
  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = null;
  }

  if (pendingPinToSave) {
    saveState();
    updateCardDOM(pendingPinToSave);
    pendingPinToSave = null;
  }
}

// Auxiliar para atualizar apenas o card específico na galeria DOM sem remontar o grid inteiro
export function updateCardDOM(pin) {
  const card = document.querySelector(`.pin[data-id="${pin.id}"]`);
  if (!card) return;

  // 1. Atualizar Título
  const titleEl = card.querySelector(".pin-card-title");
  if (titleEl) {
    titleEl.textContent = pin.title;
  }

  // 2. Atualizar Descrição (usada nos cards de link/bookmark)
  const descEl = card.querySelector(".link-description");
  if (descEl) {
    const limit = (str, num) => {
      if (!str) return "";
      if (str.length <= num) return str;
      return str.slice(0, num) + "...";
    };
    descEl.textContent = limit(pin.description, 80);
  }

  // 3. Atualizar Vibes / Tags inline
  const tagsPrevEl = card.querySelector(".pin-tags-preview");
  if (tagsPrevEl) {
    tagsPrevEl.innerHTML = "";
    if (pin.vibes) {
      pin.vibes.forEach(tag => {
        const span = document.createElement("span");
        span.className = "pin-tag-inline";
        span.textContent = `#${tag}`;
        tagsPrevEl.appendChild(span);
      });
    }
  }

  // 4. Atualizar Texto de Diário (type text, subtype diary)
  const quoteEl = card.querySelector(".text-quote");
  if (quoteEl) {
    quoteEl.textContent = pin.textContent || "";
  }

  // 5. Atualizar URL / Label do Link (type text, subtype bookmark)
  const urlEl = card.querySelector(".link-url-text");
  if (urlEl) {
    urlEl.textContent = pin.linkUrl || "";
  }
  const labelEl = card.querySelector(".link-label-title");
  if (labelEl) {
    labelEl.textContent = pin.title || "Acessar link";
  }
  const cardBtn = card.querySelector(".card-link-btn");
  if (cardBtn) {
    cardBtn.href = pin.linkUrl || "";
  }

  // 6. Atualizar Lista de Tarefas (type text, subtype list)
  const checklistContainer = card.querySelector(".checklist-container");
  if (checklistContainer) {
    const oldItems = checklistContainer.querySelectorAll(".checklist-item");
    oldItems.forEach(el => el.remove());
    
    const rippedEdge = checklistContainer.querySelector(".ripped-edge-bottom");
    const listItems = pin.listItems || [];
    listItems.forEach(item => {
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
        const detailCB = document.querySelector(`#detailChecklistEditor .checklist-edit-item[data-index="${listItems.indexOf(item)}"] .checklist-item-cb`);
        if (detailCB) {
          detailCB.checked = item.checked;
        }
      };
      
      if (rippedEdge) {
        checklistContainer.insertBefore(itemDiv, rippedEdge);
      } else {
        checklistContainer.appendChild(itemDiv);
      }
    });
  }
}

// Auto-salvar Título
export function autoSaveDetailTitle(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.title = value.trim() || "[Sem título]";
  queueAutoSave(pin);
}

// Auto-salvar Descrição / Anotações
export function autoSaveDetailDescription(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.description = value.trim();
  queueAutoSave(pin);
}

// Auto-salvar Vibes / Coleções
export function autoSaveDetailVibes() {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;

  const selectedVibes = [];
  document.querySelectorAll("input[name='editVibes']:checked").forEach(cb => {
    selectedVibes.push(cb.value);
  });
  pin.vibes = selectedVibes;
  saveState();
  updateCardDOM(pin);
}

// Auto-salvar Conteúdo de Texto (Diário)
export function autoSaveTextContent(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.textContent = value;
  queueAutoSave(pin);
}

// Auto-salvar Itens de Lista
export function autoSaveListItems(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;

  pin.listItems = value.split("\n")
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => {
      const oldItem = pin.listItems && pin.listItems.find(i => i.text === item);
      return {
        text: item,
        checked: oldItem ? oldItem.checked : false
      };
    });
  
  queueAutoSave(pin);
  
  // Re-renderizar o checklist display acima sem recriar o textarea
  if (typeof window.refreshChecklistDisplay === 'function') {
    window.refreshChecklistDisplay(pin);
  }
}

// Auto-salvar URL de Link ou YouTube
export function autoSaveLinkUrl(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.linkUrl = value.trim() || "https://google.com";
  queueAutoSave(pin);

  // Atualizar visual da mídia (ex: iframe do youtube ou link card)
  if (typeof window.refreshMediaPreview === 'function') {
    window.refreshMediaPreview(pin);
  }
}

// Expor no escopo global
window.autoSaveDetailTitle = autoSaveDetailTitle;
window.autoSaveDetailDescription = autoSaveDetailDescription;
window.autoSaveDetailVibes = autoSaveDetailVibes;
window.autoSaveTextContent = autoSaveTextContent;
window.autoSaveListItems = autoSaveListItems;
window.autoSaveLinkUrl = autoSaveLinkUrl;
window.forceSavePending = forceSavePending;
