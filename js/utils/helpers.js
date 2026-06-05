import { TYPE_TO_UNIVERSE } from '../storage/state.js';

// limitar tamanho da string
export function limitString(str, num) {
  if (!str) return "";
  if (str.length <= num) return str;
  return str.slice(0, num) + "...";
}

// obter subtipo padrao
export function getDefaultSubtype(type) {
  switch (type) {
    case "image": return "polaroid";
    case "audio": return "upload";
    case "text": return "diary";
    case "video": return "gif";
    default: return "";
  }
}

// obter url embed youtube
export function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  let videoId = "";
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    videoId = match[2];
  }
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : "";
}

// obter label de status
export function getStatusLabel(status) {
  switch (status) {
    case "ideia": return "[○] ideia";
    case "em progresso": return "[/] em progresso";
    case "finalizado": return "[x] finalizado";
    case "arquivado": return "[-] arquivado";
    default: return "[?] status";
  }
}

// obter universo do pin
export function getUniverseForPin(type) {
  return TYPE_TO_UNIVERSE[type] || "COLD SKETCHES";
}
