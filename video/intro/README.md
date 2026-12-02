# Phim mở đầu Nam Bộ Ký Sự

Dựng bằng [Remotion](https://remotion.dev) từ ảnh thật đã có giấy phép của site. 12,6 giây, 30 khung/giây, hai khổ: ngang 1920×1080 và dọc 1080×1920.

- Sáu cảnh theo sáu chương, lời dẫn là tên chương trên web; nối nhau bằng nhát hòa tan; cảnh cuối là rạch dừa nước Mỹ Tho với tên web.
- Nhạc nền tổng hợp bằng code (`scripts/music.py`): drone ấm, tiếng gảy kiểu đàn tranh trên thang ngũ cung, không dùng nhạc có bản quyền.
- Ghi công ảnh hiện ở góc mỗi cảnh, giống chú thích trên web.

```sh
npm i
npm run assets   # chép ảnh, phông từ ../../public và tổng hợp nhạc
npm run dev      # xem trong Remotion Studio
npm run render   # xuất out/intro-1080.mp4 và out/intro-portrait-1080.mp4
npm run web      # nén bản web vào ../../public/media/intro
```

Thư mục này không nằm trong bản build của site (tsconfig, eslint, .vercelignore đều bỏ qua).
