import { coverImagesSync } from './static-data';
import { categories } from './catalog';
import { chapters, storyImages, type StoryImage } from './story';
import { dossierCover, dossierPhotos, photoLabel, textOnly, type DossierPhoto } from './dossier-photos';

/**
 * Ảnh bối cảnh cho hồ sơ chưa có ảnh đúng nội dung được cấp quyền.
 * Chọn từ ảnh đã có giấy phép của cùng chương (ảnh chương + ảnh bìa các hồ sơ trong chương),
 * nếu không thì của cùng chuyên mục; luôn được hiển thị kèm nhãn "Ảnh bối cảnh", không thay ảnh tư liệu.
 */
export type ContextPhoto = { url: string; alt: string; caption: string; author: string; license_name: string; source_url: string; position?: string; chapter?: { n: number; name: string };
  /** Có khi ảnh được chọn riêng cho hồ sơ (lib/dossier-photos): ảnh tư liệu đúng nơi, hoặc ảnh minh họa đúng loại việc ở nơi khác. */
  kind?: DossierPhoto['kind']; place?: string };

const fromDossier = (p: DossierPhoto): ContextPhoto => ({ url: p.url, alt: p.alt, caption: p.caption, author: p.author, license_name: p.license_name, source_url: p.source_url, position: p.position, kind: p.kind, place: p.place });

/** Nhãn trên ảnh: "Ảnh tư liệu", "Ảnh minh họa" hoặc "Ảnh bối cảnh". */
export const contextLabel = (p: Pick<ContextPhoto, 'kind'>) => photoLabel(p.kind);
/** Phần mở đầu câu ghi công (trước tên tác giả), nói rõ ảnh là gì. */
export function contextLead(p: Pick<ContextPhoto, 'kind' | 'place'>): string {
  if (p.kind === 'tu-lieu') return 'Ảnh: ';
  if (p.kind === 'minh-hoa') return `Ảnh minh họa${p.place ? ` (${p.place})` : ''}, không chụp cho hồ sơ này: `;
  return 'Ảnh bối cảnh, không chụp riêng cho hồ sơ: ';
}

const fromStory = (img: StoryImage): ContextPhoto => ({ url: img.url, alt: img.alt, caption: img.caption, author: img.author, license_name: img.license_name, source_url: img.source_url, position: img.position });
const fromMedia = (m: Record<string, unknown>): ContextPhoto => ({ url: String(m.url), alt: String(m.caption ?? ''), caption: String(m.caption ?? ''), author: String(m.author ?? ''), license_name: String(m.license_name ?? ''), source_url: String(m.source_url ?? '') });

const hash = (s: string) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const uniq = (list: ContextPhoto[]) => list.filter((p, i) => list.findIndex(q => q.url === p.url) === i);

let byChapter: Map<number, ContextPhoto[]> | null = null;
let byCollection: Map<string, ContextPhoto[]> | null = null;
function pools() {
  if (byChapter && byCollection) return { byChapter, byCollection };
  const covers = coverImagesSync();
  byChapter = new Map(chapters.map(ch => [ch.n, uniq([
    fromStory(ch.image ?? storyImages.prologue),
    ...covers.filter(m => ch.ids.includes(String(m.content_id))).map(fromMedia),
  ])]));
  // Chương Tiếng nói (lời ăn tiếng nói, ca dao) mượn thêm ảnh đời sống bến sông của chương Bến sông: đủ ảnh khác nhau cho các mục từ.
  const words = chapters.find(c => c.slug === 'tieng-noi'), river = chapters.find(c => c.slug === 'ben-song');
  if (words && river) byChapter.set(words.n, uniq([...(byChapter.get(words.n) ?? []), ...(byChapter.get(river.n) ?? []).filter(p => !/banh|mon-|am-thuc/i.test(p.url))]));
  byCollection = new Map(categories.map(cat => [cat.slug, uniq(covers.filter(m => (cat.types as readonly string[]).includes(String(m.category))).map(fromMedia))]));
  return { byChapter, byCollection };
}

export function contextPhoto(id: string, category?: string | null): ContextPhoto {
  const own = dossierCover(id);
  const { byChapter, byCollection } = pools();
  const ch = chapters.find(c => c.ids.includes(id));
  const col = categories.find(c => (c.types as readonly string[]).includes(String(category ?? '')));
  const pool = (ch && byChapter.get(ch.n)?.length ? byChapter.get(ch.n)! : col && byCollection.get(col.slug)?.length ? byCollection.get(col.slug)! : [fromStory(storyImages.prologue)]);
  // Trong một chương, các hồ sơ chưa có ảnh lần lượt nhận ảnh khác nhau, để các thẻ cạnh nhau không lặp một ảnh.
  if (own) return { ...fromDossier(own), chapter: ch ? { n: ch.n, name: ch.name } : undefined };
  const covered = new Set([...coverImagesSync().map(m => String(m.content_id)), ...Object.keys(dossierPhotos).filter(k => dossierPhotos[k].cover)]);
  const slot = ch ? ch.ids.filter(x => !covered.has(x)).indexOf(id) : -1;
  const pick = pool[(slot >= 0 ? slot : hash(id)) % pool.length];
  return { ...pick, chapter: ch ? { n: ch.n, name: ch.name } : undefined };
}

/** Ảnh bối cảnh đầu tiên chưa có trong `used` (trang chủ không lặp ảnh); hết thì trả undefined để dùng thẻ chữ. */
export function freshContextPhoto(id: string, category: string | null | undefined, used: Set<string>, prefer?: Set<string>): ContextPhoto | undefined {
  const { byChapter } = pools();
  const ch = chapters.find(c => c.ids.includes(id));
  // Ảnh chọn riêng cho hồ sơ đi trước, nếu chưa dùng trên trang.
  const own = dossierCover(id);
  if (textOnly(id)) return undefined;
  if (own && !used.has(own.url)) return { ...fromDossier(own), chapter: ch ? { n: ch.n, name: ch.name } : undefined };
  // Chỉ lấy trong cùng chương: ảnh chuyên mục khác chương dễ lạc đề (đàn kìm cạnh rừng tràm).
  if (!ch) return undefined;
  const pool = byChapter.get(ch.n) ?? [];
  const first = contextPhoto(id, category);
  const ok = (p: ContextPhoto) => !used.has(p.url) && pool.some(q => q.url === p.url);
  const order = [first, ...pool];
  const pick = order.find(p => ok(p) && !prefer?.has(p.url)) ?? order.find(ok);
  return pick && { ...pick, chapter: ch ? { n: ch.n, name: ch.name } : undefined };
}

/**
 * Vài ảnh bối cảnh khác nhau cho phần thân một hồ sơ (xen giữa các mục), bắt đầu sau ảnh đầu trang của hồ sơ,
 * bỏ các ảnh đã có trên trang (`exclude`). Lấy trong chương; hồ sơ ngoài chương thì lấy trong chuyên mục.
 */
export function contextPhotoSet(id: string, category: string | null | undefined, n: number, exclude: Set<string>): ContextPhoto[] {
  if (n <= 0) return [];
  const { byChapter, byCollection } = pools();
  const ch = chapters.find(c => c.ids.includes(id));
  const col = categories.find(c => (c.types as readonly string[]).includes(String(category ?? '')));
  // Có chương thì chỉ lấy ảnh trong chương (ảnh chuyên mục khác chương dễ lạc đề: đàn nguyệt cạnh rừng tràm).
  const pool = ch ? byChapter.get(ch.n) ?? [] : col ? byCollection.get(col.slug) ?? [] : [];
  if (!pool.length) return [];
  const first = contextPhoto(id, category);
  const start = Math.max(0, pool.findIndex(p => p.url === first.url));
  const out: ContextPhoto[] = [];
  for (let i = 1; i <= pool.length && out.length < n; i++) {
    const p = pool[(start + i) % pool.length];
    if (!exclude.has(p.url)) { out.push({ ...p, chapter: ch ? { n: ch.n, name: ch.name } : undefined }); exclude.add(p.url); }
  }
  return out;
}
