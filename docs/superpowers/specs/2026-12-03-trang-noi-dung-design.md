# Trang hồ sơ dễ đọc hơn — thiết kế ngắn (03/12/2026)

## Ý định
Chủ dự án: "plan lần này là về cải thiện các trang nội dung", rồi "làm" (giao cho người làm tự quyết). Trang nội dung = trang hồ sơ `/ho-so/...` (55 bài). Mục tiêu: người đọc vào bài nhanh hơn, đọc liền mạch, ít thứ chen ngang, nhưng không mất phần trung thực (phạm vi, nhãn, nguồn).

## Hiện trạng (rà 03/12, 1440 và 390)
- Trước mục 01 có năm khối: lời mở, ảnh, "Phạm vi bài viết" (trung vị 88 chữ, dài nhất 150), "Bài này gồm", "Hồ sơ tri thức · Phạm vi và điều còn bỏ ngỏ".
- Mục được gập khi cao hơn 13 em; trung vị một mục 139 chữ nên gần như mục nào cũng gập (bài đám giỗ: 5/9 nút "Đọc tiếp").
- Mỗi mục kết bằng một hàng ô nguồn có viền kèm mã (bài đám giỗ: 20 ô). Trên điện thoại mỗi ô chiếm một dòng.
- Chú thích ảnh mở đầu lặp tên tác giả hai lần.
- Đã kiểm tra lại: bố cục máy tính có cột mục lục bên phải (không trống); nút "Đến nội dung chính" ẩn đúng — hai nhận xét trước là do ảnh chụp cả trang, bỏ.

## Cách làm (approaches)
1. **Gọn lại tại chỗ (chọn).** Giữ cấu trúc bài; thu phần mở đầu thành một thẻ, bỏ gập với mục vừa, đổi ô nguồn thành một dòng chữ có số. Ít rủi ro, không đụng dữ liệu.
2. Dựng lại trang hồ sơ theo kiểu tạp chí (ảnh tràn, cột rộng, ghi chú lề). Đẹp hơn nhưng phải làm lại CSS nhiều trang, dễ vỡ các kiểm tra đã có; để đợt sau nếu chủ dự án muốn.
3. Chỉ sửa CSS (thu nhỏ ô nguồn, giảm khoảng cách). Rẻ nhưng không bớt được số khối và số lần bấm.

## Thiết kế (người làm tự quyết, ghi lại để phản biện)
- **Phần mở đầu một thẻ "Phạm vi bài viết":** dòng tóm tắt hiện sẵn (câu đầu của ghi chú phạm vi, cắt 2 dòng) + "Bài này gồm" trên cùng thẻ; bấm "Xem đủ" mở toàn văn. Không bỏ chữ nào khỏi trang.
- **"Hồ sơ tri thức · Phạm vi và điều còn bỏ ngỏ"** dời xuống sau mục cuối, trước "Nguồn tham khảo" (là phần tra cứu, không phải lối vào bài).
- **Gập mục:** chỉ gập khi lời văn cao hơn ~3,2 lần mức gập hiện tại (≈ trên 280 chữ trên máy tính); điện thoại vẫn gập mục rất dài.
- **Nguồn từng mục:** một dòng chữ nhỏ "Nguồn: [1] Tên ngắn · [3] Tên ngắn", số khớp thứ tự trong "Nguồn tham khảo", mã nguồn chuyển vào `title`. Vẫn ghi tên nguồn (theo quy ước của skill dự án), bỏ viền ô và mã.
- **Chú thích ảnh:** khi chú thích đã có tên tác giả thì dòng ghi công chỉ còn giấy phép.
- Không đổi màu, phông, dữ liệu; không đụng trang hành trình.

## Không làm
Không viết thêm nội dung, không thêm ảnh mới trong đợt này, không đổi cách gắn nhãn tư liệu.

## Kiểm tra
`ui_checks.py` thêm: `dossier_lead_compact` (≤ 2 khối giữa ảnh mở đầu và mục 01 trên trang đám giỗ), `dossier_few_folds` (≤ 2 nút "Đọc tiếp" trên trang đám giỗ ở 1440), `section_sources_inline` (nguồn mục có số khớp danh sách). Các kiểm tra cũ giữ nguyên.
