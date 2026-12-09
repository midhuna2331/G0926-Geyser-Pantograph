/**
 * Reusable fantasy-metallic UI button helpers.
 */
export function createGoldButton({ label, icon = '', id = '', className = '' }) {
  const btn = document.createElement('button');
  if (id) btn.id = id;
  btn.className = `btn-gold ${className}`.trim();
  btn.innerHTML = `${icon ? `<span class="btn-icon">${icon}</span>` : ''}<span>${label}</span>`;
  return btn;
}
