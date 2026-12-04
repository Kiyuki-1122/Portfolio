import { element, items, safeUrl, text, textItems } from "./common.js";
import { projectFacts } from "./work-data.js";

function markdownText(value) {
  return text(value).replace(/[\\`*_{}\[\]()<>#!|]/g, "\\$&");
}

function markdownList(values, ordered = false) {
  return textItems(values).map((value, index) => `${ordered ? `${index + 1}.` : "-"} ${markdownText(value)}`).join("\n");
}

function markdownSection(title, content) {
  const paragraphs = content.filter(Boolean);
  return paragraphs.length ? `## ${title}\n\n${paragraphs.join("\n\n")}` : "";
}

export function downloadReadme(work) {
  const system = work.gameSystem ?? {};
  const contribution = work.contribution ?? {};
  const achievements = items(work.achievements).flatMap((entry) => {
    if (!text(entry?.title)) return [];
    const url = safeUrl(entry.href);
    const name = markdownText(entry.title);
    return [url ? `- [${name}](<${url.href}>)` : `- ${name}`];
  });
  const privateResources = items(work.resources).filter((entry) => entry?.type === "private" && text(entry.label));

  const sections = [
    `# ${markdownText(work.title)}`,
    markdownText(work.overview?.summary) || markdownText(work.tagline),
    markdownSection("作品情報", [projectFacts(work).slice(1).map(([name, value]) => `- ${name}：${markdownText(value)}`).join("\n")]),
    markdownSection("ゲームの遊び方", [
      markdownText(system.rules), markdownText(system.controls), markdownList(system.cycle, true), markdownList(system.features),
    ]),
    markdownSection("担当内容", [markdownText(contribution.role), markdownList(contribution.scope), markdownText(contribution.team)]),
    markdownSection("展示・出展", [achievements.join("\n")]),
    markdownSection("関連資料", [markdownList(privateResources.map((entry) => `${entry.label}（非公開）`))]),
  ].filter(Boolean);

  const file = new Blob([`${sections.join("\n\n")}\n`], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const anchor = element("a");
  anchor.href = url;
  anchor.download = `${work.id}-README.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
