import { element, image, initializePage, link, text } from "./common.js";
import { figure } from "./content-blocks.js";
import { loadCatalog, loadWork, resolveWorkId, workHref } from "./project-loader.js";
import { featuredAchievement } from "./work-data.js";
import { renderSections } from "./work-sections.js";

const main = document.getElementById("work-page");

function renderHero(work) {
  const hero = element("div", "work-hero");
  if (text(work.category)) hero.append(element("p", "section-label", work.category));
  hero.append(element("h1", "", work.title));
  if (text(work.tagline)) hero.append(element("p", "work-tagline", work.tagline));
  const facts = [text(work.info?.production), text(work.info?.status), featuredAchievement(work)?.title].filter(Boolean);
  if (facts.length) {
    const list = element("ul", "work-summary");
    list.append(...facts.map((fact) => element("li", "", fact)));
    hero.append(list);
  }
  const cover = image(work.cover, { lazy: false });
  if (cover) hero.append(figure(cover, work.cover, "cover"));
  return hero;
}

function renderContents(sections) {
  const toc = element("details", "contents");
  const title = element("summary", "", "CONTENTS");
  const nav = element("nav");
  nav.setAttribute("aria-label", "ページ内目次");
  const list = element("ul");
  const wide = window.matchMedia("(min-width: 56rem)");
  toc.open = wide.matches;
  wide.addEventListener("change", ({ matches }) => { toc.open = matches; });
  for (const { id, title } of sections) {
    const row = element("li");
    const anchor = element("a", "", title);
    anchor.href = `#${id}`;
    anchor.addEventListener("click", () => { if (!wide.matches) toc.open = false; });
    row.append(anchor);
    list.append(row);
  }
  nav.append(list);
  toc.append(title, nav);
  return toc;
}

async function findNeighbor(catalog, id, direction) {
  for (let index = catalog.works.indexOf(id) + direction; catalog.works[index]; index += direction) {
    try {
      const work = await loadWork(catalog.works[index]);
      if (work) return work;
    } catch {
      // 読み込めない作品を飛ばして一覧順の前後を探す。
    }
  }
  return null;
}

async function renderNeighbors(catalog, work) {
  const [previous, next] = await Promise.all([findNeighbor(catalog, work.id, -1), findNeighbor(catalog, work.id, 1)]);
  const nav = document.getElementById("work-neighbors");
  if (previous) nav.append(link(`← 前の作品 ${previous.title}`, workHref(previous.id), "text-link"));
  if (next) nav.append(link(`次の作品 ${next.title} →`, workHref(next.id), "text-link"));
  nav.hidden = !nav.childElementCount;
}

function renderNotice(title, message) {
  const notice = element("div", "work-notice");
  notice.setAttribute("role", "status");
  notice.append(element("h1", "", title), element("p", "", message), link("作品一覧へ戻る", "index.html#works", "button"));
  main.replaceChildren(notice);
}

async function renderWork() {
  document.getElementById("work-status").textContent = "作品を読み込んでいます。";
  try {
    const catalog = await loadCatalog();
    const id = resolveWorkId(catalog, new URLSearchParams(location.search));
    const work = id ? await loadWork(id) : null;
    if (!work) {
      renderNotice("作品が見つかりません", "公開中の作品は作品一覧から選べます。");
      return;
    }

    const sections = renderSections(work);
    const layout = element("div", "work-layout");
    if (sections.length) {
      const body = element("div", "work-sections");
      body.append(...sections.map(({ section }) => section));
      layout.append(renderContents(sections), body);
    }
    document.title = `${work.title} | 作品紹介 | 末廣明幸`;
    const description = text(work.card?.summary) || text(work.overview?.summary);
    if (description) document.querySelector('meta[name="description"]').content = description;
    main.replaceChildren(renderHero(work));
    if (sections.length) main.append(layout);

    const target = sections.find(({ id }) => location.hash === `#${id}`);
    if (target) target.section.scrollIntoView({ behavior: "instant" });
    await renderNeighbors(catalog, work);
  } catch {
    renderNotice("作品を読み込めませんでした", "ページを再読み込みするか、作品一覧へ戻ってください。");
  }
}

initializePage();
renderWork();
