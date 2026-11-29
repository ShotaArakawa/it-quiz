import { useEffect, useRef } from "react";
import { settings } from "../config.ts";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const SCRIPT_ID = "adsbygoogle-js";

/** AdSense のスクリプトは広告枠を表示する画面に来た時だけ読み込む(解答中の画面では読まない) */
function loadScript(client: string) {
  if (document.getElementById(SCRIPT_ID)) return;
  const s = document.createElement("script");
  s.id = SCRIPT_ID;
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  document.head.appendChild(s);
}

/**
 * 広告枠。VITE_ADSENSE_CLIENT と枠ごとのユニットIDが設定されている時だけ表示する。
 * 未設定の場合、開発時はプレースホルダ、本番では何も出さない。
 */
export function AdSlot({ slot }: { slot: "home" | "result" }) {
  const unit = slot === "home" ? settings.adSlotHome : settings.adSlotResult;
  const client = settings.adsenseClient;
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!client || !unit || !el || el.dataset.adsbygoogleStatus) return;
    loadScript(client);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 広告ブロッカー等で失敗しても画面は壊さない
    }
  }, [client, unit]);

  if (!client || !unit) {
    return import.meta.env.DEV ? <div className="ad-slot">広告枠(プレースホルダ・{slot})</div> : null;
  }
  return (
    <div className="ad-wrap">
      <span className="ad-label">広告</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={unit}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
