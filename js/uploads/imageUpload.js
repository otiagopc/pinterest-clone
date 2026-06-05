import { setupDragDropZone } from '../utils/dom.js';
import { mediaStorage } from '../storage/storage.js';
import { getDefaultSubtype } from '../utils/helpers.js';

// configurar zonas de drag e drop de imagem
export function setupImageDragDropZones() {
  setupDragDropZone("imageSingleDropZone", "imageSingleFileInput", "imageSinglePreview");
  setupDragDropZone("collageDropZone1", "collageFileInput1", "collagePreview1");
  setupDragDropZone("collageDropZone2", "collageFileInput2", "collagePreview2");
  setupDragDropZone("collageDropZone3", "collageFileInput3", "collagePreview3");
}

// configurar visualizacao de edicao de imagem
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
  } else if (subtype === "collage") {
    const urls = pin.collageUrls || [];
    for (let i = 1; i <= 3; i++) {
      setupDragDropZone(`editCollageDropZone${i}`, `editCollageFileInput${i}`, `editCollagePreview${i}`);
      if (urls[i - 1]) {
        const preview = document.getElementById(`editCollagePreview${i}`);
        if (preview) {
          preview.style.display = "block";
          const url = urls[i - 1];
          if (url.startsWith("db://")) {
            const dbKey = url.replace("db://", "");
            mediaStorage.getMedia(dbKey).then(blob => {
              if (blob) preview.innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="Preview">`;
            });
          } else {
            preview.innerHTML = `<img src="${url}" alt="Preview">`;
          }
        }
      }
    }
  }
}
