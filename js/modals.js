import { state, SVG_PLACEHOLDER, TYPE_SUBTYPES, SUBTYPE_LABELS, saveState } from './storage.js';
import { getUniverseForPin, getDefaultSubtype, getYouTubeEmbedUrl, formatDate, limitString, resolveMediaSrc, initCustomSelects, syncCustomSelects } from './utils.js';
import { toggleAudioPlayer, stopAllAudio, toggleFavorite, renderGallery } from './gallery.js';
import { setupEditImageDragDropZones, setupEditAudioDragDropZones, setupEditVideoDragDropZones } from './uploads.js';

// ----------------------------------------------------
// GERENCIADOR DE MODAL DE CRIAÇÃO
// ----------------------------------------------------
let activeCreateFormType = "image";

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

  const urls = ["createImageUrl", "createAudioUrl", "createVideoUrl"];
  urls.forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = "";
  });

  setCreateFormType("image");

  const modal = document.getElementById("pinCreateModal");
  if (modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
  }
  syncCustomSelects();
}

export function closeCreateModal() {
  const modal = document.getElementById("pinCreateModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }
}

export function setCreateFormType(type) {
  activeCreateFormType = type;

  document.querySelectorAll(".type-tab").forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-type") === type) {
      tab.classList.add("active");
    }
  });

  document.querySelectorAll(".dynamic-input-group").forEach(group => {
    group.style.display = "none";
  });
  const activeGroup = document.getElementById(`input-group-${type}`);
  if (activeGroup) activeGroup.style.display = "block";

  const subtypeSelect = document.getElementById("createSubtype");
  if (subtypeSelect) {
    subtypeSelect.innerHTML = "";
    const subtypes = TYPE_SUBTYPES[type] || [];
    subtypes.forEach(sub => {
      const opt = document.createElement("option");
      opt.value = sub;
      opt.textContent = SUBTYPE_LABELS[sub] || sub;
      subtypeSelect.appendChild(opt);
    });
    
    handleSubtypeChange(subtypes[0]);
  }
  syncCustomSelects();
}

export function handleSubtypeChange(subtype) {
  const activeGroup = document.getElementById(`input-group-${activeCreateFormType}`);
  if (!activeGroup) return;

  activeGroup.querySelectorAll(".subtype-input-group").forEach(subGroup => {
    subGroup.style.display = "none";
  });

  let targetId = "";
  if (activeCreateFormType === "image") {
    if (subtype === "polaroid") targetId = "group-image-polaroid";
  } else if (activeCreateFormType === "audio") {
    if (subtype === "upload") targetId = "group-audio-upload";
    else if (subtype === "voice") targetId = "group-audio-voice";
  } else if (activeCreateFormType === "text") {
    if (subtype === "diary") targetId = "group-text-diary";
    else if (subtype === "list") targetId = "group-text-list";
    else if (subtype === "bookmark") targetId = "group-text-bookmark";
  } else if (activeCreateFormType === "video") {
    if (subtype === "gif" || subtype === "upload") targetId = "group-video-upload";
    else if (subtype === "youtube") targetId = "group-video-youtube";
  }

  if (targetId) {
    const targetGroup = document.getElementById(targetId);
    if (targetGroup) targetGroup.style.display = "block";
  }
  syncCustomSelects();
}

export function handleCreateSubmit(e) {
  e.preventDefault();

  const title = document.getElementById("createTitle").value.trim();
  const subtype = document.getElementById("createSubtype").value;
  const universe = getUniverseForPin(activeCreateFormType);
  const description = document.getElementById("createDescription").value.trim();
  const status = document.getElementById("createStatus").value;
  const favorite = document.getElementById("createFavorite").checked;

  const vibes = [];
  document.querySelectorAll("input[name='createVibes']:checked").forEach(cb => {
    vibes.push(cb.value);
  });

  const id = `reg-${Date.now()}`;
  const createdAt = new Date().toISOString();

  const newPin = {
    id,
    title,
    universe,
    description,
    status,
    favorite,
    vibes,
    createdAt,
    type: activeCreateFormType,
    subtype
  };

  switch (activeCreateFormType) {
    case "image":
      if (subtype === "polaroid") {
        const fileInput = document.getElementById("imageSingleFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.imageUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.imageUrl = document.getElementById("createImageUrl").value.trim() || SVG_PLACEHOLDER;
        }
      }
      break;

    case "audio":
      if (subtype === "voice") {
        newPin.audioUrl = document.getElementById("createAudioUrl").value.trim();
      } else if (subtype === "upload") {
        const fileInput = document.getElementById("audioFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.audioUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.audioUrl = document.getElementById("createAudioUrl").value.trim();
        }
      }
      break;

    case "text":
      if (subtype === "diary") {
        newPin.textContent = document.getElementById("createPoemText").value;
      } else if (subtype === "list") {
        newPin.listItems = document.getElementById("createListItems").value.split("\n")
          .map(item => item.trim())
          .filter(Boolean)
          .map(item => ({ text: item, checked: false }));
      } else if (subtype === "bookmark") {
        newPin.linkUrl = document.getElementById("createLinkUrlText").value.trim() || "https://google.com";
        newPin.linkLabel = title;
      }
      break;

    case "video":
      if (subtype === "gif" || subtype === "upload") {
        const fileInput = document.getElementById("videoFileInput");
        if (fileInput && fileInput.dataset.dbUrl) {
          newPin.videoUrl = fileInput.dataset.dbUrl;
        } else {
          newPin.videoUrl = document.getElementById("createVideoUrl").value.trim();
        }
      } else if (subtype === "youtube") {
        newPin.linkUrl = document.getElementById("createLinkUrlVideo").value.trim() || "https://google.com";
        newPin.linkLabel = title;
      }
      break;
  }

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
  }
}

export function closeDetailModal() {
  forceSavePending();
  const modal = document.getElementById("pinDetailModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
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

  document.getElementById("detailStatusSelect").value = pin.status;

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
        const labelText = subtype === "voice" ? "Voz Gravada" : "Áudio Local";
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

            ${subtype === 'voice' ? `
              <div class="edit-media-group" style="width: 100%;">
                <label class="form-label">REGRAVAR NOTA DE VOZ (MÁX 15 SEG):</label>
                <div class="voice-recorder-ui">
                  <button type="button" id="editVoiceRecBtn" class="btn-create" style="width: 100%;">[🎙️ GRAVAR NOTA DE VOZ]</button>
                  <div id="editVoiceRecStatus" style="font-family: var(--font-mono); font-size: 0.7rem; text-align: center; color: var(--text-muted); margin-top: 8px;">PRONTO PARA GRAVAR</div>
                </div>
                <input type="hidden" id="editAudioUrl" value="${pin.audioUrl || ''}">
              </div>
            ` : `
              <div class="edit-media-group" style="width: 100%;">
                <label class="form-label">ALTERAR ARQUIVO DE ÁUDIO (MP3/WAV):</label>
                <div class="drag-drop-zone" id="editAudioDropZone">
                  <span class="drag-drop-text">[ARRASTE UM NOVO ÁUDIO OU CLIQUE]</span>
                  <input type="file" id="editAudioFileInput" accept="audio/*" style="display: none;">
                  <div class="drag-drop-preview" id="editAudioPreview" style="display: none;"></div>
                </div>
                <input type="hidden" id="editAudioUrl" value="${pin.audioUrl || ''}">
              </div>
            `}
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
      if (subtype === "diary") {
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
      } else if (subtype === "list") {
        mediaContainer.innerHTML = `
          <div class="detail-text-scrap-container" style="width: 100%;">
            <div class="detail-text-scrap interactive-checklist" id="detailChecklistEditor"></div>
          </div>
        `;
        const checklistEditor = mediaContainer.querySelector("#detailChecklistEditor");
        if (checklistEditor) {
          renderInteractiveChecklist(pin, checklistEditor);
        }
      } else if (subtype === "bookmark") {
        mediaContainer.innerHTML = `
          <div class="detail-link-scrap" style="width: 100%;">
            <h4 class="notes-header">REFERÊNCIA EXTERNA</h4>
            <a id="detailLinkOpenBtn" href="${pin.linkUrl}" target="_blank" class="btn-link-action">
              ABRIR SITE EXTERNO
            </a>
            <input type="url" id="detailLinkUrlInput" class="typewriter-input" value="${pin.linkUrl || ''}" placeholder="https://exemplo.com" oninput="autoSaveLinkUrl(this.value)" style="text-align: center; font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); width: 100%; border: none; border-bottom: 1px dashed var(--border-color); outline: none; background: transparent; padding: 4px 0;" spellcheck="false">
          </div>
        `;

        window.refreshMediaPreview = (activePin) => {
          const openBtn = mediaContainer.querySelector("#detailLinkOpenBtn");
          if (openBtn) {
            openBtn.href = activePin.linkUrl;
          }
        };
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

export function renderInteractiveChecklist(pin, container) {
  if (!pin.listItems || pin.listItems.length === 0) {
    pin.listItems = [{ text: "", checked: false }];
  }

  container.innerHTML = "";

  pin.listItems.forEach((item, index) => {
    const itemRow = document.createElement("div");
    itemRow.className = "checklist-edit-item";
    itemRow.dataset.index = index;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.checked;
    checkbox.className = "checklist-item-cb";
    checkbox.onchange = (e) => {
      item.checked = e.target.checked;
      saveState();
      updateCardDOM(pin);
    };

    const input = document.createElement("input");
    input.type = "text";
    input.className = "checklist-item-input typewriter-input";
    input.value = item.text;
    input.placeholder = "";
    input.spellcheck = false;

    input.oninput = (e) => {
      item.text = e.target.value;
      queueAutoSave(pin);
    };

    input.onkeydown = (e) => {
      const cursorPosition = input.selectionStart;

      if (e.key === "Enter") {
        e.preventDefault();
        
        const currentText = input.value;
        const textBeforeCursor = currentText.substring(0, cursorPosition);
        const textAfterCursor = currentText.substring(cursorPosition);

        item.text = textBeforeCursor;
        input.value = textBeforeCursor;

        const newItem = { text: textAfterCursor, checked: false };
        pin.listItems.splice(index + 1, 0, newItem);
        
        saveState();
        updateCardDOM(pin);

        renderInteractiveChecklist(pin, container);

        const rows = container.querySelectorAll(".checklist-edit-item");
        const nextRow = rows[index + 1];
        if (nextRow) {
          const nextInput = nextRow.querySelector(".checklist-item-input");
          if (nextInput) {
            nextInput.focus();
            nextInput.setSelectionRange(0, 0);
          }
        }
      } else if (e.key === "Backspace") {
        if (cursorPosition === 0) {
          e.preventDefault();

          if (index > 0) {
            const prevItem = pin.listItems[index - 1];
            const originalPrevTextLength = prevItem.text.length;

            prevItem.text += item.text;

            pin.listItems.splice(index, 1);

            saveState();
            updateCardDOM(pin);

            renderInteractiveChecklist(pin, container);

            const rows = container.querySelectorAll(".checklist-edit-item");
            const prevRow = rows[index - 1];
            if (prevRow) {
              const prevInput = prevRow.querySelector(".checklist-item-input");
              if (prevInput) {
                prevInput.focus();
                prevInput.setSelectionRange(originalPrevTextLength, originalPrevTextLength);
              }
            }
          }
        }
      } else if (e.key === "ArrowUp") {
        if (index > 0) {
          e.preventDefault();
          const rows = container.querySelectorAll(".checklist-edit-item");
          const prevRow = rows[index - 1];
          if (prevRow) {
            const prevInput = prevRow.querySelector(".checklist-item-input");
            if (prevInput) {
              prevInput.focus();
              const newPos = Math.min(cursorPosition, prevInput.value.length);
              prevInput.setSelectionRange(newPos, newPos);
            }
          }
        }
      } else if (e.key === "ArrowDown") {
        if (index < pin.listItems.length - 1) {
          e.preventDefault();
          const rows = container.querySelectorAll(".checklist-edit-item");
          const nextRow = rows[index + 1];
          if (nextRow) {
            const nextInput = nextRow.querySelector(".checklist-item-input");
            if (nextInput) {
              nextInput.focus();
              const newPos = Math.min(cursorPosition, nextInput.value.length);
              nextInput.setSelectionRange(newPos, newPos);
            }
          }
        }
      }
    };

    itemRow.append(checkbox, input);
    container.appendChild(itemRow);
  });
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

  const descEl = card.querySelector(".link-description");
  if (descEl) {
    descEl.textContent = limitString(pin.description, 80);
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
    quoteEl.textContent = pin.textContent || "";
  }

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
  
  if (typeof window.refreshChecklistDisplay === 'function') {
    window.refreshChecklistDisplay(pin);
  }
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

// Expor no escopo global para eventos inline
window.openCreateModal = openCreateModal;
window.closeCreateModal = closeCreateModal;
window.setCreateFormType = setCreateFormType;
window.handleSubtypeChange = handleSubtypeChange;
window.handleCreateSubmit = handleCreateSubmit;

window.openDetailModal = openDetailModal;
window.closeDetailModal = closeDetailModal;
window.setupDetailModal = setupDetailModal;

window.renderDetailContent = renderDetailContent;
window.autoGrowTextarea = autoGrowTextarea;
window.renderInteractiveChecklist = renderInteractiveChecklist;

window.autoSaveDetailTitle = autoSaveDetailTitle;
window.autoSaveDetailDescription = autoSaveDetailDescription;
window.autoSaveDetailVibes = autoSaveDetailVibes;
window.autoSaveTextContent = autoSaveTextContent;
window.autoSaveListItems = autoSaveListItems;
window.autoSaveLinkUrl = autoSaveLinkUrl;
window.forceSavePending = forceSavePending;

window.deletePin = deletePin;
window.toggleDetailFavorite = toggleDetailFavorite;
window.updatePinStatus = updatePinStatus;
