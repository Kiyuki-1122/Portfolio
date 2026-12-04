import { element, image, items, link, safeUrl, text, textItems } from "./common.js";

const keywords = {
  csharp: new Set("abstract as async await base bool break byte case catch char class const continue default delegate do double else enum event false finally float for foreach get if in int interface internal is long namespace new null object out override private protected public readonly ref return sealed set static string struct switch this throw true try using var virtual void while".split(" ")),
  javascript: new Set("async await break case catch class const continue default delete do else export extends false finally for function if import in let new null of return static super switch this throw true try typeof undefined var while".split(" ")),
  json: new Set(["true", "false", "null"]),
};

export function textList(values, ordered = false) {
  const entries = textItems(values);
  if (!entries.length) return null;
  const list = element(ordered ? "ol" : "ul");
  list.append(...entries.map((entry) => element("li", "", entry)));
  return list;
}

export function figure(media, item, className = "work-media") {
  const node = element("figure", className);
  node.append(media);
  if (text(item.caption)) node.append(element("figcaption", "", item.caption));
  return node;
}

function videoBlock(block) {
  const url = safeUrl(block.src);
  if (!url) return null;
  const video = element("video");
  video.src = url.href;
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.setAttribute("aria-label", text(block.title) || "作品動画");
  const poster = safeUrl(block.poster);
  if (poster) video.poster = poster.href;
  for (const captions of items(block.captions)) {
    const source = safeUrl(captions?.src);
    if (!source || !text(captions.lang) || !text(captions.label)) continue;
    const track = element("track");
    track.kind = "captions";
    track.src = source.href;
    track.srclang = captions.lang;
    track.label = captions.label;
    video.append(track);
  }
  return figure(video, block);
}

function youtubeBlock(block) {
  if (typeof block.videoId !== "string" || !/^[a-zA-Z0-9_-]{11}$/.test(block.videoId) || !text(block.title)) return null;
  const fallback = link("YouTubeで見る", `https://www.youtube.com/watch?v=${block.videoId}`, "text-link");
  const preview = element("div");
  const button = element("button", "video-load", "動画を再生");
  button.setAttribute("aria-label", `${block.title}を再生`);
  const player = element("div", "video-preview");
  player.append(button);
  preview.append(player, fallback);
  button.addEventListener("click", () => {
    const frame = element("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${block.videoId}?autoplay=1`;
    frame.title = block.title;
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    player.replaceChildren(frame);
    frame.focus();
  }, { once: true });
  return figure(preview, block);
}

function codeBlock(block) {
  if (!text(block.source)) return null;
  const pre = element("pre", "code-block");
  pre.tabIndex = 0;
  pre.setAttribute("aria-label", text(block.caption) || "コード抜粋");
  const code = element("code");
  pre.append(code);
  const language = Object.hasOwn(keywords, block.language) ? keywords[block.language] : null;
  if (!language) {
    code.textContent = block.source;
    return figure(pre, block);
  }

  const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*\b/g;
  let offset = 0;
  for (const match of block.source.matchAll(tokens)) {
    const [token] = match;
    code.append(block.source.slice(offset, match.index));
    const style = token.startsWith("/") ? "comment" : /^['"]/.test(token) ? "string" :
      /^\d/.test(token) ? "number" : language.has(token) ? "keyword" : "";
    code.append(style ? element("span", `token-${style}`, token) : token);
    offset = match.index + token.length;
  }
  code.append(block.source.slice(offset));
  return figure(pre, block);
}

function tableBlock(block) {
  const headers = items(block.headers);
  const rows = items(block.rows).filter(Array.isArray);
  if (!headers.length || !rows.length || headers.some((header) => !text(header))) return null;

  const table = element("table");
  const label = text(block.caption) || "データ表";
  if (text(block.caption)) table.append(element("caption", "", label));
  const head = table.createTHead().insertRow();
  for (const label of headers) {
    const header = element("th", "", label);
    header.scope = "col";
    head.append(header);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    headers.forEach((_, index) => row.insertCell().textContent = text(values[index]));
  }
  const viewport = element("div", "table-scroll");
  viewport.tabIndex = 0;
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", label);
  viewport.append(table);
  return viewport;
}

export function renderBlocks(blocks) {
  return items(blocks).map((block) => {
    switch (block?.type) {
      case "text": return text(block.text) ? element("p", "", block.text) : null;
      case "list": return textList(block.items, block.ordered === true);
      case "image":
      case "diagram": {
        const media = image(block);
        return media ? figure(media, block) : null;
      }
      case "video": return videoBlock(block);
      case "youtube": return youtubeBlock(block);
      case "code": return codeBlock(block);
      case "table": return tableBlock(block);
      case "link": return link(block.label, block.href, "text-link block-link");
      default: return null;
    }
  }).filter(Boolean);
}
