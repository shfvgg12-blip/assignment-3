export function cloneTemplate(id) {
  const template = document.getElementById(id);
  if (!template) throw new Error(`Template #${id} not found`);
  const fragment = template.content.cloneNode(true);

  // Strip leading whitespace-only text nodes for DOM consistency
  let node = fragment.firstChild;
  while (node && node.nodeType === Node.TEXT_NODE && !/\S/.test(node.textContent)) {
    const next = node.nextSibling;
    fragment.removeChild(node);
    node = next;
  }

  // Strip trailing whitespace-only text nodes
  node = fragment.lastChild;
  while (node && node.nodeType === Node.TEXT_NODE && !/\S/.test(node.textContent)) {
    const prev = node.previousSibling;
    fragment.removeChild(node);
    node = prev;
  }

  return fragment;
}

export function setText(fragment, selector, value) {
  const el = fragment.querySelector(selector);
  if (el) el.textContent = value != null ? String(value) : '';
}

export function setSrc(fragment, selector, value) {
  const el = fragment.querySelector(selector);
  if (el) el.src = value || '';
}

export function clearNode(el) {
  el.textContent = '';
}

export function htmlToFragment(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  return t.content;
}
