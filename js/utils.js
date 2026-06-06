import { mediaStorage, TYPE_TO_UNIVERSE } from './storage.js';

// ----------------------------------------------------
// HELPERS DE STRING E CONVERSÃO
// ----------------------------------------------------
export function limitString(str, num) {
  if (!str) return "";
  if (str.length <= num) return str;
  return str.slice(0, num) + "...";
}

export function getDefaultSubtype(type) {
  switch (type) {
    case "image": return "polaroid";
    case "audio": return "upload";
    case "text": return "diary";
    case "video": return "gif";
    default: return "";
  }
}

export function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  let videoId = "";
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    videoId = match[2];
  }
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : "";
}

export function getStatusLabel(status) {
  switch (status) {
    case "ideia": return "[○] ideia";
    case "em progresso": return "[/] em progresso";
    case "finalizado": return "[x] finalizado";
    case "arquivado": return "[-] arquivado";
    default: return "[?] status";
  }
}

export function getUniverseForPin(type) {
  return TYPE_TO_UNIVERSE[type] || "COLD SKETCHES";
}

export function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString('pt-BR');
}

// ----------------------------------------------------
// GERENCIAMENTO DE DOM E COMPONENTES VISUAIS CUSTOMIZADOS
// ----------------------------------------------------
export function resolveMediaSrc(srcString, element, property = "src") {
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

export function convertToCustomSelect(selectElement) {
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

export function initCustomSelects() {
  document.querySelectorAll("select").forEach(select => {
    convertToCustomSelect(select);
  });
}

export function syncCustomSelects() {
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
}

// Fechar custom selects ao clicar fora
document.addEventListener("click", () => {
  document.querySelectorAll(".custom-select-wrapper").forEach(w => {
    w.classList.remove("open");
  });
});

// ----------------------------------------------------
// DRAG AND DROP - PROCESSAMENTO BÁSICO DE ARQUIVOS
// ----------------------------------------------------
export function setupDragDropZone(zoneId, inputId, previewId) {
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

export function handleFileSelected(file, input, previewElement) {
  if (!file) return;

  if (previewElement) {
    previewElement.style.display = "block";
    previewElement.innerHTML = `<span>Carregando arquivo...</span>`;
  }

  mediaStorage.saveMedia(file).then(key => {
    const dbUrl = "db://" + key;
    input.dataset.dbUrl = dbUrl;
    input.dispatchEvent(new CustomEvent('dbUrlSaved', { detail: { dbUrl } }));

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

// Expor no escopo global
window.initCustomSelects = initCustomSelects;
window.syncCustomSelects = syncCustomSelects;
