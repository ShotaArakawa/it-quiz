import { test } from "node:test";
import assert from "node:assert/strict";
import { adsTxt, buildReportUrl, parseSettings } from "./settings.ts";

test("何も設定しなければ広告・デモ購入・報告リンクはすべて無効", () => {
  assert.deepEqual(parseSettings({}), {
    adsenseClient: "",
    adSlotHome: "",
    adSlotResult: "",
    demoPurchase: false,
    reportUrlTemplate: "",
    contactUrl: "",
  });
});

test("開発時(DEV)はデモ購入を有効にし、本番は明示した時だけ有効", () => {
  assert.equal(parseSettings({ DEV: true }).demoPurchase, true);
  assert.equal(parseSettings({ DEV: false, VITE_ENABLE_DEMO_PURCHASE: "true" }).demoPurchase, true);
  assert.equal(parseSettings({ DEV: false, VITE_ENABLE_DEMO_PURCHASE: "1" }).demoPurchase, false);
});

test("AdSense の ID は形式が正しい時だけ採用する", () => {
  const ok = parseSettings({
    VITE_ADSENSE_CLIENT: " ca-pub-1234567890123456 ",
    VITE_AD_SLOT_HOME: "1234567890",
    VITE_AD_SLOT_RESULT: "abc",
  });
  assert.equal(ok.adsenseClient, "ca-pub-1234567890123456");
  assert.equal(ok.adSlotHome, "1234567890");
  assert.equal(ok.adSlotResult, "");
  assert.equal(parseSettings({ VITE_ADSENSE_CLIENT: "pub-1234567890123456" }).adsenseClient, "");
});

test("URL は https: と mailto: だけ受け付ける", () => {
  assert.equal(parseSettings({ VITE_CONTACT_URL: "https://forms.gle/x" }).contactUrl, "https://forms.gle/x");
  assert.equal(parseSettings({ VITE_CONTACT_URL: "mailto:a@example.com" }).contactUrl, "mailto:a@example.com");
  assert.equal(parseSettings({ VITE_CONTACT_URL: "javascript:alert(1)" }).contactUrl, "");
  assert.equal(parseSettings({ VITE_REPORT_URL_TEMPLATE: "http://example.com" }).reportUrlTemplate, "");
});

test("誤り報告URLは {id} を問題IDに置き換える", () => {
  assert.equal(buildReportUrl("", "basics-01"), "");
  assert.equal(
    buildReportUrl("https://docs.google.com/forms/d/e/x/viewform?entry.1={id}", "basics-01"),
    "https://docs.google.com/forms/d/e/x/viewform?entry.1=basics-01",
  );
  assert.equal(buildReportUrl("mailto:a@example.com?subject={id}", "a b"), "mailto:a@example.com?subject=a%20b");
  assert.equal(buildReportUrl("https://forms.gle/x", "basics-01"), "https://forms.gle/x");
});

test("ads.txt は Google 指定の1行を返し、ID が無ければ null", () => {
  assert.equal(adsTxt("ca-pub-1234567890123456"), "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  assert.equal(adsTxt(""), null);
});
