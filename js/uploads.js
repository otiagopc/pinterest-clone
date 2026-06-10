import { setupDragDropZone, getDefaultSubtype } from './utils.js';
import { mediaStorage } from './storage.js';

// ----------------------------------------------------
// ZONA UNIFICADA DE UPLOAD (CRIAÇÃO)
// ----------------------------------------------------
export function setupFileDragDropZone() {
  setupDragDropZone("fileDropZone", "fileInput", "filePreview");
}

// ----------------------------------------------------
// ZONAS DE EDIÇÃO (MODAL DE DETALHES)
// ----------------------------------------------------
export function setupEditImageDragDropZones(pin) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (subtype === "polaroid") {
    setupDragDropZone("editImageSingleDropZone", "editImageSingleFileInput", "editImageSinglePreview");
    if (pin.imageUrl) {
      const preview = document.getElementById("editImageSinglePreview");
      if (preview) {
        preview.style.display = "block";
        if (pin.imageUrl.startsWith("db://")) {
          const dbKey = pin.imageUrl.replace("db://", "");
          mediaStorage.getMedia(dbKey).then(blob => {
            if (blob) preview.innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="Preview">`;
          });
        } else {
          preview.innerHTML = `<img src="${pin.imageUrl}" alt="Preview">`;
        }
      }
    }
  }
}

export function setupEditAudioDragDropZones(pin) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (subtype === "upload") {
    setupDragDropZone("editAudioDropZone", "editAudioFileInput", "editAudioPreview");
    if (pin.audioUrl) {
      const preview = document.getElementById("editAudioPreview");
      if (preview) {
        preview.style.display = "block";
        if (pin.audioUrl.startsWith("db://")) {
          preview.innerHTML = `<span style="color:var(--accent-color);">[ÁUDIO SALVO]</span>`;
        } else {
          preview.innerHTML = `<span style="color:var(--accent-color);">[LINK DE ÁUDIO SALVO]</span>`;
        }
      }
    }
  }
}

export function setupEditVideoDragDropZones(pin) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (subtype === "gif" || subtype === "upload") {
    setupDragDropZone("editVideoDropZone", "editVideoFileInput", "editVideoPreview");
    if (pin.videoUrl) {
      const preview = document.getElementById("editVideoPreview");
      if (preview) {
        preview.style.display = "block";
        if (pin.videoUrl.startsWith("db://")) {
          preview.innerHTML = `<span style="color:var(--accent-color);">[MÍDIA SALVA]</span>`;
        } else {
          preview.innerHTML = `<span style="color:var(--accent-color);">[LINK DE MÍDIA SALVO]</span>`;
        }
      }
    }
  }
}
