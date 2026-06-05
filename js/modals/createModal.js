import { state, SVG_PLACEHOLDER, COLLAGE_PLACEHOLDERS, TYPE_SUBTYPES, SUBTYPE_LABELS } from '../storage/state.js';
import { saveState } from '../storage/storage.js';
import { getUniverseForPin } from '../utils/helpers.js';
import { syncCustomSelects } from '../utils/dom.js';
import { renderGallery } from '../gallery/renderGallery.js';

let activeCreateFormType = "image";

// abrir modal de criacao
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

// fechar modal de criacao
export function closeCreateModal() {
  const modal = document.getElementById("pinCreateModal");
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }
}

// definir o tipo de midia selecionado no formulario de criacao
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

// lidar com mudanca de subtipo no formulario de criacao
export function handleSubtypeChange(subtype) {
  const activeGroup = document.getElementById(`input-group-${activeCreateFormType}`);
  if (!activeGroup) return;

  activeGroup.querySelectorAll(".subtype-input-group").forEach(subGroup => {
    subGroup.style.display = "none";
  });

  let targetId = "";
  if (activeCreateFormType === "image") {
    if (subtype === "polaroid") targetId = "group-image-polaroid";
    else if (subtype === "collage") targetId = "group-image-collage";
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

// lidar com envio do formulario para registrar nova ideia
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
      } else if (subtype === "collage") {
        newPin.collageUrls = [];
        for (let i = 1; i <= 3; i++) {
          const fileInput = document.getElementById(`collageFileInput${i}`);
          if (fileInput && fileInput.dataset.dbUrl) {
            newPin.collageUrls.push(fileInput.dataset.dbUrl);
          } else {
            newPin.collageUrls.push(COLLAGE_PLACEHOLDERS[i - 1]);
          }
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

// expor no global
window.openCreateModal = openCreateModal;
window.closeCreateModal = closeCreateModal;
window.setCreateFormType = setCreateFormType;
window.handleSubtypeChange = handleSubtypeChange;
window.handleCreateSubmit = handleCreateSubmit;
