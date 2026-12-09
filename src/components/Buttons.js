/**
 * Reusable fantasy-metallic UI button helpers.
 */
export function createGoldButton({ label, icon = '', id = '', className = '', onClick = null }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (id) btn.id = id;
  btn.className = `btn-gold ${className}`.trim();
  btn.innerHTML = `${icon ? `<span class="btn-icon">${icon}</span>` : ''}<span>${label}</span>`;
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}

export function createNavyButton({ label, icon = '', id = '', className = '', onClick = null }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (id) btn.id = id;
  btn.className = `btn-navy ${className}`.trim();
  btn.innerHTML = `${icon ? `<span class="btn-icon">${icon}</span>` : ''}<span>${label}</span>`;
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}

export function createCircleIconButton({ icon, title, id = '', className = '', onClick = null }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (id) btn.id = id;
  btn.className = `btn-icon-circle ${className}`.trim();
  btn.title = title;
  btn.setAttribute('aria-label', title);
  btn.innerHTML = icon;
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}
