import { state, saveState, saveData, mediaStorage, SVG_PLACEHOLDER } from './storage.js';
import { getDefaultSubtype, getYouTubeEmbedUrl, getDomainName, getCleanSiteName, limitString, resolveMediaSrc, renderRichText } from './utils.js';



// ----------------------------------------------------
// GERENCIADOR DE VIBES / COLEÇÕES
// ----------------------------------------------------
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

export function selectVibe(vibe) {
  if (state.filters.vibe === vibe && vibe !== "all") {
    state.filters.vibe = "all";
  } else {
    state.filters.vibe = vibe;
  }
  renderVibes();
  renderGallery();
}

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

// ----------------------------------------------------
// SISTEMA DE FILTRO DE REGISTROS (PINS)
// ----------------------------------------------------
export function getFilteredPins(pins, filters) {
  return pins.filter(pin => {
    if (filters.search) {
      const query = filters.search.toLowerCase();
      
      const matchTitle = pin.title && pin.title.toLowerCase().includes(query);
      const matchDesc = pin.description && pin.description.toLowerCase().includes(query);
      const matchVibes = pin.vibes && pin.vibes.some(vibe => vibe.toLowerCase().includes(query));
      
      let matchContent = false;
      if (pin.type === "text") {
        if (pin.subtype === "diary" && pin.textContent) {
          matchContent = pin.textContent.toLowerCase().includes(query);
        } else if (pin.subtype === "list" && pin.listItems) {
          matchContent = pin.listItems.some(item => item.text && item.text.toLowerCase().includes(query));
        } else if (pin.subtype === "bookmark") {
          const matchLinkLabel = pin.linkLabel && pin.linkLabel.toLowerCase().includes(query);
          const matchLinkUrl = pin.linkUrl && pin.linkUrl.toLowerCase().includes(query);
          matchContent = matchLinkLabel || matchLinkUrl;
        }
      } else if (pin.type === "video") {
        if (pin.subtype === "youtube") {
          const matchLinkLabel = pin.linkLabel && pin.linkLabel.toLowerCase().includes(query);
          const matchLinkUrl = pin.linkUrl && pin.linkUrl.toLowerCase().includes(query);
          matchContent = matchLinkLabel || matchLinkUrl;
        }
      }

      if (!matchTitle && !matchDesc && !matchVibes && !matchContent) return false;
    }
    
    if (filters.universe !== "all" && pin.universe !== filters.universe) return false;

    if (filters.vibe !== "all" && (!pin.vibes || !pin.vibes.includes(filters.vibe))) return false;
    if (filters.favorites && !pin.favorite) return false;

    return true;
  });
}

// ----------------------------------------------------
// RENDERIZADOR DE CARDS INDIVIDUAIS
// ----------------------------------------------------
export function createPinCard(pin) {
  const wrapper = document.createElement("div");
  wrapper.className = "pin-wrapper";

  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  const card = document.createElement("div");
  card.className = `pin pin-${pin.type} pin-${subtype} ${pin.favorite ? 'is-favorite' : ''}`;
  card.setAttribute("data-id", pin.id);
  
  card.onclick = () => {
    if (typeof window.openDetailModal === "function") {
      window.openDetailModal(pin.id);
    }
  };

  const header = document.createElement("div");
  header.className = "pin-header";

  const typeLabel = document.createElement("span");
  typeLabel.className = "pin-type";
  typeLabel.textContent = pin.universe;

  const favBtn = document.createElement("button");
  favBtn.className = "pin-fav-btn";
  favBtn.innerHTML = pin.favorite ? "♥" : "♡";
  favBtn.title = pin.favorite ? "Remover dos favoritos" : "Favoritar ideia";
  favBtn.onclick = (e) => {
    e.stopPropagation();
    toggleFavorite(pin.id);
  };

  header.append(typeLabel, favBtn);

  const body = document.createElement("div");
  body.className = "pin-body";

  switch (pin.type) {
    case "image":
      const img = new Image();
      img.alt = pin.title;
      img.loading = "lazy";
      resolveMediaSrc(pin.imageUrl || SVG_PLACEHOLDER, img, "src");
      body.appendChild(img);
      break;

    case "audio":
      const labelText = "Áudio Local";
      body.innerHTML = `
        <div class="cassette-shell">
          <div class="cassette-label">${pin.title}</div>
          <div class="cassette-wheels">
            <div class="wheel"></div>
            <div class="wheel"></div>
          </div>
        </div>
        <div class="audio-controls-row">
          <button class="audio-play-btn" title="Reproduzir" data-action="play">▶</button>
          <div class="audio-waveform-container">
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
          </div>
          <span class="audio-time">${labelText.toUpperCase()}</span>
        </div>
      `;

      const playBtn = body.querySelector(".audio-play-btn");
      playBtn.onclick = (e) => {
        e.stopPropagation();
        toggleAudioPlayer(pin, body);
      };

      if (state.playingPinId === pin.id) {
        body.classList.add("playing");
        playBtn.textContent = "■";
      }
      break;

    case "text":
      body.innerHTML = `
        <div class="text-quote">${renderRichText(pin.textContent)}</div>
      `;
      setupDiaryChecklistEvents(body, pin);
      break;





    case "video":
      if (subtype === "gif") {
        body.innerHTML = `
          <div class="crt-frame">
            <div class="crt-scanlines"></div>
            <div class="crt-flicker"></div>
            <div class="crt-badge">GIF</div>
            <img class="crt-video" src="" style="width:100%; height:auto; display:block;">
          </div>
        `;
        resolveMediaSrc(pin.videoUrl, body.querySelector("img"), "src");
      } else if (subtype === "upload") {
        body.innerHTML = `
          <div class="crt-frame">
            <div class="crt-scanlines"></div>
            <div class="crt-flicker"></div>
            <div class="crt-badge">REC</div>
            <video class="crt-video" loop muted autoplay playsinline></video>
          </div>
        `;
        resolveMediaSrc(pin.videoUrl, body.querySelector("video"), "src");
      } else if (subtype === "youtube") {
        const embedUrl = getYouTubeEmbedUrl(pin.linkUrl);
        if (embedUrl) {
          body.innerHTML = `
            <div class="youtube-embed-container">
              <iframe src="${embedUrl}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
            </div>
          `;
        } else {
          body.innerHTML = `
            <div class="link-card-content">
              <span class="link-label-title">${pin.linkLabel || "Vídeo Youtube"}</span>
              <p class="link-description">[Link do YouTube inválido]</p>
              <span class="link-url-text">${pin.linkUrl}</span>
            </div>
          `;
        }
      }
      break;
  }

  const footer = document.createElement("div");
  footer.className = "pin-footer";

  const titleRow = document.createElement("div");
  titleRow.className = "pin-title-row";

  const title = document.createElement("span");
  title.className = "pin-card-title";
  title.textContent = pin.title;

  titleRow.append(title);

  const metaRow = document.createElement("div");
  metaRow.className = "pin-meta-row";

  const tagsPrev = document.createElement("div");
  tagsPrev.className = "pin-tags-preview";
  if (pin.vibes) {
    pin.vibes.forEach(tag => {
      const span = document.createElement("span");
      span.className = "pin-tag-inline";
      span.textContent = `#${tag}`;
      tagsPrev.appendChild(span);
    });
  }

  metaRow.append(tagsPrev);
  footer.append(titleRow, metaRow);

  card.append(header, body, footer);
  wrapper.appendChild(card);
  return wrapper;
}

// ----------------------------------------------------
// TOCA-FITAS (PLAY CONTROLLER)
// ----------------------------------------------------
export function toggleAudioPlayer(pin, containerElement) {
  const isPlaying = containerElement.classList.contains("playing");

  stopAllAudio();

  if (!isPlaying) {
    state.playingPinId = pin.id;
    containerElement.classList.add("playing");
    const playBtn = containerElement.querySelector(".audio-play-btn");
    if (playBtn) playBtn.textContent = "■";

    if (pin.audioUrl) {
      if (state.externalAudio) {
        state.externalAudio.pause();
        state.externalAudio = null;
      }
      if (pin.audioUrl.startsWith("db://")) {
        const dbKey = pin.audioUrl.replace("db://", "");
        mediaStorage.getMedia(dbKey).then(blob => {
          if (blob) {
            const objectURL = URL.createObjectURL(blob);
            state.externalAudio = new Audio(objectURL);
            state.externalAudio.loop = true;
            state.externalAudio.play().catch(err => {
              console.error("Audio playback blocked or failed:", err);
              stopAllAudio();
            });
          }
        }).catch(err => {
          console.error("Failed to load local audio blob:", err);
          stopAllAudio();
        });
      } else {
        state.externalAudio = new Audio(pin.audioUrl);
        state.externalAudio.loop = true;
        state.externalAudio.play().catch(err => {
          console.error("Audio playback blocked or failed:", err);
          stopAllAudio();
        });
      }
    }
  }
}

export function stopAllAudio() {
  state.playingPinId = null;
  if (state.externalAudio) {
    state.externalAudio.pause();
    state.externalAudio = null;
  }

  document.querySelectorAll(".pin-audio .pin-body").forEach(el => {
    el.classList.remove("playing");
    const btn = el.querySelector(".audio-play-btn");
    if (btn) btn.textContent = "▶";
  });
}

// ----------------------------------------------------
// FAVORITOS
// ----------------------------------------------------
export function toggleFavorite(id) {
  const pin = state.pins.find(p => p.id === id);
  if (pin) {
    pin.favorite = !pin.favorite;
    saveState();
    renderGallery();
  }
}

// ----------------------------------------------------
// RENDERIZADOR DA GALERIA MASONRY
// ----------------------------------------------------
export function renderGallery() {
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("emptyState");
  const filterIndicator = document.getElementById("filterIndicator");
  const activeFiltersTags = document.getElementById("activeFiltersTags");
  const clearFiltersBtn = document.getElementById("clearAllFilters");

  if (!gallery) return;
  gallery.innerHTML = "";

  const filteredPins = getFilteredPins(state.pins, state.filters);
  const hasActiveFilters = state.filters.search || state.filters.universe !== "all" || state.filters.vibe !== "all" || state.filters.favorites;

  if (hasActiveFilters) {
    if (filterIndicator) filterIndicator.style.display = "flex";
    if (clearFiltersBtn) clearFiltersBtn.style.display = "block";
    if (activeFiltersTags) {
      activeFiltersTags.innerHTML = "";

      const addBadge = (label, resetFn) => {
        const badge = document.createElement("span");
        badge.className = "filter-tag-badge";
        badge.innerHTML = `${label} <button>&times;</button>`;
        badge.querySelector("button").onclick = resetFn;
        activeFiltersTags.appendChild(badge);
      };

      if (state.filters.search) addBadge(`Busca: "${state.filters.search}"`, () => { document.getElementById("searchBar").value = ""; state.filters.search = ""; renderGallery(); });


      if (state.filters.vibe !== "all") addBadge(`Coleção: ${state.filters.vibe}`, () => { state.filters.vibe = "all"; renderVibes(); renderGallery(); });
      if (state.filters.favorites) addBadge(`Favoritos`, () => { state.filters.favorites = false; const favToggle = document.getElementById("favoritesToggle"); if (favToggle) favToggle.classList.remove("active"); renderGallery(); });
    }
  } else {
    if (filterIndicator) filterIndicator.style.display = "none";
    if (clearFiltersBtn) clearFiltersBtn.style.display = "none";
  }

  if (filteredPins.length === 0) {
    gallery.style.display = "none";
    if (emptyState) emptyState.style.display = "flex";
    return;
  }

  gallery.style.display = "flex";
  if (emptyState) emptyState.style.display = "none";

  // Calcular dinamicamente o número de colunas
  const padding = window.innerWidth >= 600 ? 48 : 32;
  const galleryWidth = gallery.clientWidth || (window.innerWidth - padding);
  const targetWidth = 260;
  const gap = 20;
  const numCols = Math.min(6, Math.max(1, Math.floor((galleryWidth + gap) / (targetWidth + gap))));


  // Criar os contêineres de colunas
  const colElements = [];
  for (let i = 0; i < numCols; i++) {
    const col = document.createElement("div");
    col.className = "gallery-column";
    gallery.appendChild(col);
    colElements.push(col);
  }

  // Distribuir os pins de forma horizontal-primeiro
  filteredPins.forEach((pin, index) => {
    const colIndex = index % numCols;
    colElements[colIndex].appendChild(createPinCard(pin));
  });

  // Verificar se algum card foi cortado (altura > max-height)
  setTimeout(() => {
    gallery.querySelectorAll(".pin").forEach(card => {
      if (card.scrollHeight > card.clientHeight + 2) {
        card.classList.add("is-cropped");
      } else {
        card.classList.remove("is-cropped");
      }
    });
  }, 50);
}


// Redimensionar galeria ao mudar o tamanho da janela
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    renderGallery();
  }, 100);
});


// Expor no global para eventos inline

window.renderVibes = renderVibes;
window.renderFormVibes = renderFormVibes;
window.toggleNewCollectionInput = toggleNewCollectionInput;
window.renderGallery = renderGallery;

export function setupDiaryChecklistEvents(container, pin) {
  const items = container.querySelectorAll(".checklist-item");
  items.forEach(itemDiv => {
    const lineIndex = parseInt(itemDiv.dataset.lineIndex, 10);
    const checkbox = itemDiv.querySelector("input[type='checkbox']");
    if (!checkbox) return;

    itemDiv.onclick = (e) => {
      e.stopPropagation();

      const lines = pin.textContent.split("\n");
      const line = lines[lineIndex];
      if (line === undefined) return;

      let isChecked = false;
      let newLine = line;

      const match = line.match(/^(\s*)(\[[ xX]?\])(.*)$/);
      if (match) {
        const spacing = match[1];
        const brackets = match[2];
        const content = match[3];
        const newBrackets = (brackets === "[]") ? "[x]" : "[]";
        newLine = `${spacing}${newBrackets}${content}`;
        isChecked = (brackets === "[]");
      }

      lines[lineIndex] = newLine;
      pin.textContent = lines.join("\n");
      saveState();

      checkbox.checked = isChecked;
      itemDiv.classList.toggle("checked", isChecked);

      const detailTextarea = document.getElementById("detailTextContentInput");
      if (detailTextarea && state.activeDetailPinId === pin.id) {
        detailTextarea.value = pin.textContent;
      }
    };
  });
}
