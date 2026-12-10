import { element, image, initializePage, text, textItems } from "./common.js";
import { loadCatalog, loadWork, workHref } from "./project-loader.js";
import { featuredAchievement } from "./work-data.js";

const cards = document.getElementById("work-cards");
const jamCards = document.getElementById("jam-work-cards");
const status = document.getElementById("works-status");

function renderCard(work) {
  const card = element("a", "card");
  card.href = workHref(work.id);
  card.setAttribute("aria-labelledby", `card-${work.id}-title`);
  const thumbnail = image(work.card?.thumbnail ?? work.cover, { decorative: true });
  if (thumbnail) {
    const thumb = element("div", "thumb");
    thumb.append(thumbnail);
    card.append(thumb);
  }

  const info = work.info ?? {};
  const meta = element("div", "work-meta");
  const title = element("h4", "work-title", work.title);
  title.id = `card-${work.id}-title`;
  const genre = text(info.genre) || text(work.category);
  const summary = text(work.card?.summary) || text(work.overview?.summary) || text(work.tagline);
  const responsibility = [text(work.contribution?.role), textItems(work.contribution?.scope).join("、")];
  const factRows = [
    ["制作", [text(info.production), text(info.duration)].filter(Boolean).join(" · ")],
    ["技術", [text(info.engine), ...textItems(info.languages), ...textItems(info.technologies)].filter(Boolean).join(" / ")],
    ["担当", responsibility.filter(Boolean).join(" · ")],
    ["状況", text(info.status)],
  ].filter(([, value]) => value);

  if (genre) meta.append(element("span", "work-type", genre));
  meta.append(title);
  if (summary) meta.append(element("p", "work-description", summary));
  if (factRows.length) {
    const facts = element("dl", "card-facts");
    for (const [label, value] of factRows) {
      const row = element("div");
      row.append(element("dt", "", label), element("dd", "", value));
      facts.append(row);
    }
    meta.append(facts);
  }
  const achievement = featuredAchievement(work);
  if (achievement) meta.append(element("p", "card-achievement", achievement.title));
  const foot = element("span", "work-foot", "作品詳細を見る");
  const arrow = element("span", "card-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  foot.append(arrow);
  meta.append(foot);
  card.append(meta);
  return card;
}

async function renderWorks() {
  status.textContent = "作品一覧を読み込んでいます。";
  try {
    const catalog = await loadCatalog();
    const results = await Promise.allSettled(catalog.works.map(loadWork));
    const works = results.filter((result) => result.status === "fulfilled" && result.value);
    for (const { value: work } of works) {
      const groupCards = work.card?.group === "jam" ? jamCards : cards;
      groupCards.append(renderCard(work));
      groupCards.parentElement.hidden = false;
    }
    const failed = results.some((result) => result.status === "rejected");
    if (failed) {
      status.textContent = works.length ? "一部の作品を読み込めませんでした。" : "作品を読み込めませんでした。ページを再読み込みしてください。";
    } else if (!works.length) {
      status.textContent = "現在公開中の作品はありません。";
    } else {
      status.hidden = true;
    }
  } catch {
    status.textContent = "作品一覧を読み込めませんでした。ページを再読み込みしてください。";
  }
}

initializePage();
renderWorks();
