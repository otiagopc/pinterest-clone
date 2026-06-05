// servico de persistencia local simples (localstorage) com cache e debounce
const pendingSaves = {};
const pendingData = {};

export function saveData(key, data) {
  // Mantém a cópia mais recente em cache para evitar dessincronização antes de gravar em disco
  pendingData[key] = data;

  if (pendingSaves[key]) {
    clearTimeout(pendingSaves[key]);
  }

  pendingSaves[key] = setTimeout(() => {
    try {
      const dataToSave = pendingData[key];
      if (dataToSave !== undefined) {
        localStorage.setItem(key, JSON.stringify(dataToSave));
      }
      delete pendingSaves[key];
      delete pendingData[key];
    } catch (e) {
      console.error("erro ao salvar dados no storage:", e);
    }
  }, 500); // 500ms debounce para acumular múltiplos keystrokes

  return true;
}

export function loadData(key) {
  // Retorna do cache em memória se houver uma gravação pendente
  if (pendingData[key] !== undefined) {
    return pendingData[key];
  }

  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item);
    } catch {
      return item;
    }
  } catch (e) {
    console.error("erro ao carregar dados do storage:", e);
    return null;
  }
}


