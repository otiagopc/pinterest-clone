import { state, SVG_PLACEHOLDER } from '../storage/state.js';
import { saveState, mediaStorage } from '../storage/storage.js';
import { getDefaultSubtype, getYouTubeEmbedUrl, getStatusLabel, limitString } from '../utils/helpers.js';
import { resolveMediaSrc } from '../utils/dom.js';

// criar o card do pin individual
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
      if (subtype === "polaroid") {
        const img = new Image();
        img.alt = pin.title;
        img.loading = "lazy";
        resolveMediaSrc(pin.imageUrl || SVG_PLACEHOLDER, img, "src");
        body.appendChild(img);
      } else if (subtype === "collage") {
        body.innerHTML = `
          <div class="collage-layout">
            <img class="collage-img" src="">
            <img class="collage-img" src="">
            <img class="collage-img" src="">
          </div>
        `;
        const imgs = body.querySelectorAll(".collage-img");
        const urls = pin.collageUrls || [];
        for (let i = 0; i < 3; i++) {
          if (urls[i]) {
            resolveMediaSrc(urls[i], imgs[i], "src");
          } else {
            imgs[i].style.display = "none";
          }
        }
      }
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

// tocar/pausar reprodutor de audio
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

// parar todos os audios tocando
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

// favoritar/desfavoritar pin pelo id
export function toggleFavorite(id) {
  const pin = state.pins.find(p => p.id === id);
  if (pin) {
    pin.favorite = !pin.favorite;
    saveState();
    if (typeof window.renderGallery === "function") {
      window.renderGallery();
    }
  }
}
