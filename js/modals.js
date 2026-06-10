import { state, SVG_PLACEHOLDER, TYPE_SUBTYPES, SUBTYPE_LABELS, saveState } from './storage.js';
import { getUniverseForPin, getDefaultSubtype, getYouTubeEmbedUrl, formatDate, limitString, resolveMediaSrc, initCustomSelects, syncCustomSelects, getCleanSiteName, fetchLinkTitle, renderRichText, isUrl } from './utils.js';
import { toggleAudioPlayer, stopAllAudio, toggleFavorite, renderGallery, setupDiaryChecklistEvents } from './gallery.js';
import { setupEditImageDragDropZones, setupEditAudioDragDropZones, setupEditVideoDragDropZones } from './uploads.js';

export function detectNoteType(text) {
  const trimmed = text.trim();
  if (!trimmed) return { type: "text", subtype: "diary", data: { textContent: "" } };

  const lines = trimmed.split("\n").map(l => l.trim()).filter(Boolean);

  // 1. Linha única com URL de YouTube
  if (lines.length === 1 && isUrl(lines[0])) {
    const url = lines[0];
    if (getYouTubeEmbedUrl(url)) {
      return { type: "video", subtype: "youtube", data: { linkUrl: url, linkLabel: getCleanSiteName(url) } };
    }
  }

  // 3. Texto livre (pode conter links inline e checkboxes [])
  return { type: "text", subtype: "diary", data: { textContent: trimmed } };
}



// ----------------------------------------------------
// GERENCIADOR DE MODAL DE CRIAÇÃO
// ----------------------------------------------------
let activeCreateFormFormat = "file";

export function openCreateModal() {
  const form = document.getElementById("createPinForm");
  if (form) form.reset();

  document.querySelectorAll(".drag-drop-preview").forEach(preview => {
    preview.style.display = "none";
    preview.innerHTML = "";
  });
  document.querySelectorAll(".drag-drop-zone input[type='file']").forEach(input => {
    delete input.dataset.dbUrl;
  });

  const fileUrl = document.getElementById("createFileUrl");
  if (fileUrl) fileUrl.value = "";

  // Resetar o estado do checkbox oculto e do botão de favorito
  const checkbox = document.getElementById("createFavorite");
  if (checkbox) checkbox.checked = false;
  
  const favBtn = document.getElementById("createFavoriteBtn");
  const favText = document.getElementById("createFavoriteText");
  if (favBtn && favText) {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }

  setCreateFormFormat("file");

  const modal = document.getElementById("pinCreateModal");
  if (modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }
  syncCustomSelects();
}

export function closeCreateModal() {
  const modal = document.getElementById("pinCreateModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }
}

export function setCreateFormFormat(format) {
  activeCreateFormFormat = format;

  document.querySelectorAll(".type-tab").forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-format") === format) {
      tab.classList.add("active");
    }
  });

  document.querySelectorAll(".dynamic-input-group").forEach(group => {
    group.style.display = "none";
  });
  const activeGroup = document.getElementById(`format-group-${format}`);
  if (activeGroup) activeGroup.style.display = "block";

  syncCustomSelects();
}



export function handleCreateSubmit(e) {
  e.preventDefault();

  const title = document.getElementById("createTitle").value.trim() || "[Sem título]";
  const description = document.getElementById("createDescription").value.trim();
  const favorite = document.getElementById("createFavorite").checked;

  const vibes = [];
  document.querySelectorAll("input[name='createVibes']:checked").forEach(cb => {
    vibes.push(cb.value);
  });

  const id = `reg-${Date.now()}`;
  const createdAt = new Date().toISOString();

  let resolvedType = "text";
  let resolvedSubtype = "diary";
  const newPin = { id, title, description, favorite, vibes, createdAt };

  if (activeCreateFormFormat === "file") {
    const fileInput = document.getElementById("fileInput");
    if (!fileInput || !fileInput.dataset.dbUrl) {
      alert("Por favor, selecione ou arraste um arquivo de mídia (imagem, vídeo ou áudio).");
      return;
    }
    const fileObj = fileInput.files && fileInput.files[0];
    const mime = fileObj ? fileObj.type : "";
    const fileName = fileObj ? fileObj.name.toLowerCase() : "";

    if (mime.startsWith("image/gif") || fileName.endsWith(".gif")) {
      resolvedType = "video";
      resolvedSubtype = "gif";
      newPin.videoUrl = fileInput.dataset.dbUrl;
    } else if (mime.startsWith("image/")) {
      resolvedType = "image";
      resolvedSubtype = "polaroid";
      newPin.imageUrl = fileInput.dataset.dbUrl;
    } else if (mime.startsWith("video/")) {
      resolvedType = "video";
      resolvedSubtype = "upload";
      newPin.videoUrl = fileInput.dataset.dbUrl;
    } else if (mime.startsWith("audio/")) {
      resolvedType = "audio";
      resolvedSubtype = "upload";
      newPin.audioUrl = fileInput.dataset.dbUrl;
    } else {
      if (fileName.endsWith(".mp3") || fileName.endsWith(".wav") || fileName.endsWith(".ogg") || fileName.endsWith(".flac")) {
        resolvedType = "audio";
        resolvedSubtype = "upload";
        newPin.audioUrl = fileInput.dataset.dbUrl;
      } else if (fileName.endsWith(".mp4") || fileName.endsWith(".webm") || fileName.endsWith(".mov")) {
        resolvedType = "video";
        resolvedSubtype = "upload";
        newPin.videoUrl = fileInput.dataset.dbUrl;
      } else {
        resolvedType = "image";
        resolvedSubtype = "polaroid";
        newPin.imageUrl = fileInput.dataset.dbUrl;
      }
    }
  } else if (activeCreateFormFormat === "note") {
    const noteText = document.getElementById("createNoteText").value;
    if (!noteText.trim()) {
      alert("Por favor, digite o conteúdo da nota (texto, link ou checklist).");
      return;
    }
    const detected = detectNoteType(noteText);
    resolvedType = detected.type;
    resolvedSubtype = detected.subtype;
    Object.assign(newPin, detected.data);


    if (resolvedSubtype === "bookmark" && newPin.linkUrl) {
      const currentPinId = id;
      fetchLinkTitle(newPin.linkUrl, (fetchedTitle) => {
        const pinToUpdate = state.pins.find(p => p.id === currentPinId);
        if (pinToUpdate) {
          pinToUpdate.linkLabel = fetchedTitle;
          saveState();
          renderGallery();
        }
      });
    }
  }

  newPin.type = resolvedType;
  newPin.subtype = resolvedSubtype;
  newPin.universe = getUniverseForPin(resolvedType);

  state.pins.unshift(newPin);
  saveState();

  closeCreateModal();
  renderGallery();
}

// ----------------------------------------------------
// GERENCIADOR DE MODAL DE DETALHES
// ----------------------------------------------------
export function openDetailModal(id) {
  const pin = state.pins.find(p => p.id === id);
  if (!pin) return;

  state.activeDetailPinId = id;

  renderDetailContent(pin);

  const modal = document.getElementById("pinDetailModal");
  if (modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }
}

export function closeDetailModal() {
  forceSavePending();
  const modal = document.getElementById("pinDetailModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }
  state.activeDetailPinId = null;
}

export function setupDetailModal() {
  // Gerenciado visualmente
}

// ----------------------------------------------------
// RENDERIZADOR INTERNO DOS DETALHES
// ----------------------------------------------------
export function renderDetailContent(pin) {
  document.getElementById("detailId").textContent = `REG_ID: #${pin.id}`;
  document.getElementById("detailTypeBadge").textContent = pin.universe;
  document.getElementById("detailUniverse").textContent = pin.universe;
  document.getElementById("detailDate").textContent = formatDate(pin.createdAt);



  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");
  if (favBtn && favText) {
    if (pin.favorite) {
      favBtn.classList.add("active");
      favText.textContent = "FAVORITADO";
    } else {
      favBtn.classList.remove("active");
      favText.textContent = "FAVORITAR";
    }
  }

  const titleInput = document.getElementById("detailTitleInput");
  if (titleInput) {
    titleInput.value = pin.title;
  }

  const descInput = document.getElementById("detailDescriptionInput");
  if (descInput) {
    descInput.value = pin.description || "";
  }

  const tagsContainer = document.getElementById("detailTags");
  if (tagsContainer) {
    tagsContainer.innerHTML = "";
    const checkboxGrid = document.createElement("div");
    checkboxGrid.className = "tags-checkbox-grid";
    checkboxGrid.style.width = "100%";
    checkboxGrid.style.border = "none";
    checkboxGrid.style.padding = "0";
    checkboxGrid.style.backgroundColor = "transparent";

    state.collections.forEach(vibe => {
      const label = document.createElement("label");
      label.className = "tag-checkbox-label";
      const checked = pin.vibes && pin.vibes.includes(vibe) ? "checked" : "";
      label.innerHTML = `
        <input type="checkbox" name="editVibes" value="${vibe}" ${checked} onchange="autoSaveDetailVibes()">
        <span>${vibe}</span>
      `;
      checkboxGrid.appendChild(label);
    });
    tagsContainer.appendChild(checkboxGrid);
  }

  const mediaContainer = document.getElementById("detailMediaContent");
  if (!mediaContainer) return;
  mediaContainer.innerHTML = "";

  renderMedia(pin, mediaContainer);

  initCustomSelects();
  syncCustomSelects();
}

export function renderMedia(pin, mediaContainer) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  switch (pin.type) {
    case "image":
      if (subtype === "polaroid") {
        mediaContainer.innerHTML = `
          <div style="width: 100%; display: flex; flex-direction: column; align-items: center; gap: 15px;">
            <img id="detailPolaroidImg" src="" alt="${pin.title}" style="max-height: 50vh; object-fit: contain;">
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">ALTERAR IMAGEM (POLAROID):</label>
              <div class="drag-drop-zone" id="editImageSingleDropZone">
                <span class="drag-drop-text">[ARRASTE UMA NOVA IMAGEM OU CLIQUE]</span>
                <input type="file" id="editImageSingleFileInput" accept="image/*" style="display: none;">
                <div class="drag-drop-preview" id="editImageSinglePreview" style="display: none;"></div>
              </div>
            </div>
          </div>
        `;
        resolveMediaSrc(pin.imageUrl || SVG_PLACEHOLDER, mediaContainer.querySelector("#detailPolaroidImg"), "src");
        setupEditImageDragDropZones(pin);
        
        const fileInput = mediaContainer.querySelector("#editImageSingleFileInput");
        if (fileInput) {
          fileInput.addEventListener('dbUrlSaved', (e) => {
            pin.imageUrl = e.detail.dbUrl;
            saveState();
            updateCardDOM(pin);
            resolveMediaSrc(pin.imageUrl, mediaContainer.querySelector("#detailPolaroidImg"), "src");
          });
        }
      }
      break;

    case "audio":
      {
        const labelText = "Áudio Local";
        mediaContainer.innerHTML = `
          <div style="text-align: center; color: var(--text-main); font-family: var(--font-mono); width: 100%; max-width: 320px; display: flex; flex-direction: column; align-items: center; gap: 15px;">
            <div class="cassette-shell" style="border: 2px solid #555; background: #121212; padding: 20px 10px; width: 100%;">
              <div class="cassette-label" style="font-size: 0.8rem; padding: 6px;">${pin.title}</div>
              <div class="cassette-wheels" style="margin-top: 15px;">
                <div class="wheel" id="detail-wheel-1"></div>
                <div class="wheel" id="detail-wheel-2"></div>
              </div>
            </div>
            <button id="detailAudioPlayBtn" class="btn-create" style="width: 100%;">TOCAR DEMO</button>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top: 5px;">
              ${labelText.toUpperCase()}
            </div>

            <div class="edit-media-group" style="width: 100%;">
                <label class="form-label">ALTERAR ARQUIVO DE ÁUDIO (MP3/WAV):</label>
                <div class="drag-drop-zone" id="editAudioDropZone">
                  <span class="drag-drop-text">[ARRASTE UM NOVO ÁUDIO OU CLIQUE]</span>
                  <input type="file" id="editAudioFileInput" accept="audio/*" style="display: none;">
                  <div class="drag-drop-preview" id="editAudioPreview" style="display: none;"></div>
                </div>
                <input type="hidden" id="editAudioUrl" value="${pin.audioUrl || ''}">
              </div>
          </div>
        `;

        const playAudioBtn = mediaContainer.querySelector("#detailAudioPlayBtn");
        const wheel1 = mediaContainer.querySelector("#detail-wheel-1");
        const wheel2 = mediaContainer.querySelector("#detail-wheel-2");

        const updateDetailCassetteUI = () => {
          if (state.playingPinId === pin.id) {
            if (playAudioBtn) playAudioBtn.textContent = "PARAR DEMO";
            if (wheel1) wheel1.style.animation = "spin 3s linear infinite";
            if (wheel2) wheel2.style.animation = "spin 3s linear infinite";
          } else {
            if (playAudioBtn) playAudioBtn.textContent = "TOCAR DEMO";
            if (wheel1) wheel1.style.animation = "none";
            if (wheel2) wheel2.style.animation = "none";
          }
        };

        updateDetailCassetteUI();

        playAudioBtn.onclick = () => {
          const gridCard = document.querySelector(`.pin[data-id="${pin.id}"] .pin-body`);
          toggleAudioPlayer(pin, gridCard || document.createElement("div"));
          updateDetailCassetteUI();
        };

        setupEditAudioDragDropZones(pin);

        const audInput = mediaContainer.querySelector("#editAudioFileInput") || mediaContainer.querySelector("#editAudioUrl");
        if (audInput) {
          audInput.addEventListener('dbUrlSaved', (e) => {
            pin.audioUrl = e.detail.dbUrl;
            saveState();
            updateCardDOM(pin);
          });
          audInput.addEventListener('change', () => {
            if (audInput.value) {
              pin.audioUrl = audInput.value;
              saveState();
              updateCardDOM(pin);
            }
          });
        }
      }
      break;

    case "text":
      mediaContainer.innerHTML = `
        <div class="detail-text-scrap-container" style="width: 100%;">
          <textarea class="detail-text-scrap typewriter-input" id="detailTextContentInput" rows="10" style="font-family: var(--font-mono); font-size: 1.05rem; outline: none; border: 1px solid var(--border-color);" placeholder="Escreva o diário aqui..." oninput="autoSaveTextContent(this.value); autoGrowTextarea(this)" spellcheck="false">${pin.textContent || ''}</textarea>
        </div>
      `;
      const textarea = mediaContainer.querySelector("#detailTextContentInput");
      if (textarea) {
        setTimeout(() => {
          autoGrowTextarea(textarea);
        }, 0);
      }
      break;


    case "video":
      if (subtype === "gif" || subtype === "upload") {
        mediaContainer.innerHTML = `
          <div style="width: 100%; display: flex; flex-direction: column; align-items: center; gap: 15px;">
            <div class="crt-frame" style="width: 100%; max-width: 400px;">
              <div class="crt-scanlines"></div>
              <div class="crt-flicker"></div>
              <div class="crt-badge">${subtype === 'gif' ? 'GIF' : 'REC'}</div>
              ${subtype === 'gif' ? `
                <img id="detailVideoGif" class="crt-video" src="" style="width:100%; max-height:40vh; object-fit:contain; display:block;">
              ` : `
                <video id="detailVideoEl" class="crt-video" loop muted autoplay playsinline style="max-height:40vh; width: 100%;"></video>
              `}
            </div>
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">ALTERAR ARQUIVO DE VÍDEO OU GIF LOCAL:</label>
              <div class="drag-drop-zone" id="editVideoDropZone">
                <span class="drag-drop-text">[ARRASTE UM NOVO VÍDEO OU GIF OU CLIQUE]</span>
                <input type="file" id="editVideoFileInput" accept="video/*,image/gif" style="display: none;">
                <div class="drag-drop-preview" id="editVideoPreview" style="display: none;"></div>
              </div>
            </div>
          </div>
        `;
        
        if (subtype === 'gif') {
          resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("#detailVideoGif"), "src");
        } else {
          resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("#detailVideoEl"), "src");
        }

        setupEditVideoDragDropZones(pin);

        const vidInput = mediaContainer.querySelector("#editVideoFileInput");
        if (vidInput) {
          vidInput.addEventListener('dbUrlSaved', (e) => {
            pin.videoUrl = e.detail.dbUrl;
            saveState();
            updateCardDOM(pin);
            if (subtype === 'gif') {
              resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("#detailVideoGif"), "src");
            } else {
              resolveMediaSrc(pin.videoUrl, mediaContainer.querySelector("#detailVideoEl"), "src");
            }
          });
        }
      } else if (subtype === "youtube") {
        mediaContainer.innerHTML = `
          <div style="width: 100%; display: flex; flex-direction: column; align-items: center; gap: 15px;">
            <div id="youtubePlayerArea" style="width: 100%; display: flex; justify-content: center;">
            </div>
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">URL DO VÍDEO DO YOUTUBE:</label>
              <input type="url" id="detailLinkUrlInput" class="form-input" value="${pin.linkUrl || ''}" oninput="autoSaveLinkUrl(this.value)" spellcheck="false">
            </div>
          </div>
        `;

        window.refreshMediaPreview = (activePin) => {
          const playerArea = mediaContainer.querySelector("#youtubePlayerArea");
          if (!playerArea) return;
          const embedUrl = getYouTubeEmbedUrl(activePin.linkUrl);
          if (embedUrl) {
            playerArea.innerHTML = `
              <div class="youtube-embed-container" style="width: 100%; max-width: 480px; padding-bottom: 270px; height: 0; position: relative;">
                <iframe src="${embedUrl}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top:0; left:0; width:100%; height:100%; border:0;"></iframe>
              </div>
            `;
          } else {
            playerArea.innerHTML = `
              <div class="detail-link-scrap" style="width: 100%;">
                <h4 class="notes-header">REFERÊNCIA DO YOUTUBE</h4>
                <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--heart-active);">[Link do YouTube inválido]</span>
              </div>
            `;
          }
        };

        window.refreshMediaPreview(pin);
      }
      break;
  }
}

export function autoGrowTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  const newHeight = Math.max(350, el.scrollHeight);
  el.style.height = newHeight + 'px';
}


// ----------------------------------------------------
// EDITOR INTERNO E SALVAMENTO AUTOMÁTICO (DEBOUNCE)
// ----------------------------------------------------
let autoSaveTimeout = null;
let pendingPinToSave = null;

export function queueAutoSave(pin) {
  pendingPinToSave = pin;

  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
  }

  autoSaveTimeout = setTimeout(() => {
    forceSavePending();
  }, 2000);
}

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

export function updateCardDOM(pin) {
  const card = document.querySelector(`.pin[data-id="${pin.id}"]`);
  if (!card) return;

  const titleEl = card.querySelector(".pin-card-title");
  if (titleEl) {
    titleEl.textContent = pin.title;
  }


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

  const quoteEl = card.querySelector(".text-quote");
  if (quoteEl) {
    quoteEl.innerHTML = renderRichText(pin.textContent);
    setupDiaryChecklistEvents(card, pin);
  }

  // Verificar se o card ficou cortado (altura > max-height) após a atualização
  setTimeout(() => {
    if (card.scrollHeight > card.clientHeight + 2) {
      card.classList.add("is-cropped");
    } else {
      card.classList.remove("is-cropped");
    }
  }, 50);
}



export function autoSaveDetailTitle(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.title = value.trim() || "[Sem título]";
  queueAutoSave(pin);
}

export function autoSaveDetailDescription(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.description = value.trim();
  queueAutoSave(pin);
}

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

export function autoSaveTextContent(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.textContent = value;
  queueAutoSave(pin);
}


export function autoSaveLinkUrl(value) {
  if (!state.activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === state.activeDetailPinId);
  if (!pin) return;
  pin.linkUrl = value.trim() || "https://google.com";
  queueAutoSave(pin);

  if (typeof window.refreshMediaPreview === 'function') {
    window.refreshMediaPreview(pin);
  }
}

// ----------------------------------------------------
// AÇÕES DO MODAL (EXCLUIR / FAVORITAR / STATUS)
// ----------------------------------------------------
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

export function toggleCreateFavorite() {
  const checkbox = document.getElementById("createFavorite");
  const favBtn = document.getElementById("createFavoriteBtn");
  const favText = document.getElementById("createFavoriteText");
  if (!checkbox || !favBtn || !favText) return;

  checkbox.checked = !checkbox.checked;
  if (checkbox.checked) {
    favBtn.classList.add("active");
    favText.textContent = "FAVORITADO";
  } else {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }
}



// Expor no escopo global para eventos inline
window.openCreateModal = openCreateModal;
window.closeCreateModal = closeCreateModal;
window.setCreateFormFormat = setCreateFormFormat;

window.handleCreateSubmit = handleCreateSubmit;

window.openDetailModal = openDetailModal;
window.closeDetailModal = closeDetailModal;
window.setupDetailModal = setupDetailModal;

window.renderDetailContent = renderDetailContent;
window.autoGrowTextarea = autoGrowTextarea;

window.autoSaveDetailTitle = autoSaveDetailTitle;
window.autoSaveDetailDescription = autoSaveDetailDescription;
window.autoSaveDetailVibes = autoSaveDetailVibes;
window.autoSaveTextContent = autoSaveTextContent;
window.autoSaveLinkUrl = autoSaveLinkUrl;
window.forceSavePending = forceSavePending;

window.deletePin = deletePin;
window.toggleDetailFavorite = toggleDetailFavorite;
window.toggleCreateFavorite = toggleCreateFavorite;

