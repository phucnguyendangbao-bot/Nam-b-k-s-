// Chép ảnh và phông cần cho video từ thư mục public của site sang public/ của dự án video,
// rồi tổng hợp nhạc nền. Ảnh và ghi công giống hệt trên web (lib/story.ts và hồ sơ).
import { mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const site = new URL('../../../public/', import.meta.url);
const here = new URL('../public/', import.meta.url);
const media = ['story-cu-lao-dung-nasa-iss.webp', 'den-tho-nguyen-huu-canh-btdn.webp', 'story-cho-noi-cai-rang-astesana.webp',
  'story-nha-co-binh-thuy-daae.webp', 'story-chua-doi-soc-trang-mai-lan.webp', 'tuc-ngu-huynh-tinh-cua-trang-6.jpg', 'story-kenh-my-tho-esin-ustun.webp'];
const fonts = ['charm-vietnamese-700-normal.woff2', 'charm-latin-700-normal.woff2', 'newsreader-vietnamese-400-italic.woff2', 'newsreader-latin-400-italic.woff2',
  'be-vietnam-pro-vietnamese-500-normal.woff2', 'be-vietnam-pro-latin-500-normal.woff2', 'be-vietnam-pro-vietnamese-700-normal.woff2', 'be-vietnam-pro-latin-700-normal.woff2'];
mkdirSync(new URL('media/', here), { recursive: true });
mkdirSync(new URL('fonts/', here), { recursive: true });
for (const f of media) copyFileSync(new URL(`media/${f}`, site), new URL(`media/${f}`, here));
for (const f of fonts) copyFileSync(new URL(`fonts/${f}`, site), new URL(`fonts/${f}`, here));
// Nhà cổ Bình Thủy: dùng bản gốc 3072×2304 (Daaé, phạm vi công cộng) trong asset-research, nét hơn bản 2400 px của web.
copyFileSync(new URL('../../../../asset-research/binh-thuy-house-daae-original.jpg', import.meta.url), new URL('media/binh-thuy-house-daae-original.jpg', here));
// Nhạc: 12,6 giây; nhịp chuyển cảnh mỗi 1,4 giây; hợp âm cuối lúc tên web hiện ra.
execFileSync('python3', [new URL('music.py', import.meta.url).pathname, '12.6', '1.4,2.8,4.2,5.6,7.0,8.4', '8.85', new URL('music.wav', here).pathname], { stdio: 'inherit' });
