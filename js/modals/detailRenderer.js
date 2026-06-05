import { state } from '../storage/state.js';
import { SVG_PLACEHOLDER } from '../storage/state.js';
import { getDefaultSubtype, getYouTubeEmbedUrl } from '../utils/helpers.js';
import { resolveMediaSrc, initCustomSelects, syncCustomSelects } from '../utils/dom.js';
import { toggleAudioPlayer } from '../gallery/renderPin.js';
import { setupEditImageDragDropZones } from '../uploads/imageUpload.js';
import { setupEditAudioDragDropZones } from '../uploads/audioUpload.js';
import { setupEditVideoDragDropZones } from '../uploads/videoUpload.js';
import { formatDate } from '../utils/dates.js';
import { saveState } from '../storage/storage.js';
import { updateCardDOM, queueAutoSave } from './detailEditor.js';
import './detailActions.js';

// renderizar o conteudo visual de detalhe/edicao do pin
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

  // Preencher campos de texto do painel de informacoes
  const titleInput = document.getElementById("detailTitleInput");
  if (titleInput) {
    titleInput.value = pin.title;
  }

  const descInput = document.getElementById("detailDescriptionInput");
  if (descInput) {
    descInput.value = pin.description || "";
  }

  // Renderizar caixas de tag checkbox interativas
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

// renderizar midia baseada no tipo e subtipo em painel unificado (exibicao + input)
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
      } else if (subtype === "collage") {
        mediaContainer.innerHTML = `
          <div style="width: 100%; display: flex; flex-direction: column; align-items: center; gap: 15px;">
            <div class="collage-layout" style="height: 250px; width: 100%;">
              <img class="collage-img" id="collage-img-1" src="">
              <img class="collage-img" id="collage-img-2" src="">
              <img class="collage-img" id="collage-img-3" src="">
            </div>
            <div class="edit-media-group" style="width: 100%;">
              <label class="form-label">ALTERAR IMAGENS DA COLAGEM (MÁXIMO 3):</label>
              <div class="collage-uploads-row">
                <div class="drag-drop-zone small-zone" id="editCollageDropZone1">
                  <span class="drag-drop-text">[IMG 1]</span>
                  <input type="file" id="editCollageFileInput1" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview1" style="display: none;"></div>
                </div>
                <div class="drag-drop-zone small-zone" id="editCollageDropZone2">
                  <span class="drag-drop-text">[IMG 2]</span>
                  <input type="file" id="editCollageFileInput2" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview2" style="display: none;"></div>
                </div>
                <div class="drag-drop-zone small-zone" id="editCollageDropZone3">
                  <span class="drag-drop-text">[IMG 3]</span>
                  <input type="file" id="editCollageFileInput3" accept="image/*" style="display: none;">
                  <div class="drag-drop-preview" id="editCollagePreview3" style="display: none;"></div>
                </div>
              </div>
            </div>
          </div>
        `;
        const imgs = mediaContainer.querySelectorAll(".collage-img");
        const urls = pin.collageUrls || [];
        for (let i = 0; i < 3; i++) {
          if (urls[i]) resolveMediaSrc(urls[i], imgs[i], "src");
          else imgs[i].style.display = "none";
        }
        setupEditImageDragDropZones(pin);

        for (let i = 1; i <= 3; i++) {
          const colInput = mediaContainer.querySelector(`#editCollageFileInput${i}`);
          if (colInput) {
            colInput.addEventListener('dbUrlSaved', (e) => {
              if (!pin.collageUrls) pin.collageUrls = [];
              pin.collageUrls[i - 1] = e.detail.dbUrl;
              saveState();
              updateCardDOM(pin);
              const targetImg = mediaContainer.querySelector(`#collage-img-${i}`);
              if (targetImg) {
                targetImg.style.display = "block";
                resolveMediaSrc(e.detail.dbUrl, targetImg, "src");
              }
            });
          }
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
            if (typeof window.autoGrowTextarea === "function") {
              window.autoGrowTextarea(textarea);
            }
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
          window.renderInteractiveChecklist(pin, checklistEditor);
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
              <!-- Iframe preenchido via js -->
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

    // Conectar eventos
    input.oninput = (e) => {
      item.text = e.target.value;
      queueAutoSave(pin);
    };

    input.onkeydown = (e) => {
      const cursorPosition = input.selectionStart;

      if (e.key === "Enter") {
        e.preventDefault();
        
        // Dividir texto no cursor
        const currentText = input.value;
        const textBeforeCursor = currentText.substring(0, cursorPosition);
        const textAfterCursor = currentText.substring(cursorPosition);

        // Atualizar o item atual
        item.text = textBeforeCursor;
        input.value = textBeforeCursor;

        // Criar novo item
        const newItem = { text: textAfterCursor, checked: false };
        pin.listItems.splice(index + 1, 0, newItem);
        
        saveState();
        updateCardDOM(pin);

        // Re-renderizar e focar
        window.renderInteractiveChecklist(pin, container);

        // Focar no novo input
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

            // Concatenar texto do item atual ao anterior
            prevItem.text += item.text;

            // Remover item atual
            pin.listItems.splice(index, 1);

            saveState();
            updateCardDOM(pin);

            // Re-renderizar e focar anterior
            window.renderInteractiveChecklist(pin, container);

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

// expor no global
window.renderDetailContent = renderDetailContent;
window.autoGrowTextarea = autoGrowTextarea;
window.renderInteractiveChecklist = renderInteractiveChecklist;
