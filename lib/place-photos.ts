import { storyImages } from './story';

/**
 * Ảnh đúng nơi, đã có giấy phép trong kho, cho hồ sơ chưa gắn ảnh riêng.
 * Chỉ thêm khi ảnh chụp chính địa điểm của hồ sơ; ảnh bối cảnh không vào đây.
 */
export const placePhotos: Record<string, { src: string; alt: string; credit: string; href?: string }> = {
  'chua-doi-mahatup-kien-truc-nam-tong-khmer': { src: storyImages.hoi.url, alt: storyImages.hoi.alt, credit: `${storyImages.hoi.author} · ${storyImages.hoi.license_name}`, href: storyImages.hoi.source_url },
};
