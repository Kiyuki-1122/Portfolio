const siteRoot = new URL("../", import.meta.url);

export function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

export function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function items(value) {
  return Array.isArray(value) ? value : [];
}

export function textItems(value) {
  return items(value).map(text).filter(Boolean);
}

export function safeUrl(value) {
  if (!text(value)) return null;
  try {
    const url = new URL(value, siteRoot);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    if (url.origin === siteRoot.origin) return url.pathname.startsWith(siteRoot.pathname) ? url : null;
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export function link(label, href, className) {
  const url = safeUrl(href);
  if (!text(label) || !url) return null;
  const anchor = element("a", className, label);
  anchor.href = url.href;
  return anchor;
}

export function image(data, { decorative = false, lazy = true } = {}) {
  const url = safeUrl(data?.src);
  if (!url) return null;
  const img = element("img");
  img.src = url.href;
  img.alt = decorative ? "" : text(data.alt);
  img.decoding = "async";
  if (lazy) img.loading = "lazy";
  if (Number.isInteger(data.width) && data.width > 0 && Number.isInteger(data.height) && data.height > 0) {
    img.width = data.width;
    img.height = data.height;
  }
  return img;
}

export function initializePage() {
  for (const node of document.querySelectorAll("[data-year]")) {
    node.textContent = new Date().getFullYear();
  }
}
