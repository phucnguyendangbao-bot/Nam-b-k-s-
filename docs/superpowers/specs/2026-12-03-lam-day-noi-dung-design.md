# Làm dày nội dung và thêm bài — thiết kế (03/12/2026)

## Ý định
Chủ dự án: "làm dày nội dung thêm bài". Trả lời câu hỏi ngày 03/12: làm **cả hai** (bài mới + làm dày bài cũ); ưu tiên **Tín ngưỡng & tang lễ**, **Truyền thuyết & chuyện kể**, **Người Khmer, Hoa, Chăm**; **đăng luôn, ghi rõ tự duyệt** theo ủy quyền của chủ dự án (như đợt 09/11).

Trang có 55 hồ sơ, lệch: Địa danh 11, Tiếng nói 10, Di sản 9; Tang lễ 0, Truyền thuyết 0, Tín ngưỡng 1, Khmer 2.

## Mục tiêu
- 12 hồ sơ mới, mỗi bài 7–10 mục, khoảng 1.200–2.000 chữ, mỗi mục có nguồn đọc được, có nhãn loại thông tin.
- 8 hồ sơ cũ mỏng nhất (không tính mục từ phương ngữ) được viết dày thêm: thêm mục, thêm nguồn, giữ id và đường dẫn.

## Không làm / anti-goals
- Không sửa các gói đã duyệt trong `data/release/` (mỗi gói khóa bằng mã băm). Thêm **một gói mới** `published-2026-12-03-*` + bản phê duyệt riêng, theo đúng cơ chế lớp của `lib/reviewed-release.ts`.
- Không bịa nguồn, số liệu, trích dẫn, năm tháng, tên người. Nguồn nào không đọc được toàn văn thì ghi rõ. Không chép nguyên đoạn; trích dẫn trực tiếp dưới 15 chữ và ít.
- Không trình bày truyền thuyết như sự thật lịch sử; tách nhãn `legend` / `folk_belief` / `documented_history`.
- Không ngôn từ phán xét tôn giáo, dân tộc; viết trung tính, nêu cách các cộng đồng tự gọi.
- Không thêm ảnh trong đợt này (ảnh theo mục làm đợt sau, qua `lib/dossier-photos.ts`).

## Danh sách
**Bài mới** (id `NBS-D3-*`):
1. Tín ngưỡng thờ Neak Tà / Ông Tà của người Khmer và người Việt Nam Bộ — `tin_nguong`
2. Tục thờ cá Ông và lễ Nghinh Ông vùng biển Nam Bộ (Cần Giờ, Vũng Tàu) — `tin_nguong`
3. Lăng Ông Bà Chiểu: thờ Tả quân Lê Văn Duyệt — `tin_nguong`
4. Tang lễ người Việt miền Tây: quàn, đưa, mả trong vườn và đờn ca đám — `tang_le`
5. Ông Đạo Dừa: con người lịch sử và lớp chuyện kể — `truyen_thuyet`
6. Bác Ba Phi: truyện kể phóng đại vùng U Minh — `truyen_thuyet`
7. Gò Tháp: Thiên Hộ Dương, Đốc Binh Kiều và lớp truyền thuyết quanh một khu di tích — `truyen_thuyet`
8. Núi Bà Đen: các truyền thuyết về Lý Thị Thiên Hương và bà Đen — `truyen_thuyet`
9. Lễ dâng y Kathina (Kathen) trong chùa Khmer Nam Bộ — `khmer`
10. Tháng chay Ramadan của người Chăm An Giang — `phong_tuc` (cộng đồng `cham`)
11. Miếu Thiên Hậu Chợ Lớn (hội quán Tuệ Thành) — `tin_nguong` (cộng đồng `hoa`)
12. Minh Hương: người Hoa đến sớm và Minh Hương Gia Thạnh đường — `phong_tuc` (cộng đồng `hoa`)

**Làm dày**: NBS-CD-GAO-TRANG, NBS-KY-YEN-BINH-THUY, E004, NBS-TUCNGU-22, NBS-NHA-CO-CAI-CUONG, E002, NBS-CD-KINH-XANG, NBS-CD-MO-DAT.

## Cách làm (approaches)
1. **Agent nghiên cứu theo lô, ghi JSON đúng khuôn gói phát hành; người làm kiểm định dạng, đối chiếu ngẫu nhiên nguồn, đóng gói, duyệt theo ủy quyền (chọn).** Giống đợt 05/11 đã chạy được.
2. Viết bài trực tiếp trong phiên chính. Chậm, ngữ cảnh đầy; không chọn.
3. Để bản nháp chờ duyệt. Chủ dự án đã chọn đăng luôn; không chọn.

## Kỹ thuật (người làm tự quyết)
- Gói `data/release/published-2026-12-03-chuyen-ke.json` + `publication-approval-2026-12-03-chuyen-ke.json`, thêm làm lớp cuối trong `lib/reviewed-release.ts`. Bản phê duyệt: `authority: owner_delegation`, `reviewer: "Claude — source review"`, `reviewed_at: "2026-12-03"`, lời ủy quyền trích câu của chủ dự án.
- Mã nguồn mới tiền tố `DP-d3-<chủ đề>-<n>`; nguồn đã có thì dùng lại mã cũ.
- Thêm nhãn chủ đề `worship`, `legend`, `funeral` (đã có), `buddhist_rite`, `islam`, `chinese_community` vào `topics` trong `lib/editorial-model.ts` khi cần.
- Bài mới gắn vào chương câu chuyện phù hợp trong `lib/story.ts` (Mùa hội / Nếp nhà / Tiếng nói và lời ca) để có Bài trước/Bài tiếp theo.
- Kiểm tra: `canReleaseArticle` (đã chạy lúc nạp), test mới đếm 12 bài mới + 8 bài làm dày có số mục và nguồn tăng; `tests/*.test.mjs`, `ui_checks.py`, build.

## Brief cho agent
`docs/superpowers/specs/2026-12-03-lam-day-noi-dung-brief.md`.
