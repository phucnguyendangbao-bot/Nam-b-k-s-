# Làm dày nội dung và thêm bài — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 12 hồ sơ mới (tín ngưỡng & tang lễ, truyền thuyết & chuyện kể, Khmer/Hoa/Chăm) và 8 hồ sơ cũ dày hơn, đăng trong một gói duyệt mới.

**Architecture:** Agent nghiên cứu ghi JSON từng hồ sơ vào `/home/claude/research/out/`; script gom thành gói `data/release/published-2026-12-03-chuyen-ke.json`, tính mã băm, ghi bản phê duyệt, thêm lớp cuối trong `lib/reviewed-release.ts`.

**Tech Stack:** Next.js, JSON release layers, Node test runner, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-lam-day-noi-dung-design.md` (+ brief `…-brief.md`)

## Global Constraints
- Không sửa gói cũ trong `data/release/`; chỉ thêm gói mới + bản phê duyệt.
- Mỗi claim: `review_status: accepted`, `reviewer: "Claude — source review"`, `checked_at: "2026-12-03"`; khớp `canReleaseArticle`.
- Bài làm dày giữ id và slug.
- Không ảnh mới.

## Review Focus
- Nguồn trùng mã với kho cũ nhưng khác nội dung → phải dùng nguyên bản ghi cũ (gói sau ghi đè `sources` theo id).
- Slug mới trùng slug cũ → trang hỏng; kiểm tra duy nhất.
- Truyền thuyết viết như sử → đọc mẫu, sửa nhãn `legend`.
- Mục có `sourceIds` không có claim → gói bị từ chối lúc nạp (lỗi build).
- Chương câu chuyện (`lib/story.ts`) thêm id mới → kiểm tra số "Bài x/y" và trang chủ (`home_height`).

---

### Task 1: Nghiên cứu (6 agent song song)
- [ ] Lô A `DP-d3-tin`: Ông Tà/Neak Tà, cá Ông & Nghinh Ông, Lăng Ông Bà Chiểu.
- [ ] Lô B `DP-d3-tang`/`DP-d3-ke`: tang lễ miền Tây, Ông Đạo Dừa, Bác Ba Phi.
- [ ] Lô C `DP-d3-tt`: Gò Tháp, núi Bà Đen, Kathina.
- [ ] Lô D `DP-d3-hc`: Ramadan Chăm An Giang, miếu Thiên Hậu Chợ Lớn, Minh Hương.
- [ ] Lô E `DP-d3-day1`: làm dày NBS-CD-GAO-TRANG, NBS-CD-KINH-XANG, NBS-CD-MO-DAT, NBS-TUCNGU-22.
- [ ] Lô F `DP-d3-day2`: làm dày NBS-KY-YEN-BINH-THUY, E004, E002, NBS-NHA-CO-CAI-CUONG.

### Task 2: Kiểm định dạng và nguồn
**Files:** Create `scripts/release-check.mts` (đọc `/home/claude/research/out/*.json`, kiểm khuôn như `canReleaseArticle`, slug duy nhất, mã nguồn trùng kho cũ phải giống hệt, số chữ/mục).
- [ ] Chạy, sửa lỗi khuôn. Đối chiếu ngẫu nhiên 2 nguồn mỗi bài bằng WebFetch (nguồn có nói điều claim ghi không). Đọc lướt nhãn truyền thuyết.

### Task 3: Đóng gói và nạp
**Files:** Create `data/release/published-2026-12-03-chuyen-ke.json`, `data/release/publication-approval-2026-12-03-chuyen-ke.json`; Modify `lib/reviewed-release.ts`, `lib/editorial-model.ts` (`topics`), `lib/story.ts`; Test `tests/release-2026-12-03.test.mjs`.
- [ ] Test: gói nạp được, có 12 id mới + 8 id làm dày, mỗi bài làm dày có số mục ≥ cũ + 2 và số nguồn ≥ cũ + 2.
- [ ] Ghi gói, `release_payload_sha256 = sha256(JSON.stringify(raw))` như `reviewed-release.ts`; thêm lớp.

### Task 4: Kiểm tra, xem, deploy
- [ ] `tsc`, eslint, `tests/*.test.mjs`, `ui_checks.py`, `next build`.
- [ ] Mở 3 bài mới ở 1440/390.
- [ ] Commit, push, chép sang máy, chờ Vercel.
