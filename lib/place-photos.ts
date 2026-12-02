import { storyImages, type StoryImage } from './story';

/**
 * Ảnh đúng nơi, đã có giấy phép trong kho, cho hồ sơ chưa gắn ảnh riêng.
 * Chỉ thêm khi ảnh chụp chính địa điểm của hồ sơ; ảnh bối cảnh không vào đây.
 */
const own: Record<string, StoryImage> = {
  'chua-doi-mahatup-kien-truc-nam-tong-khmer': storyImages.hoi,
};

export const placeImage = (slug: string): StoryImage | undefined => own[slug];

export const placePhotos: Record<string, { src: string; alt: string; credit: string; href?: string }> = Object.fromEntries(
  Object.entries(own).map(([slug, img]) => [slug, { src: img.url, alt: img.alt, credit: `${img.author} · ${img.license_name}`, href: img.source_url }]),
);
