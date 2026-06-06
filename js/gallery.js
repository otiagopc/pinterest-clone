import { state, saveState, saveData, mediaStorage, SVG_PLACEHOLDER } from './storage.js';
import { getDefaultSubtype, getYouTubeEmbedUrl, getStatusLabel, limitString, resolveMediaSrc } from './utils.js';

// ----------------------------------------------------
// GERENCIADOR DE UNIVERSOS
// ----------------------------------------------------
export function renderUniverses() {
  const ul = document.getElementById("universeList");
  if (!ul) return;
  ul.innerHTML = "";

  const liAll = document.createElement("li");
  liAll.setAttribute("data-univ", "all");
  liAll.innerHTML = `<span class="bullet">[⊙]</span> TODOS OS REGISTROS`;
  if (state.filters.universe === "all") liAll.className = "active";
  liAll.onclick = () => selectUniverse("all");
  ul.appendChild(liAll);

  state.universes.forEach(uni => {
    const li = document.createElement("li");
    li.setAttribute("data-univ", uni);
    li.innerHTML = `<span class="bullet">[•]</span> ${uni}`;
    if (state.filters.universe === uni) li.className = "active";
    li.onclick = () => selectUniverse(uni);
    ul.appendChild(li);
  });
}

export function selectUniverse(uni) {
  if (state.filters.universe === uni && uni !== "all") {
    state.filters.universe = "all";
  } else {
    state.filters.universe = uni;
  }
  renderUniverses();
  renderGallery();
}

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
    if (filters.status !== "all" && pin.status !== filters.status) return false;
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
      const labelText = subtype === "voice" ? "Voz Gravada" : "Áudio Local";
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
      if (subtype === "diary") {
        body.innerHTML = `
          <div class="text-quote">${pin.textContent || ""}</div>
          <div class="ripped-edge-bottom"></div>
        `;
      } else if (subtype === "list") {
        const checklistContainer = document.createElement("div");
        checklistContainer.className = "checklist-container";
        const listItems = pin.listItems || [];
        listItems.forEach((item) => {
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
          };
          checklistContainer.appendChild(itemDiv);
        });
        const ripped = document.createElement("div");
        ripped.className = "ripped-edge-bottom";
        checklistContainer.appendChild(ripped);
        body.appendChild(checklistContainer);
      } else if (subtype === "bookmark") {
        body.innerHTML = `
          <div class="link-card-content">
            <span class="link-label-title">${pin.linkLabel || "Acessar link"}</span>
            <p class="link-description">${limitString(pin.description, 80)}</p>
            <span class="link-url-text">${pin.linkUrl}</span>
            <a href="${pin.linkUrl}" target="_blank" class="card-link-btn" onclick="event.stopPropagation()">
              ABRIR SITE EXTERNO
            </a>
          </div>
        `;
      }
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

  const status = document.createElement("span");
  status.className = "pin-status";
  status.textContent = getStatusLabel(pin.status);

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

  metaRow.append(status, tagsPrev);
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
  const hasActiveFilters = state.filters.search || state.filters.universe !== "all" || state.filters.status !== "all" || state.filters.vibe !== "all" || state.filters.favorites;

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
      if (state.filters.universe !== "all") addBadge(`Uni: ${state.filters.universe}`, () => { state.filters.universe = "all"; renderUniverses(); renderGallery(); });
      if (state.filters.status !== "all") addBadge(`Status: ${state.filters.status}`, () => { state.filters.status = "all"; document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active")); const allLi = document.querySelector("#statusList li[data-status='all']"); if (allLi) allLi.classList.add("active"); renderGallery(); });
      if (state.filters.vibe !== "all") addBadge(`Vibe: ${state.filters.vibe}`, () => { state.filters.vibe = "all"; renderVibes(); renderGallery(); });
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

  gallery.style.display = "block";
  if (emptyState) emptyState.style.display = "none";

  filteredPins.forEach(pin => {
    gallery.appendChild(createPinCard(pin));
  });
}

// Expor no global para eventos inline
window.renderUniverses = renderUniverses;
window.renderVibes = renderVibes;
window.renderFormVibes = renderFormVibes;
window.toggleNewCollectionInput = toggleNewCollectionInput;
window.renderGallery = renderGallery;
