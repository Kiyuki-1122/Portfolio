# 作品データ仕様と更新手順

トップのカードと作品紹介は、`data/works/<id>.json` を読み込みます。`data/works.json` には作品の並び順とURLの互換性に必要なIDだけを記録します。

## 新規作品を登録する

1. 半角小文字の英数字とハイフンでIDを決めます。`sample-game` の場合は `data/works/sample-game.json` を作ります。
2. `id` をファイル名と合わせ、作品名と公開できる情報を入力します。既存作品は同じファイルを編集します。
3. 公開する作品は `publication` を `public` にし、`data/works.json` の `works` にIDを追加します。配列には主要作品、ゲームジャム作品の順で登録してください。この順番が各グループ内のカードと前後の作品リンクに反映されます。旧URLを引き継ぐ場合は `aliases` に旧IDと正式IDを設定します。`defaultId` は `work.html` をIDなしで開いたときの作品です。
4. HTTPサーバーで一覧と `work.html?id=sample-game` を開き、カード・本文・素材を確認します。

最小構成の例です。

```json
{
  "$schema": "../schemas/work.schema.json",
  "schemaVersion": 1,
  "id": "sample-game",
  "publication": "public",
  "title": "作品名"
}
```

`publication: "draft"` は一覧・詳細の表示対象から外す設定です。公開サーバーに置いたJSONと素材はURLから直接取得できます。未公開の作品、ソースコード、非公開リポジトリのURL、内部資料、個人情報は公開ルートや公開ブランチの外で管理してください。

## 項目の対応

| JSONの項目 | 内容 |
| --- | --- |
| `title`, `tagline`, `category`, `cover` | 作品名、キャッチコピー、カテゴリー、メイン画像 |
| `info` | ジャンル、プラットフォーム、制作期間・人数・形態、エンジン、言語、技術、ツール、開発状況など |
| `card` | カードの掲載先 `group`、短い紹介 `summary`、差し替え用画像 `thumbnail`。`group` が `"jam"` の作品は「ゲームジャム作品」、未指定の作品は「主要作品」に表示。紹介と画像を省略すると作品概要とメイン画像を使用 |
| `overview`, `gameSystem` | 作品概要、ゲーム体験、操作、ルール、ゲームの流れ、画像や動画 |
| `contribution` | `role`、`scope`、設計・実装・チームへの貢献、`team` のチーム全体の分担 |
| `technical`, `problems` | 技術紹介記事と課題・解決事例。それぞれ配列で複数登録 |
| `achievements`, `reflection` | 出展・受賞・公開実績、制作の振り返り。`featured: true` の最初の実績をカードとメインビジュアルに使用 |
| `resources` | 関連リンク、作品READMEの保存、非公開リポジトリの表示 |
| `sections`, `extraSections` | セクション順、表示制御、作品固有のセクション |

詳細なキーと型は [work.schema.json](../data/schemas/work.schema.json) を参照してください。カード用の短文を個別に調整する場合は `card.summary` を使います。作品名、制作期間、担当範囲などの共通項目は、元の項目だけを更新します。

## 技術記事、画像、動画を追加する

`technical` に `title` と公開できる内容を持つ記事を足します。`summary`、`purpose`、`requirements`、`technologies`、`design`、`architecture`、`flow`、`decisions`、`result` は必要な項目だけ入力できます。記事内で扱う課題は `problems` に追加します。共通の課題セクションには作品直下の `problems` を使います。

`blocks` は並び順に表示するコンテンツの配列です。技術記事、作品概要、ゲームシステム、振り返り、追加セクションに使えます。

| `type` | 主なキー |
| --- | --- |
| `text` / `list` | `text` / `items`。`ordered: true` で番号付きリスト |
| `image` / `diagram` | `src`、内容が伝わる `alt`、任意の `caption`。クラス図や処理フローは画像として登録 |
| `video` | MP4などの `src`、`title`、任意の `poster` や `captions`。字幕は WebVTT の `src`、`lang`、`label` |
| `youtube` | 動画の11文字の `videoId`、`title`、任意の `caption`。再生ボタンでプレーヤーを読み込み、YouTubeへのリンクも表示 |
| `code` | `source`、任意の `caption` と `language`。`csharp`、`javascript`、`json` に対応。その他の言語は `plain` |
| `table` | `headers`、`rows`、任意の `caption` |
| `link` | `label`、`href`。公開ソースコードや資料などへのリンクに使用 |

素材は `assets/works/<id>/` などに配置し、`assets/works/<id>/diagram.png` のようにサイトルート基準で指定します。絶対URLを使うときはHTTPSの公開URLを指定します。画像にピクセル数の `width` と `height` を記録すると読み込み時のレイアウトが安定します。作品READMEを提供する場合は `resources` に `type: "readme"` と `label` を設定します。画面の保存ボタンから作品情報と遊び方をMarkdownで取得できます。非公開リポジトリは `type: "private"` と `label` で掲載します。

## 掲載項目と表示順を変更する

- `sections.technicalAccordion: true` を指定すると、技術記事のタイトルと概要を常時表示し、詳細はクリックで展開できます。省略時は従来どおり本文を表示します。

- `sections.order` へ先に表示したいセクションIDを順番に記載します。列挙しなかったセクションは既定順で続きます。
- `sections.hidden` に指定したセクションや、表示できる内容のないセクションは、本文と目次の両方から省略されます。
- 共通の既定順は `project-data`、`overview`、`game-system`、`contribution`、`technical-details`、`problem-solution`、`achievements`、`reflection`、`resources` です。
- 基本情報に一行追加する場合は、`info.additional` に `{ "label": "項目名", "value": "内容" }` を追加します。作品固有の見出しが必要な場合は、`extraSections` に `extra-` から始まる一意なID、`title`、`blocks` を持つ項目を追加します。`sections.order` や `sections.hidden` からそのIDを指定できます。
- 全作品で共通利用する項目が増えた場合は、`data/schemas/work.schema.json` と対応箇所を更新します。基本情報の表示は `js/work-data.js`、セクション本文と目次の表示は `js/work-sections.js`、カードの表示は `js/index.js` が担当します。

## PowerPoint版へ展開する場合

作品データを `schemaVersion` と作品IDで参照し、資料の各掲載項目をJSONのキーへ対応づけます。カード向けの短文、本文向けの概要、複数の技術記事はそのまま再利用できます。図と画像は共通素材を参照します。Webとスライドで供給する文量が異なる項目は、項目定義を決めてから同じ作品JSON内に短縮版・詳細版を追加します。

掲載項目一覧を更新したときは、まず既存キーとの対応を確認し、新しい項目に `info.additional`、`extraSections`、共通キーのどれが適するかを決めます。既存キーの意味や型を変える場合は、スキーマの版と既存データの移行手順を更新します。
