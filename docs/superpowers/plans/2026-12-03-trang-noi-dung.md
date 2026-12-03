# Trang hồ sơ gọn hơn — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Người đọc vào bài nhanh hơn và đọc liền mạch trên trang `/ho-so/...`, không mất phạm vi, nhãn và nguồn.

**Architecture:** Sửa tại chỗ `components/collections.tsx` (bố cục trang hồ sơ), `components/interactive/foldable.tsx` (ngưỡng gập), CSS muộn trong `app/design/atlas.css`. Không đụng `data/`, `lib/editorial-bundle.json`.

**Tech Stack:** Next.js app router, React, CSS thuần, Playwright (`tests/ui_checks.py`).

**Spec:** `docs/superpowers/specs/2026-12-03-trang-noi-dung-design.md`

## Global Constraints
- Màu và phông theo skill dự án `nam-bo-ky-su-web`; không thêm màu mới.
- Không bỏ chữ nào của ghi chú phạm vi khỏi trang (chỉ thu gọn, bấm để xem đủ).
- Nguồn từng mục vẫn ghi tên (tên ngắn), không chỉ số hay mã.
- Kiểm tra cũ trong `tests/ui_checks.py` và `tests/*.test.mjs` vẫn đạt.

## Review Focus
- Hồ sơ không có `scope_note` → không có thẻ phạm vi rỗng; "Bài này gồm" vẫn hiện.
- Mục có mã nguồn không khớp danh sách → vẫn hiện "Nguồn chưa khớp" (giữ trường hợp `is-missing`).
- Liên kết `#muc-n` từ mục lục tới mục đang gập → mục mở ra (sự kiện `nx-unfold` giữ nguyên).
- Không JavaScript → ghi chú phạm vi vẫn đọc được (dùng `<details>` gốc), mục không gập.
- Điện thoại 390 → không tràn ngang (`overflow_390` vẫn đạt).

---

### Task 1: Kiểm tra mới (đỏ trước)
**Files:** Modify `tests/ui_checks.py`
- [ ] **Step 1:** Thêm `dossier_lead_compact`: trên `/ho-so/gio-tien-thuong-va-gio-chinh-e008` ở 1440, số phần tử con hiện ra giữa ảnh mở đầu (`.dossier-visual`/`.nb-dossier-cover`) và `#muc-1` trong `.dossier-main` (trừ `.toc-mobile` ẩn) ≤ 2; `#ho-so-tri-thuc` nằm sau `#muc-<cuối>`.
- [ ] **Step 2:** Thêm `dossier_few_folds`: cùng trang, `.nx-fold-btn` ≤ 2.
- [ ] **Step 3:** Thêm `section_sources_inline`: mọi `.section-sources a` có chữ khớp `^\[\d+\] .+` và số đó bằng vị trí (1-based) của `#nguon-<id>` mà nó trỏ tới; không còn `.section-sources .jr-cite`.
- [ ] **Step 4:** Chạy `python3 tests/ui_checks.py dossier_lead_compact dossier_few_folds section_sources_inline` → cả ba FAIL.

### Task 2: Thẻ phạm vi + dời hồ sơ tri thức
**Files:** Modify `components/collections.tsx` (khối `.dossier-lead`, vị trí `<KnowledgeContext>`), `app/design/atlas.css`
- [ ] **Step 1:** Thay `.dossier-scope` + `.dossier-mix` bằng một `<details className="dossier-scope">`: `<summary>` gồm nhãn "Phạm vi bài viết", câu đầu của `scope_note` (`.scope-lede`, CSS cắt 2 dòng, ẩn khi mở), chữ "Xem đủ"; thân là toàn văn `scope_note`; "Bài này gồm" + `EvidenceMix` đặt trong thẻ, dưới summary, luôn hiện. Không có `scope_note` thì chỉ hiện dòng "Bài này gồm" như cũ.
- [ ] **Step 2:** Dời `<KnowledgeContext article={c} />` xuống ngay trước `<section id="nguon-tham-khao">`.
- [ ] **Step 3:** Chạy `dossier_lead_compact` → PASS.

### Task 3: Gập ít hơn
**Files:** Modify `components/interactive/foldable.tsx`
- [ ] **Step 1:** Đổi điều kiện gập thành `el.scrollHeight >= limit * 3.2` (hằng `FOLD_FROM = 3.2`, chú thích lý do: trung vị một mục 139 chữ).
- [ ] **Step 2:** Chạy `dossier_few_folds` → PASS.

### Task 4: Nguồn một dòng, chú thích ảnh
**Files:** Modify `components/collections.tsx` (`.section-sources`, `DossierVisual`, `SectionFigure`), `app/design/atlas.css`
- [ ] **Step 1:** `.section-sources`: "Nguồn:" rồi các liên kết `[n] tênNgắn` cách nhau " · ", `n` = chỉ số trong `citations` + 1, `title` = tên đầy đủ + mã; mã không khớp → `<span className="is-missing">[?] Nguồn chưa khớp</span>`. CSS: chữ 13px `--f-ui`, màu `--c-ink-muted`, liên kết gạch chân mảnh.
- [ ] **Step 2:** Ghi công ảnh: nếu `caption` đã chứa `author` thì chỉ còn liên kết giấy phép.
- [ ] **Step 3:** Chạy `section_sources_inline` → PASS.

### Task 5: Kiểm tra toàn bộ, xem ảnh chụp, deploy
- [ ] **Step 1:** `npx tsc --noEmit -p .`, `npx eslint` các tệp đã sửa, `node --experimental-strip-types --test tests/*.test.mjs`, `python3 tests/ui_checks.py` → tất cả PASS.
- [ ] **Step 2:** Chụp `/ho-so/gio-tien-thuong-va-gio-chinh-e008` và `/ho-so/man-e031` ở 1440 và 390, tự xem; một agent độc lập rà diff.
- [ ] **Step 3:** Commit (kèm dòng ghi công phiên), push `main`, chép tệp sang máy (CRLF cho tệp chữ), chờ Vercel `success`.
