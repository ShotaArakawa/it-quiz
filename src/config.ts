import { parseSettings } from "./lib/settings.ts";

/** ビルド時の環境変数から作った設定(値の意味は lib/settings.ts と .env.example を参照) */
export const settings = parseSettings(import.meta.env);
