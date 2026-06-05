import { state } from '../storage/state.js';
import { saveState } from '../storage/storage.js';
import { renderGallery } from '../gallery/renderGallery.js';

// renderizar nuvem de vibes na lateral
export function renderVibes() {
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

// selecionar vibe e filtrar a galeria
export function selectVibe(vibe) {
  if (state.filters.vibe === vibe && vibe !== "all") {
    state.filters.vibe = "all";
  } else {
    state.filters.vibe = vibe;
  }
  renderVibes();
  renderGallery();
}

// renderizar checkboxes de vibe no form de criacao
export function renderFormVibes() {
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

// abrir/fechar input de nova colecao
export function toggleNewCollectionInput() {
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
}

// configurar listener para adicionar colecao via enter
export function setupNewCollectionListener() {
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

// adicionar nova colecao
export function addNewCollection(name) {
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
  renderVibes();
  renderFormVibes();
  
  if (state.activeDetailPinId) {
    const pin = state.pins.find(p => p.id === state.activeDetailPinId);
    if (pin && typeof window.renderDetailContent === "function") {
      window.renderDetailContent(pin);
    }
  }
}

// deletar colecao existente
export function deleteCollection(name) {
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
    renderVibes();
    renderGallery();
    renderFormVibes();
    
    if (state.activeDetailPinId) {
      const pin = state.pins.find(p => p.id === state.activeDetailPinId);
      if (pin && typeof window.renderDetailContent === "function") {
        window.renderDetailContent(pin);
      }
    }
  }
}

// expor no global
window.toggleNewCollectionInput = toggleNewCollectionInput;
window.renderVibes = renderVibes;
window.renderFormVibes = renderFormVibes;
