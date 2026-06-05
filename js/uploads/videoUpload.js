import { setupDragDropZone } from '../utils/dom.js';
import { getDefaultSubtype } from '../utils/helpers.js';

// configurar drag e drop de video
export function setupVideoDragDropZones() {
  setupDragDropZone("videoDropZone", "videoFileInput", "videoPreview");
}

// configurar visualizacao de edicao de video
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
