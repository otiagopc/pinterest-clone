import { state } from '../storage/state.js';
import { saveData } from '../services/storageService.js';

// definir tema ativo globalmente
export function setTheme(theme) {
  document.body.classList.remove("theme-noir", "theme-vinho", "theme-oliva", "theme-petroleo");
  document.body.classList.add(`theme-${theme}`);
  state.activeTheme = theme;
  saveData("creative_archive_theme", theme);

  document.querySelectorAll(".theme-dot").forEach(dot => {
    dot.classList.remove("active");
  });
  document.querySelectorAll(`.dot-${theme}`).forEach(dot => {
    dot.classList.add("active");
  });
}

// expor no escopo global
window.setTheme = setTheme;
