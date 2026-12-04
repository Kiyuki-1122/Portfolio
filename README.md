# Portfolio

ゲームプログラマーを目指す末廣明幸のポートフォリオサイトです。制作作品のゲーム内容、担当範囲、技術紹介、制作実績を掲載します。

## 構成

| パス | 役割 |
| --- | --- |
| `index.html` | トップページと作品一覧 |
| `work.html` | `?id=作品ID` で切り替わる作品紹介の共通ページ |
| `common.css` / `index.css` / `work.css` | 共通・トップ・作品紹介のスタイル |
| `js/` | データ読み込み、カード、作品詳細、コンテンツ描画、作品READMEの出力 |
| `data/works.json` | 公開する作品ID、一覧順、既定作品、旧IDの別名 |
| `data/works/` | 作品ごとのJSON |
| `data/schemas/work.schema.json` | 作品JSONのスキーマ |
| `assets/` | 既存素材と作品の公開用素材 |
| `golpark/README.md` | 旧作品READMEの入口 |
| `docs/` | [作品データ仕様と更新手順](docs/Work_Data_Guide.md) |

## ローカルでの起動

リポジトリのルートで静的HTTPサーバーを起動します。以下はPython 3を使う場合の例です。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

トップページは [http://127.0.0.1:8000/](http://127.0.0.1:8000/)、ゴルパークの詳細は [http://127.0.0.1:8000/work.html?id=golpark](http://127.0.0.1:8000/work.html?id=golpark) です。JSONとJavaScriptモジュールはHTTP経由で読み込みます。

## 作品の登録・更新

作品ごとに `data/works/<id>.json` を作り、公開する作品のIDを `data/works.json` の `works` に追加します。同じデータがトップのカードと作品詳細に反映されます。既存作品は該当のJSONを更新します。

技術紹介の追加、画像・動画の登録、掲載項目の変更、表示順や非表示の設定は、[作品データ仕様と更新手順](docs/Work_Data_Guide.md)を参照してください。

## 公開

リポジトリのルートを静的ファイルとして公開する構成です。GitHub Pagesのブランチ公開では、リポジトリの **Settings → Pages → Deploy from a branch** で公開ブランチと `/ (root)` を確認します。ビルド、データベース、常駐サーバーは不要です。HTML・CSS・JS・JSON・画像を同じパス構成で公開してください。

公開先でトップ、作品詳細、旧URL、画像と作品内リンクを確認します。この改修では公開設定や公開ブランチの変更は行っていません。
