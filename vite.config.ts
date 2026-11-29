import { resolve } from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { adsTxt, parseSettings } from "./src/lib/settings.ts";

/**
 * AdSense の ID が設定されている時だけ
 * - 全ページの <head> にサイト確認用の meta タグを入れる
 * - ads.txt を出力する
 */
function adsense(client: string): Plugin {
  return {
    name: "adsense",
    transformIndexHtml() {
      return client ? [{ tag: "meta", attrs: { name: "google-adsense-account", content: client }, injectTo: "head" }] : [];
    },
    generateBundle() {
      const txt = adsTxt(client);
      if (txt) this.emitFile({ type: "asset", fileName: "ads.txt", source: txt });
    },
  };
}

export default defineConfig(({ mode }) => {
  const settings = parseSettings(loadEnv(mode, process.cwd(), "VITE_"));
  return {
    plugins: [react(), adsense(settings.adsenseClient)],
    build: {
      rollupOptions: {
        // 規約類は検索エンジンや広告審査から読めるよう JS なしの静的ページにしている
        input: {
          main: resolve(import.meta.dirname, "index.html"),
          terms: resolve(import.meta.dirname, "terms.html"),
          privacy: resolve(import.meta.dirname, "privacy.html"),
        },
      },
    },
  };
});
