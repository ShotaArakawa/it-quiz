/**
 * 公開時に切り替える設定。値は Cloudflare Pages の環境変数(ビルド時)から入れる。
 * どれも公開されて困る秘密情報ではない(ブラウザに配信される)が、
 * リポジトリには書かず環境ごとに設定する。秘密鍵(Stripe のシークレット等)はここに置かないこと。
 * Vite に依存しない純粋関数にして node --test で検査できるようにしている。
 */
export interface Settings {
  /** AdSense のパブリッシャーID(ca-pub-…)。空なら広告タグを出さない */
  adsenseClient: string;
  /** 広告ユニットID。空ならその枠は出さない */
  adSlotHome: string;
  adSlotResult: string;
  /** 「購入する(デモ)」ボタンを出すか。開発時は常に true、本番は明示しない限り false */
  demoPurchase: boolean;
  /** 誤り報告のURL。{id} が問題IDに置き換わる(Googleフォームの事前入力URLや mailto: を想定) */
  reportUrlTemplate: string;
  /** お問い合わせ先(フォームURL か mailto:)。空ならフッターに出さない */
  contactUrl: string;
}

export type RawEnv = Record<string, string | boolean | undefined>;

const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/;
const AD_SLOT = /^\d{5,20}$/;

function str(env: RawEnv, key: string): string {
  const v = env[key];
  return typeof v === "string" ? v.trim() : "";
}

/** 不正な値は無視する(タイプミスで壊れたタグを配信しないため) */
export function parseSettings(env: RawEnv): Settings {
  const client = str(env, "VITE_ADSENSE_CLIENT");
  const slot = (key: string) => {
    const v = str(env, key);
    return AD_SLOT.test(v) ? v : "";
  };
  return {
    adsenseClient: ADSENSE_CLIENT.test(client) ? client : "",
    adSlotHome: slot("VITE_AD_SLOT_HOME"),
    adSlotResult: slot("VITE_AD_SLOT_RESULT"),
    demoPurchase: env.DEV === true || str(env, "VITE_ENABLE_DEMO_PURCHASE") === "true",
    reportUrlTemplate: safeUrl(str(env, "VITE_REPORT_URL_TEMPLATE")),
    contactUrl: safeUrl(str(env, "VITE_CONTACT_URL")),
  };
}

/** https: と mailto: だけ許可する */
function safeUrl(v: string): string {
  return /^(https:\/\/|mailto:)/.test(v) ? v : "";
}

/** 誤り報告リンク。テンプレートが無ければ空文字 */
export function buildReportUrl(template: string, questionId: string): string {
  if (!template) return "";
  return template.includes("{id}")
    ? template.replaceAll("{id}", encodeURIComponent(questionId))
    : template;
}

/** ads.txt の中身。パブリッシャーIDが無ければ null */
export function adsTxt(adsenseClient: string): string | null {
  if (!ADSENSE_CLIENT.test(adsenseClient)) return null;
  // Google 指定の形式。f08c47fec0942fa0 は Google の認証局ID(全パブリッシャー共通)
  return `google.com, ${adsenseClient.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`;
}
