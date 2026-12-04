import { items, text, textItems } from "./common.js";

export function featuredAchievement(work) {
  return items(work.achievements).find((entry) => entry?.featured && text(entry.title));
}

export function projectFacts(work) {
  const info = work.info ?? {};
  const contribution = work.contribution ?? {};
  return [
    ["作品名", work.title],
    ["ジャンル", text(info.genre)],
    ["対応プラットフォーム", textItems(info.platforms).join(" / ")],
    ["プレイ人数", Number.isInteger(info.players) && info.players > 0 ? `${info.players}人` : ""],
    ["対象", text(info.audience)],
    ["制作期間", text(info.duration)],
    ["制作人数", Number.isInteger(info.teamSize) && info.teamSize > 0 ? `${info.teamSize}人` : ""],
    ["制作形態", text(info.production)],
    ["ゲームエンジン", text(info.engine)],
    ["プログラミング言語", textItems(info.languages).join(" / ")],
    ["主な技術", textItems(info.technologies).join(" / ")],
    ["使用ツール", textItems(info.tools).join(" / ")],
    ["担当職種", text(contribution.role)],
    ["担当範囲", textItems(contribution.scope).join("、")],
    ["開発状況", text(info.status)],
    ...items(info.additional).map((field) => [text(field?.label), text(field?.value)]),
  ].filter(([label, value]) => label && value);
}
