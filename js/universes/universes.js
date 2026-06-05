import { state } from '../storage/state.js';
import { renderGallery } from '../gallery/renderGallery.js';

// renderizar lista de universos na sidebar
export function renderUniverses() {
  const ul = document.getElementById("universeList");
  if (!ul) return;
  ul.innerHTML = "";

  const liAll = document.createElement("li");
  liAll.setAttribute("data-univ", "all");
  liAll.innerHTML = `<span class="bullet">[⊙]</span> TODOS OS REGISTROS`;
  if (state.filters.universe === "all") liAll.className = "active";
  liAll.onclick = () => selectUniverse("all");
  ul.appendChild(liAll);

  state.universes.forEach(uni => {
    const li = document.createElement("li");
    li.setAttribute("data-univ", uni);
    li.innerHTML = `<span class="bullet">[•]</span> ${uni}`;
    if (state.filters.universe === uni) li.className = "active";
    li.onclick = () => selectUniverse(uni);
    ul.appendChild(li);
  });
}

// selecionar universo e filtrar a galeria
export function selectUniverse(uni) {
  if (state.filters.universe === uni && uni !== "all") {
    state.filters.universe = "all";
  } else {
    state.filters.universe = uni;
  }
  renderUniverses();
  renderGallery();
}

window.renderUniverses = renderUniverses;
