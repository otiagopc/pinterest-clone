import { state } from '../storage/state.js';
import { saveState } from '../storage/storage.js';
import { renderUniverses } from '../universes/universes.js';
import { renderVibes } from '../collections/collections.js';
import { renderGallery } from '../gallery/renderGallery.js';
import { setTheme } from '../themes/themes.js';

// servico para exportar backups do arquivo
export function exportBackup() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const formattedDate = `${yyyy}-${mm}-${dd}`;

  const backup = {
    pins: state.pins,
    universes: state.universes,
    collections: state.collections,
    settings: {
      theme: state.activeTheme
    },
    exportDate: Date.now()
  };

  const jsonString = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", url);
  downloadAnchor.setAttribute("download", `ink-static-backup-${formattedDate}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
}

// restaurar estado apos validacao e limpeza
export function importBackup(jsonData) {
  try {
    const importedState = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    if (importedState && Array.isArray(importedState.pins)) {
      // limpa os dados anteriores
      localStorage.clear();

      state.pins = importedState.pins;
      state.collections = importedState.collections || [];
      state.universes = importedState.universes || [];

      // salva o novo estado importado
      saveState();

      // restaura configuracao do tema
      const theme = (importedState.settings && importedState.settings.theme) || "noir";
      setTheme(theme);

      // atualiza a interface
      renderUniverses();
      renderVibes();
      renderGallery();
      return true;
    }
    return false;
  } catch (e) {
    console.error("erro ao importar backup:", e);
    return false;
  }
}

// acionar exportacao do backup
export function handleExportBackup() {
  exportBackup();
}

// acionar importacao de backup abrindo seletor de arquivos
export function triggerImportBackup() {
  const input = document.getElementById("importBackupInput");
  if (input) input.click();
}

// processar arquivo de backup importado pelo usuario
export function handleImportBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const contents = e.target.result;
      const importedState = JSON.parse(contents);

      // validacao do backup
      if (!importedState || !importedState.pins) {
        alert("Erro: Arquivo inválido. O backup deve conter uma lista de pins.");
        event.target.value = "";
        return;
      }

      // confirma substituição
      if (confirm("Deseja substituir os dados atuais?")) {
        const success = importBackup(importedState);
        if (success) {
          alert("Backup importado com sucesso!");
        } else {
          alert("Erro ao importar o arquivo de backup. Verifique o formato.");
        }
      }
    } catch (err) {
      console.error("erro ao importar arquivo:", err);
      alert("Erro ao importar o arquivo de backup. Verifique o formato.");
    }
    event.target.value = "";
  };
  reader.readAsText(file);
}

// expor no global para botoes do html
window.handleExportBackup = handleExportBackup;
window.triggerImportBackup = triggerImportBackup;
window.handleImportBackup = handleImportBackup;
