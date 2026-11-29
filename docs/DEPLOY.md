# Cloudflare Pages へのデプロイ手順

## 1. プロジェクト作成(初回のみ・ダッシュボードで実施)

1. Cloudflare ダッシュボード → Workers & Pages → 作成 → Pages → 「Git に接続」
2. GitHub の `it-quiz` リポジトリを選ぶ(Cloudflare の GitHub App にリポジトリへのアクセスを許可する)
3. ビルド設定
   - フレームワーク プリセット: なし(または Vite)
   - ビルドコマンド: `npm run build`
   - ビルド出力ディレクトリ: `dist`
   - 本番ブランチ: `main`
   - Node のバージョンはリポジトリの `.node-version`(22)が使われる
4. 「保存してデプロイ」。以後 `main` への push で本番、他のブランチ・PR ではプレビューURLが自動で作られる

## 2. 環境変数(設定 → 変数とシークレット)

`.env.example` の項目を **Production** に設定する。すべてブラウザに配信される公開情報で、秘密鍵ではない。
値を変えたら再デプロイ(デプロイ一覧から「再試行」)が必要。

| 変数 | いつ設定するか |
| --- | --- |
| `VITE_CONTACT_URL` | 公開前(Googleフォーム等を作って URL を入れる) |
| `VITE_REPORT_URL_TEMPLATE` | 公開前(誤り報告フォーム。`{id}` が問題IDになる) |
| `VITE_ADSENSE_CLIENT` | AdSense 審査を申し込む時。ads.txt と確認用 meta タグが出力される |
| `VITE_AD_SLOT_HOME` / `VITE_AD_SLOT_RESULT` | AdSense 審査に通った後、広告ユニットを作ってから |

## 3. 独自ドメイン(任意)

カスタムドメイン タブでドメインを追加する。AdSense はサブドメイン(`*.pages.dev`)では審査を受けられない場合があるため、
広告を出すなら独自ドメインを推奨。

## 4. アクセス解析(任意)

Pages プロジェクトの「Web Analytics」を有効にする(コード変更不要、Cookie なし)。
プライバシーポリシーには利用する前提の記載が入っている。

## 5. 公開前チェック

```bash
npm test && npm run build
VITE_CONTACT_URL=... VITE_REPORT_URL_TEMPLATE=... npm run prelaunch
```

`prelaunch` は規約類の `【要記入:…】` が残っていると失敗する。
