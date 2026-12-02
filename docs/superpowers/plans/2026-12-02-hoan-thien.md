# Hoàn thiện Nam Bộ Ký Sự — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa web về một hệ màu và một hệ chữ, mọi thẻ có ảnh thật, hành trình có chú thích nguồn rõ, trang chủ gọn hơn, rồi ghi quy tắc thành skill dự án.

**Architecture:** Đổi giá trị token ở một chỗ (`app/design/heritage.css :root`, `scenes` trong `components/home.tsx`) thay vì viết lại từng khối; ảnh bối cảnh dùng `lib/context-photos.ts` đã có; kiểm tra bằng một tệp Playwright chạy trên dev server.

**Tech Stack:** Next.js (bản trong repo, đọc `node_modules/next/dist/docs/` trước khi đụng API), CSS thuần trong `app/design/*.css`, Python Playwright + Chrome hệ thống, Remotion 4 trong `video/intro`.

**Spec:** `docs/superpowers/specs/2026-12-02-hoan-thien-design.md`

## Global Constraints
- Không sửa `data/`, `lib/editorial-bundle.json`; không bịa nguồn, ảnh, tọa độ.
- Ảnh không đúng nơi luôn mang nhãn "Ảnh bối cảnh" và ghi công riêng.
- Phông: Playfair Display (tiêu đề), Literata (chữ đọc), Be Vietnam Pro (giao diện). Không chữ viết tay, không nghiêng cho lời dẫn.
- Màu cấm ở nền khối lớn sau khi xong: `#24467A`, `#1F3A66`, `#172B4D`, `#3B2F5C`, `#2D548E`.
- Chuyển động: chỉ opacity/transform, có `prefers-reduced-motion`.
- Cổng trước mỗi commit: `npx tsc --noEmit -p .`, `npx eslint <tệp đổi>`, `python3 tests/ui_checks.py` (các kiểm tra của task đó PASS).
- Mỗi task: commit + push `main`, chép tệp đổi sang `E:\Nam bộ ký sự\web` (văn bản CRLF, nhị phân giữ nguyên).
- Commit kết thúc bằng hai dòng ghi công của phiên.

## Review Focus
1. Điện thoại 390px: không trang nào tràn ngang (`scrollWidth <= 390`) — kiểm `overflow_390` trong Task 1 cho 8 trang.
2. Chế độ giảm chuyển động: trang chủ không còn animation đang chạy — kiểm `reduced_motion_home` (Task 3).
3. Thẻ chưa có ảnh và ảnh bối cảnh trùng ảnh chương trên cùng trang chủ — kiểm `home_no_dup_images` (Task 3).
4. Nguồn của một mục trong hành trình không có trong danh sách nguồn của chặng — chip vẫn hiện tên "Nguồn chưa khớp" thay vì biến mất (Task 4, `journey_citations_named`).
5. Chữ trắng trên nền mới đủ tương phản (≥ 4.5:1) ở dải chương tối — kiểm `dark_band_contrast` (Task 2).

---

### Task 1: Bộ kiểm tra giao diện

**Files:**
- Create: `tests/ui_checks.py`

**Interfaces:**
- Produces: `python3 tests/ui_checks.py [check ...]` — chạy trên `http://localhost:3100` (biến `BASE`), in `PASS name` / `FAIL name: lý do`, exit 1 nếu có FAIL. Mỗi check là một hàm `check_<name>(browser) -> None` raise `AssertionError`.

- [ ] **Step 1:** Viết các check (đều fail hoặc pass tùy hiện trạng): `overflow_390` (8 trang: `/`, `/ban-do`, `/hanh-trinh`, `/chuyen-muc/nep-xua`, `/lich-le-hoi`, `/hoi-dap`, `/ho-so/man-e031`, `/ho-so/rung-tram-tra-su-kenh-bao-ngan-va-sinh-canh-tinh-bien`), `no_banned_colors` (computed `background-color` của mọi `section, .ch, .sx, .bento *, .nx-timeline, .mx *, .jr-hero, .journey-hero` trên `/`, `/hanh-trinh`, một hành trình, một hồ sơ — không khớp danh sách cấm), `cards_have_images` (mọi `.nb-story-card, .ch-entry, .journey-card` có `img`), `home_height` (`document.body.scrollHeight` ở 1440 ≤ 11500), `journey_citations_named` (mọi `.jr-citations a` có chữ không khớp `^[A-Za-z]{1,4}-[\w-]+ ↗$`), `dark_band_contrast`, `home_no_dup_images`, `reduced_motion_home`.
- [ ] **Step 2:** Chạy `python3 tests/ui_checks.py` — ghi lại các FAIL hiện tại (dự kiến: `no_banned_colors`, `cards_have_images`, `home_height`, `journey_citations_named`).
- [ ] **Step 3:** Commit.

### Task 2: Một bảng màu

**Files:**
- Modify: `app/design/heritage.css:180-225` (khối `:root` bảng màu và khối nền tối dùng `#24467A`)
- Modify: `components/home.tsx:58-65` (`scenes`)
- Modify: `app/design/backdrop.css:10` (`--indigo`, `--lily`)

- [ ] **Step 1:** Chạy `python3 tests/ui_checks.py no_banned_colors dark_band_contrast` — FAIL.
- [ ] **Step 2:** Đặt giá trị theo spec: `--c-deep: #2A1E16; --c-deep-2: #1E1510; --c-tone-river: #2E5E55; --c-ev-fact: #2E5E55`; nền tối đang là `#24467A`/`#2D548E` → `#2E3B36`/`#3A4A44`; `scenes`: nuoc `#EEF1EC`, dau-vet `#2E3B36`, ben-song `#F6EEDF`, nep-nha `#6E2C14`, mua-hoi `#F5E8E0`, tieng-noi `#3A2A22`; backdrop `--indigo: #2E5E55; --lily: #7A5A4A`.
- [ ] **Step 3:** Chạy lại hai check — PASS; chụp trang chủ, hồ sơ, hành trình, bản đồ (1440 + 390) và tự xem.
- [ ] **Step 4:** Commit, push, chép sang máy.

### Task 3: Trang chủ gọn và đủ ảnh

**Files:**
- Modify: `components/home.tsx` (`ChapterEntry`, vòng `story.map`)
- Modify: `app/design/home.css` (cỡ `.ch-media`, `.ch-tide`, khoảng cách chương)

**Interfaces:**
- Consumes: `contextPhoto(id: string, category?: string | null): ContextPhoto` từ `lib/context-photos.ts`.

- [ ] **Step 1:** Chạy `cards_have_images home_height home_no_dup_images reduced_motion_home` — ghi FAIL.
- [ ] **Step 2:** `ChapterEntry` nhận thêm `ctx?: ContextPhoto`; thẻ không có ảnh riêng dùng ảnh bối cảnh chưa dùng trên trang (bỏ qua ảnh trong `usedImages`; hết ảnh thì giữ số lớn), kèm `.nb-ctx-badge` và dòng ghi công "Ảnh bối cảnh, không chụp riêng cho hồ sơ".
- [ ] **Step 3:** Giảm chiều cao: ảnh chương tối đa `min(56vh, 520px)`, dải chuyển cảnh 204px → 120px, padding chương theo `--s-12` → `--s-10`; đo lại, lặp tới khi `home_height` PASS.
- [ ] **Step 4:** Chạy bốn check — PASS; đo giật khung trang chủ 1440 (≤ 11 khung rớt như mốc cũ).
- [ ] **Step 5:** Commit, push, chép.

### Task 4: Hành trình có chú thích rõ

**Files:**
- Modify: `components/interactive/journey-reader.tsx` (aside `.jr-context`, mục `.jr-fold`, `.jr-citations`)
- Modify: `components/journey-pages.tsx` (đưa thêm `evidence` mỗi mục nếu đã có trong dữ liệu, `sources` kèm `kind` nếu có)
- Modify: `app/design/atlas.css` (kiểu chip nguồn mới)

- [ ] **Step 1:** Chạy `journey_citations_named` — FAIL.
- [ ] **Step 2:** Chip nguồn: `{tên nguồn rút gọn ≤ 48 ký tự} ↗`, `title` là tên đầy đủ, mã nguồn chuyển vào chữ nhỏ; nguồn không khớp hiện "Nguồn chưa khớp ({id})".
- [ ] **Step 3:** Hai mục đầu mở sẵn (`open={index < 2}`); nhãn loại mục dùng màu nhãn bằng chứng như hồ sơ.
- [ ] **Step 4:** Aside thay câu chung bằng "Chặng này dựa vào N nguồn · {đếm theo loại mục}" và dòng "Còn bỏ ngỏ" lấy từ mục loại giả thuyết/ghi chú (không viết thêm câu mới).
- [ ] **Step 5:** Check PASS; chụp một hành trình 1440 + 390; commit, push, chép.

### Task 5: Nhãn trùng và hydration

**Files:**
- Modify: `lib/catalog.ts` (phụ đề trùng tên menu)
- Modify: tệp gây cảnh báo hydration (xác định bằng console dev: thông báo "data-loaded" hoặc thuộc tính lệch)

- [ ] **Step 1:** Ghi lại thông báo hydration từ console (Playwright `page.on('console')` trên `/`).
- [ ] **Step 2:** Sửa nguồn lệch (giá trị phụ thuộc client chuyển vào `useEffect` hoặc `suppressHydrationWarning` chỉ trên phần tử đó, có ghi lý do).
- [ ] **Step 3:** Đổi phụ đề trùng thành câu mô tả ngắn.
- [ ] **Step 4:** Console sạch lỗi hydration trên 4 trang; commit, push, chép.

### Task 6: Intro dùng Playfair

**Files:**
- Modify: `video/intro/src/fonts.ts`, `video/intro/src/Scene.tsx`, `video/intro/src/Finale.tsx` (họ chữ)
- Modify: `public/media/intro/*` (render lại bằng `video/intro/scripts/web.sh`)

- [ ] **Step 1:** Đổi phông sang Playfair Display (tệp woff2 trong `public/fonts`), kiểm cỡ chữ không tràn ở 1920×1080 và 1080×1920 bằng still frame 60, 200, 330.
- [ ] **Step 2:** Render (`--browser-executable=/usr/bin/google-chrome --concurrency=2`), chạy `scripts/web.sh`, xem 6 khung hình.
- [ ] **Step 3:** Commit, push, chép (nhị phân giữ nguyên).

### Task 7: Skill dự án

- [ ] **Step 1:** Soạn skill `nam-bo-ky-su-web` (theo superpowers:writing-skills): khi nào dùng; hệ màu/chữ/chuyển động; luật ảnh thật & ảnh bối cảnh; luật dữ liệu; cổng kiểm tra (`tests/ui_checks.py`); quy trình deploy + chép sang máy.
- [ ] **Step 2:** Đề xuất bằng `propose_skills` để chủ dự án lưu.

### Task 8: Phản biện và hoàn tất

- [ ] **Step 1:** Agent mới (chưa thấy quá trình làm) rà toàn web theo spec + `ui-design-review:ui-review`, trả danh sách lỗi theo mức.
- [ ] **Step 2:** Sửa lỗi mức cao/vừa; chạy toàn bộ `tests/ui_checks.py` — PASS.
- [ ] **Step 3:** Đợi Vercel báo thành công cho commit cuối; báo cáo cho chủ dự án kèm câu hỏi để dành (phân loại, quyền Wikimedia).
