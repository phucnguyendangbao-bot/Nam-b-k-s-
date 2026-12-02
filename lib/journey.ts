import { placePhotos } from './place-photos';
import { contextLabel, contextPhoto, freshContextPhoto, type ContextPhoto } from './context-photos';
import type { JourneyPhoto } from '@/components/interactive/journey-scene';
import type { Row } from './static-data';

/** A dossier photo is documentary; chapter imagery is explicitly labelled as context. */
export function journeyPhoto(row: Row): JourneyPhoto {
  if (row.image_url) return { src: String(row.image_url), alt: String(row.title), credit: `${row.image_author} · ${row.image_license}`, href: row.image_source_url || undefined };
  const own = placePhotos[String(row.slug)];
  if (own) return { src: own.src, alt: own.alt, credit: own.credit, href: own.href };
  // Ảnh bối cảnh lấy từ ảnh có giấy phép của cùng chương/chuyên mục (cùng cách với thẻ và trang hồ sơ), không mặc định một ảnh chung.
  return fromContext(contextPhoto(String(row.id), row.category as string));
}

/** Ảnh chọn riêng cho hồ sơ: tư liệu thì như ảnh tư liệu; minh họa thì có nhãn và ghi nơi chụp; còn lại là ảnh bối cảnh. */
function fromContext(image: ContextPhoto): JourneyPhoto {
  const base = { src: image.url, alt: image.alt, credit: `${image.caption} ${image.author} · ${image.license_name}`, href: image.source_url };
  if (image.kind === 'tu-lieu') return base;
  if (image.kind === 'minh-hoa') return { ...base, context: true, label: contextLabel(image), note: `Ảnh minh họa${image.place ? ` chụp ở ${image.place}` : ''}, không chụp tại điểm này. ` };
  return { ...base, context: true };
}

/** Ảnh cho thẻ hành trình: ưu tiên ảnh tư liệu chưa dùng trên trang, rồi ảnh bối cảnh chưa dùng; ghi lại vào `used`. */
export function freshJourneyPhoto(rows: Row[], used: Set<string>): JourneyPhoto | undefined {
  const own = rows.map(journeyPhoto).find(p => !p.context && !used.has(p.src));
  if (own) { used.add(own.src); return own; }
  for (const row of rows) {
    const ctx = freshContextPhoto(String(row.id), row.category as string, used);
    if (ctx) { used.add(ctx.url); return fromContext(ctx); }
  }
  return undefined;
}

