import { placePhotos } from './place-photos';
import { contextPhoto, freshContextPhoto } from './context-photos';
import type { JourneyPhoto } from '@/components/interactive/journey-scene';
import type { Row } from './static-data';

/** A dossier photo is documentary; chapter imagery is explicitly labelled as context. */
export function journeyPhoto(row: Row): JourneyPhoto {
  if (row.image_url) return { src: String(row.image_url), alt: String(row.title), credit: `${row.image_author} · ${row.image_license}`, href: row.image_source_url || undefined };
  const own = placePhotos[String(row.slug)];
  if (own) return { src: own.src, alt: own.alt, credit: own.credit, href: own.href };
  // Ảnh bối cảnh lấy từ ảnh có giấy phép của cùng chương/chuyên mục (cùng cách với thẻ và trang hồ sơ), không mặc định một ảnh chung.
  const image = contextPhoto(String(row.id), row.category as string);
  return { src: image.url, alt: image.alt, credit: `${image.caption} ${image.author} · ${image.license_name}`, href: image.source_url, context: true };
}

/** Ảnh cho thẻ hành trình: ưu tiên ảnh tư liệu chưa dùng trên trang, rồi ảnh bối cảnh chưa dùng; ghi lại vào `used`. */
export function freshJourneyPhoto(rows: Row[], used: Set<string>): JourneyPhoto | undefined {
  const own = rows.map(journeyPhoto).find(p => !p.context && !used.has(p.src));
  if (own) { used.add(own.src); return own; }
  for (const row of rows) {
    const ctx = freshContextPhoto(String(row.id), row.category as string, used);
    if (ctx) { used.add(ctx.url); return { src: ctx.url, alt: ctx.alt, credit: `${ctx.caption} ${ctx.author} · ${ctx.license_name}`, href: ctx.source_url, context: true }; }
  }
  return undefined;
}

