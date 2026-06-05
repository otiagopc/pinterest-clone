// formatar data para pt-br
export function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString('pt-BR');
}
