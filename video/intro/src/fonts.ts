import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Họ chữ của site Nam Bộ Ký Sự (giấy phép OFL), nạp đủ bộ chữ Việt. Tiêu đề Playfair Display (thay Charm 02/12/2026).
const faces: [string, string, string, string?][] = [
  ["Playfair Display", "playfair-display-vietnamese-700-normal.woff2", "700"],
  ["Playfair Display", "playfair-display-latin-700-normal.woff2", "700"],
  ["Playfair Display", "playfair-display-latin-ext-700-normal.woff2", "700"],
  ["Be Vietnam Pro", "be-vietnam-pro-vietnamese-500-normal.woff2", "500"],
  ["Be Vietnam Pro", "be-vietnam-pro-latin-500-normal.woff2", "500"],
  ["Be Vietnam Pro", "be-vietnam-pro-vietnamese-700-normal.woff2", "700"],
  ["Be Vietnam Pro", "be-vietnam-pro-latin-700-normal.woff2", "700"],
];

export const fontsReady = Promise.all(
  faces.map(([family, file, weight, style]) =>
    loadFont({ family, url: staticFile(`fonts/${file}`), weight, style: style ?? "normal" }),
  ),
);
