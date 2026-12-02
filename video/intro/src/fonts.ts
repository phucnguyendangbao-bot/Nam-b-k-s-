import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Ba họ chữ của site Nam Bộ Ký Sự (giấy phép OFL), nạp đủ bộ chữ Việt.
const faces: [string, string, string, string?][] = [
  ["Charm", "charm-vietnamese-700-normal.woff2", "700"],
  ["Charm", "charm-latin-700-normal.woff2", "700"],
  ["Newsreader", "newsreader-vietnamese-400-italic.woff2", "400", "italic"],
  ["Newsreader", "newsreader-latin-400-italic.woff2", "400", "italic"],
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
