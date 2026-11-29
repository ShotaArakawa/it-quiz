// 公開前チェック: npm run prelaunch
// 規約類の【要記入:…】が残っていないか、本番用の設定が入っているかを確認する。
// (CI では実行しない。公開直前に手元または Cloudflare の環境変数を入れた状態で実行する)
import { readFileSync } from "node:fs";

const errors = [];
const warnings = [];

for (const file of ["terms.html", "privacy.html"]) {
  const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  for (const m of text.matchAll(/【要記入:([^】]+)】/g)) errors.push(`${file}: 未記入「${m[1]}」`);
}

const env = process.env;
if (!env.VITE_CONTACT_URL) warnings.push("VITE_CONTACT_URL が未設定(フッターにお問い合わせが出ません)");
if (!env.VITE_REPORT_URL_TEMPLATE) warnings.push("VITE_REPORT_URL_TEMPLATE が未設定(誤り報告リンクが出ません)");
if (!env.VITE_ADSENSE_CLIENT) warnings.push("VITE_ADSENSE_CLIENT が未設定(広告は出ません。審査前なら問題なし)");
if (env.VITE_ENABLE_DEMO_PURCHASE === "true")
  errors.push("VITE_ENABLE_DEMO_PURCHASE=true になっています(本番で無料解放ボタンが出ます)");

for (const w of warnings) console.warn(`注意: ${w}`);
for (const e of errors) console.error(`要対応: ${e}`);
if (errors.length) {
  console.error(`\n公開前チェック: ${errors.length}件の要対応があります`);
  process.exit(1);
}
console.log("公開前チェック: OK");
