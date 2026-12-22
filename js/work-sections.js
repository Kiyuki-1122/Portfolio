import { element, items, link, text, textItems } from "./common.js";
import { renderBlocks, textList } from "./content-blocks.js";
import { projectFacts } from "./work-data.js";
import { downloadReadme } from "./work-readme.js";

function labeledFields(data, fields, heading = "h3") {
  const content = [];
  for (const [key, label, ordered] of fields) {
    const value = data?.[key];
    const body = Array.isArray(value) ? textList(value, ordered) : text(value) && element("p", "", value);
    if (!body) continue;
    const item = element("div", "work-field");
    if (label) item.append(element(heading, "", label));
    item.append(body);
    content.push(item);
  }
  return content;
}

function renderProjectData(work) {
  const list = element("dl", "project-facts");
  for (const [label, value] of projectFacts(work)) {
    const row = element("div", "project-fact");
    row.append(element("dt", "", label), element("dd", "", value));
    list.append(row);
  }
  return [list];
}

function renderOverview({ overview }) {
  return [
    ...labeledFields(overview, [["summary"], ["goal", "ゲームの目的"], ["concept", "コンセプト"], ["experience", "プレイ体験"], ["background", "制作背景"]]),
    ...renderBlocks(overview?.blocks),
  ];
}

function renderGameSystem({ gameSystem }) {
  return [
    ...labeledFields(gameSystem, [["rules", "基本ルール"], ["controls", "操作方法"], ["cycle", "ゲームの流れ", true], ["features", "遊びのポイント"]]),
    ...renderBlocks(gameSystem?.blocks),
  ];
}

function renderContribution({ contribution }) {
  const panels = [];
  const role = text(contribution?.role);
  const scope = textList(contribution?.scope);
  const ownWork = labeledFields(contribution, [["design", "設計した機能"], ["implementation", "実装したシステム"], ["collaboration", "チーム開発での貢献"]], "h4");
  if (role || scope || ownWork.length) {
    const panel = element("div", "contribution-panel");
    panel.append(element("h3", "", "私の担当"));
    if (role) panel.append(element("p", "contribution-role", role));
    if (scope) panel.append(scope);
    panel.append(...ownWork);
    panels.push(panel);
  }
  if (text(contribution?.team)) {
    const panel = element("div", "contribution-panel");
    panel.append(element("h3", "", "チーム全体"), element("p", "", contribution.team));
    panels.push(panel);
  }
  if (!panels.length) return [];
  const grid = element("div", "contribution-grid");
  grid.append(...panels);
  return [grid];
}

function renderProblems(problems, level = "h3") {
  const heading = level === "h3" ? "h4" : "h5";
  return items(problems).flatMap((problem) => {
    if (!problem) return [];
    const content = labeledFields(problem, [
      ["issue", "発生した問題"], ["cause", "原因"], ["options", "検討した方法"],
      ["solution", "採用した方法"], ["result", "改善結果"], ["lesson", "学んだこと"],
    ], heading);
    if (!content.length) return [];
    const article = element("article", "work-article");
    if (text(problem.title)) article.append(element(level, "", problem.title));
    else article.append(element(level, "", "開発中の課題"));
    article.append(...content);
    return [article];
  });
}

function renderTechnical({ technical, sections }) {
  return items(technical).flatMap((entry) => {
    if (!text(entry?.title)) return [];
    const content = [
      ...labeledFields(entry, [
        ["purpose", "実装目的"], ["requirements", "要求仕様"], ["technologies", "採用技術"],
        ["design", "設計方針"], ["architecture", "システム構成"], ["flow", "処理フロー", true],
        ["decisions", "実装上の工夫"], ["result", "実装結果"],
      ], "h4"),
      ...renderBlocks(entry.blocks),
      ...renderProblems(entry.problems, "h4"),
    ];
    const summary = labeledFields(entry, [["summary"]], "h4");
    if (!summary.length && !content.length) return [];
    const article = element("article", "work-article");
    article.append(element("h3", "", entry.title));
    article.append(...summary);
    if (sections?.technicalAccordion === true && content.length) {
      const details = element("details", "technical-details");
      const toggle = element("summary", "", "詳細な技術解説");
      toggle.setAttribute("aria-label", `${entry.title}：詳細な技術解説`);
      const body = element("div", "technical-detail-body");
      body.append(...content);
      details.append(toggle, body);
      article.append(details);
    } else {
      article.append(...content);
    }
    return [article];
  });
}

function renderAchievements({ achievements }) {
  return items(achievements).flatMap((entry) => {
    if (!text(entry?.title)) return [];
    const article = element("article", "work-article");
    article.append(element("h3", "", entry.title));
    if (text(entry.description)) article.append(element("p", "", entry.description));
    const official = link(entry.linkLabel, entry.href, "text-link");
    if (official) article.append(official);
    return [article];
  });
}

function renderReflection({ reflection }) {
  return [
    ...labeledFields(reflection, [
      ["knowledge", "得た知識"], ["skills", "習得した技術"], ["successes", "良かった点"],
      ["improvements", "改善点"], ["next", "今後の展望"],
    ]),
    ...renderBlocks(reflection?.blocks),
  ];
}

function renderResources(work) {
  const entries = [];
  for (const resource of items(work.resources)) {
    if (!text(resource?.label)) continue;
    const row = element("li");
    if (resource.type === "private") {
      row.append(element("span", "", resource.label), element("span", "resource-access", "非公開"));
    } else if (resource.type === "readme") {
      const button = element("button", "text-link", resource.label);
      button.type = "button";
      button.addEventListener("click", () => downloadReadme(work));
      row.append(button);
    } else if (resource.type === "link") {
      const anchor = link(resource.label, resource.href, "text-link");
      if (anchor) row.append(anchor);
    }
    if (!row.childElementCount) continue;
    if (text(resource.note)) row.append(element("p", "", resource.note));
    entries.push(row);
  }
  if (!entries.length) return [];
  const list = element("ul", "resource-list");
  list.append(...entries);
  return [list];
}

const sectionDefinitions = new Map([
  ["project-data", ["PROJECT DATA", "作品基本情報", renderProjectData]],
  ["overview", ["OVERVIEW", "作品概要", renderOverview]],
  ["game-system", ["GAME SYSTEM", "ゲームシステム", renderGameSystem]],
  ["contribution", ["CONTRIBUTION", "担当範囲", renderContribution]],
  ["technical-details", ["TECHNICAL DETAILS", "技術・実装紹介", renderTechnical]],
  ["problem-solution", ["PROBLEM & SOLUTION", "課題と解決方法", ({ problems }) => renderProblems(problems)]],
  ["achievements", ["ACHIEVEMENTS", "制作実績", renderAchievements]],
  ["reflection", ["REFLECTION", "振り返り", renderReflection]],
  ["resources", ["RESOURCES", "関連資料", renderResources]],
]);

export function renderSections(work) {
  const definitions = new Map(sectionDefinitions);
  for (const extra of items(work.extraSections)) {
    if (typeof extra?.id !== "string" || !/^extra-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(extra.id) ||
        !text(extra.title) || definitions.has(extra.id)) continue;
    definitions.set(extra.id, [text(extra.eyebrow), extra.title, () => renderBlocks(extra.blocks)]);
  }
  const order = new Set([...textItems(work.sections?.order), ...definitions.keys()]);
  const hidden = new Set(textItems(work.sections?.hidden));
  return [...order].flatMap((id) => {
    if (hidden.has(id) || !definitions.has(id)) return [];
    const [eyebrow, title, render] = definitions.get(id);
    const content = render(work);
    if (!content.length) return [];
    const section = element("section", "work-section");
    section.id = id;
    section.tabIndex = -1;
    section.setAttribute("aria-labelledby", `${id}-title`);
    const heading = element("h2", "", title);
    heading.id = `${id}-title`;
    if (eyebrow) section.append(element("p", "section-label", eyebrow));
    section.append(heading, ...content);
    return [{ id, title, section }];
  });
}
