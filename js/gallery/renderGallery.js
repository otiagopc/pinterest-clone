import { state } from '../storage/state.js';
import { getFilteredPins } from './filters.js';
import { createPinCard } from './renderPin.js';

// renderizar galeria completa baseada nos filtros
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
      if (state.filters.universe !== "all") addBadge(`Uni: ${state.filters.universe}`, () => { state.filters.universe = "all"; if (typeof window.renderUniverses === "function") window.renderUniverses(); renderGallery(); });
      if (state.filters.status !== "all") addBadge(`Status: ${state.filters.status}`, () => { state.filters.status = "all"; document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active")); const allLi = document.querySelector("#statusList li[data-status='all']"); if (allLi) allLi.classList.add("active"); renderGallery(); });
      if (state.filters.vibe !== "all") addBadge(`Vibe: ${state.filters.vibe}`, () => { state.filters.vibe = "all"; if (typeof window.renderVibes === "function") window.renderVibes(); renderGallery(); });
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

// expor no global
window.renderGallery = renderGallery;
