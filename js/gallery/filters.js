// filtrar os pins com base nos filtros ativos
export function getFilteredPins(pins, filters) {
  return pins.filter(pin => {
    // busca textual avançada por título, descrição, vibes e conteúdo específico
    if (filters.search) {
      const query = filters.search.toLowerCase();
      
      const matchTitle = pin.title && pin.title.toLowerCase().includes(query);
      const matchDesc = pin.description && pin.description.toLowerCase().includes(query);
      const matchVibes = pin.vibes && pin.vibes.some(vibe => vibe.toLowerCase().includes(query));
      
      let matchContent = false;
      if (pin.type === "text") {
        if (pin.subtype === "diary" && pin.textContent) {
          matchContent = pin.textContent.toLowerCase().includes(query);
        } else if (pin.subtype === "list" && pin.listItems) {
          matchContent = pin.listItems.some(item => item.text && item.text.toLowerCase().includes(query));
        } else if (pin.subtype === "bookmark") {
          const matchLinkLabel = pin.linkLabel && pin.linkLabel.toLowerCase().includes(query);
          const matchLinkUrl = pin.linkUrl && pin.linkUrl.toLowerCase().includes(query);
          matchContent = matchLinkLabel || matchLinkUrl;
        }
      } else if (pin.type === "video") {
        if (pin.subtype === "youtube") {
          const matchLinkLabel = pin.linkLabel && pin.linkLabel.toLowerCase().includes(query);
          const matchLinkUrl = pin.linkUrl && pin.linkUrl.toLowerCase().includes(query);
          matchContent = matchLinkLabel || matchLinkUrl;
        }
      }

      if (!matchTitle && !matchDesc && !matchVibes && !matchContent) return false;
    }
    
    // filtro por universo
    if (filters.universe !== "all" && pin.universe !== filters.universe) return false;
    
    // filtro por status
    if (filters.status !== "all" && pin.status !== filters.status) return false;
    
    // filtro por vibe/colecao
    if (filters.vibe !== "all" && (!pin.vibes || !pin.vibes.includes(filters.vibe))) return false;
    
    // filtro por favorito
    if (filters.favorites && !pin.favorite) return false;

    return true;
  });
}
