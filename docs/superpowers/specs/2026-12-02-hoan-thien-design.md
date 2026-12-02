# Hoàn thiện Nam Bộ Ký Sự — thiết kế (02/12/2026)

## Ý định
Chủ dự án yêu cầu: "sửa tất cả đến khi hoàn thiện; quyết định lớn thì hỏi, còn lại tự quyết định tốt nhất; dùng agent khác để phản biện". Mục tiêu là một trang di sản đọc được, nhìn đồng bộ, mở nội dung nào cũng có hình, và mọi chú thích nói rõ dựa vào đâu.

## Hiện trạng (rà 02/12/2026, máy tính 1440 và điện thoại 390)
- Màu: hồ sơ, bản đồ, phông đã sang mực nâu ấm (Playfair Display + Literata + Be Vietnam Pro). Còn lệch: dải chương trang chủ `#24467A` (chàm), `#7A3424`, `#3B2F5C` (tím); `--c-deep` `#1F3A66` (navy) dùng cho khối lĩnh vực, bản đồ thu nhỏ, dòng thời gian, flip card, thanh tiến độ; đầu trang hành trình `--c-deep-2` xanh rêu.
- Trang chủ dài ~15.400px máy tính, ~15.500px điện thoại.
- Thẻ trang chủ (`ch-entry`) chưa có ảnh vẫn hiện số lớn ("1.3"); thẻ hành trình chưa có ảnh để trống.
- Hành trình đọc: nguồn hiện mã trần (`DP-dat-24 ↗`), phần lớn mục gập, aside là câu chung chung.
- Nhãn trùng ("Nếp xưa" vừa là tên menu vừa là phụ đề); cảnh báo hydration trong dev.
- Video intro còn phông Charm.

## Mục tiêu
1. Một bảng màu: mực nâu, giấy, gạch son; một màu nước (xanh rêu đất) cho nước/sông; không navy, không tím.
2. Trang chủ ≤ 9.000px máy tính: mỗi chương giữ đầu chương, ảnh, tối đa 3 thẻ, một liên kết "Đọc cả chương".
3. Mọi thẻ nội dung có ảnh thật (ảnh đúng nơi, nếu không thì ảnh bối cảnh có nhãn) — kể cả thẻ trang chủ và thẻ hành trình.
4. Hành trình: nguồn hiện tên và loại bằng chứng, hai mục đầu mở sẵn, aside nói chặng này dựa vào bao nhiêu nguồn, loại gì, còn gì bỏ ngỏ (lấy từ dữ liệu đã duyệt).
5. Dọn nhãn trùng, sửa hydration, render lại intro bằng Playfair.
6. Ghi quy tắc dự án thành một skill để lần sau giữ đồng bộ.

## Không làm (non-goals)
- Không sửa `data/` hay `lib/editorial-bundle.json`; không bịa nội dung, nguồn, tọa độ.
- Không gộp 7 cách phân loại thành một (đổi kiến trúc thông tin là quyết định lớn — để hỏi riêng).
- Không tải ảnh mới khi chưa mở quyền Wikimedia.

## Anti-goals
- Ảnh nơi khác trình bày như ảnh của hồ sơ.
- Đẹp hơn nhưng chậm hơn (giữ mức giật khung đã đạt: trang chủ 1440 ≤ 11 khung rớt).
- Chữ khó đọc trở lại (không chữ viết tay, không nghiêng cho lời dẫn).

## Cách làm (approaches)
- A. Đổi giá trị token ở một chỗ (`heritage.css :root`, `scenes` trong `home.tsx`) — **chọn**: ít đụng, mọi chỗ dùng token tự đổi theo.
- B. Viết lại từng khối CSS — nhiều rủi ro lệch, bỏ.
- C. Bỏ hẳn màu chương — mất nhịp đọc theo chương, bỏ.

## Quyết định của người làm (ghi rõ để phản biện)
- Màu nước `#2E5E55` (đã có trong tokens.css làm `--c-tone-river`) thay chàm; `--c-deep` → `#2A1E16` (mực), `--c-deep-2` → `#1E1510`.
- Dải chương: nước `#EEF1EC`, dấu vết `#2E3B36` (rêu đậm), bến sông `#F6EEDF`, nếp nhà `#6E2C14` (gạch đậm), mùa hội `#F5E8E0`, tiếng nói `#3A2A22` (nâu mực).
- Nhãn bằng chứng: chỉ đổi "có tư liệu" từ chàm `#24467A` sang rêu `#2E5E55`; giữ màu giả thuyết, truyền thống kể (tím nhạt là mã nghĩa người đọc đã quen ở chú giải), ghi chú biên tập.
- Trang chủ: giữ cả 6 chương (là xương sống câu chuyện), bỏ băng chuyền thứ hai trong chương, tối đa 3 thẻ/chương.
- Câu hỏi để dành cho chủ dự án: gộp phân loại; mở quyền Wikimedia.

## Cập nhật sau phản biện và trả lời của chủ dự án (02/12/2026, 23:00)
Chủ dự án chọn:
- Phân loại: **giữ cả ba** (6 chương, 6 chuyên mục, 12 lĩnh vực), ghi rõ vai trò: "Đọc theo chương", "Chuyên mục", "Tra theo lĩnh vực".
- Tour bản đồ còn nháp: **vẫn hiện, chuyển xuống cuối** trang Hành trình; hành trình đọc đã duyệt lên đầu.
- Trang chủ: **gọn vừa**, giữ đủ các phần, thu khoảng cách, ảnh, dải sóng. Mục tiêu chiều cao ≤ 13.500px ở 1440×900 (gọn vừa, ~12%) (đo sau khi phông tải xong và đã cuộn hết).

Nhận từ phản biện (người làm tự quyết):
- Bảng màu: sửa ở `heritage.css :root` và bỏ giá trị xung đột trong `tokens.css`; đổi cả sắc nhạt (`*-soft`, `--c-on-deep-soft`), gradient `#2B4E86`, lớp phủ `rgba(16,28,52)`, bóng `rgba(23,43,77)`, nền chuyển trang `#172B4D`, `#1d3f39`; tối đa 2 dải chương tối (Dấu vết rêu `#2E3B36`, Nếp nhà gạch `#7A3424`), Tiếng nói chuyển sáng.
- Nhãn bằng chứng tách khỏi màu chương: có tư liệu rêu `#3D5A40`, truyền thống kể mận ấm `#6B4A5E`, ghi chú xám ấm `#6B5E52`; giữ hình dạng ● ◆ ✦ □.
- Sửa tương phản ô "Cả 12 lĩnh vực"; nhãn bản đồ thu nhỏ dùng tên ngắn.
- Nguồn trên trang hồ sơ cũng hiện tên, không chỉ mã.
- Trang hành trình đọc: ảnh đầu trang cố định là ảnh bìa hành trình; ảnh từng chặng nằm trong bài (không lặp).
- Trang chủ: ảnh bối cảnh chỉ dùng ảnh chưa xuất hiện trên trang; hết ảnh thì thẻ chữ được thiết kế (`data-typographic`).
- Bộ kiểm tra: màu cấm kiểm bằng quét mã nguồn; chiều cao đo sau `document.fonts.ready`; chú thích nguồn kiểm mọi chặng và trang hồ sơ; tương phản dùng nhiều cặp chữ/nền hơn.
- Không đẩy bảng màu dở dang: gộp các thay đổi màu vào một lần đẩy.

## Sau rà soát cuối (agent độc lập, 02/12/2026)
- Ảnh bối cảnh trang chủ: ưu tiên ảnh chưa xuất hiện trên trang; khi hết thì cho phép ảnh đã có ở chương khác (không lặp trong cùng chương), vì chủ dự án yêu cầu "dùng ảnh thật" cho mọi thẻ. Lưới thẻ chuyên mục: không lặp ảnh, ảnh trùng thì thẻ chữ.
- Chương Tiếng nói mượn ảnh đời sống bến sông (trừ ảnh món ăn) cho mục từ.
- Thẻ trang chủ giữ thứ tự số; bỏ hiệu ứng ảnh chương theo cuộn; "Giải thích theo nguồn" dùng sắc ghi chú, chấm rỗng.
