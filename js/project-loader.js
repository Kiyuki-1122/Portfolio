const siteRoot = new URL("../", import.meta.url);
const workId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function readJson(path) {
  const response = await fetch(new URL(path, siteRoot));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

export async function loadCatalog() {
  const catalog = await readJson("data/works.json");
  if (!catalog || catalog.schemaVersion !== 1 || !Array.isArray(catalog.works) ||
      catalog.works.some((id) => typeof id !== "string" || !workId.test(id)) ||
      new Set(catalog.works).size !== catalog.works.length) {
    throw new Error("作品一覧の形式を確認してください。");
  }
  return catalog;
}

export function resolveWorkId(catalog, params) {
  const ids = params.getAll("id");
  if (ids.length > 1) return null;
  const requested = ids.length ? ids[0] : catalog.defaultId;
  const aliases = catalog.aliases ?? {};
  const id = Object.hasOwn(aliases, requested) ? aliases[requested] : requested;
  return catalog.works.includes(id) ? id : null;
}

export async function loadWork(id) {
  if (typeof id !== "string" || !workId.test(id)) throw new Error("作品IDの形式が正しくありません。");
  const work = await readJson(`data/works/${id}.json`);
  if (!work || work.schemaVersion !== 1 || work.id !== id ||
      !["public", "draft"].includes(work.publication)) {
    throw new Error(`${id}: 作品データの形式を確認してください。`);
  }
  if (work.publication !== "public") return null;
  if (typeof work.title !== "string" || !work.title.trim()) throw new Error(`${id}: 作品名がありません。`);
  return work;
}

export function workHref(id) {
  return `work.html?id=${encodeURIComponent(id)}`;
}
