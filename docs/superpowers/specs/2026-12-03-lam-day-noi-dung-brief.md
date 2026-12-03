# Brief cho agent nghiên cứu — đợt 03/12/2026

Bạn viết hồ sơ văn hóa Nam Bộ cho web "Nam Bộ Ký Sự" (tiếng Việt). Mỗi hồ sơ là một bài có nguồn, đọc được, nói rõ đâu là tư liệu, đâu là truyền thuyết, đâu là chỗ chưa rõ. Thiết kế đợt: `docs/superpowers/specs/2026-12-03-lam-day-noi-dung-design.md`.

## Quy tắc bắt buộc
1. **Chỉ viết điều bạn đã đọc trong nguồn mở được** (WebSearch/WebFetch, hoặc công cụ Exa nếu có). Không viết từ trí nhớ. Mỗi câu khẳng định phải lần được về một nguồn trong `sourceIds` của mục đó.
2. **Không bịa**: không bịa tên người, năm, số liệu, tên sách, trích dẫn, URL. URL phải là trang bạn đã mở được. Nguồn chỉ đọc qua lời dẫn của nguồn khác thì ghi rõ trong `source_version`/`consulted_extent` và trong lời văn ("theo X dẫn lại…").
3. **Không chép**: diễn đạt lại bằng lời mới. Trích nguyên văn chỉ khi cần (dưới 15 chữ, mỗi nguồn tối đa một lần), trừ ca dao/câu đối/lời dân gian ngắn mà nguồn ghi (ghi đúng như nguồn).
4. **Tách lớp**: truyền thuyết, giai thoại, quan niệm dân gian không được viết như sự thật lịch sử. Khi các nguồn lệch nhau (năm, tên, con số), nêu cả hai và nói lệch ở đâu.
5. **Trung tính** với tôn giáo, dân tộc; dùng cách gọi cộng đồng tự gọi (vd Khmer, Chăm, Hoa; "người Việt" cho Kinh).
6. Ưu tiên nguồn: bài nghiên cứu, tạp chí khoa học, trang cơ quan văn hóa/bảo tàng/UNESCO, sách số hóa, báo lớn (Tuổi Trẻ, Thanh Niên, Sài Gòn Giải Phóng, Người Lao Động, VnExpress, Nhân Dân, Báo Cần Thơ, báo tỉnh), Wikipedia chỉ để định hướng và ghi đúng là `encyclopedia`. Tối thiểu **4 nguồn khác nhau** mỗi bài, ít nhất 2 không phải Wikipedia.
7. Nếu không đủ nguồn để viết một bài cho trung thực, **viết ngắn lại và nói rõ khoảng trống**, hoặc báo lại "không đủ nguồn" — đừng độn.

## Đầu ra
Mỗi hồ sơ một tệp `/home/claude/research/out/<ID>.json`:
```json
{ "article": { ... }, "sources": [ ... ], "notes": "ghi chú cho người duyệt: nguồn nào đọc được toàn văn, chỗ nào nghi ngờ" }
```
Xem mẫu đầy đủ, đúng khuôn: `/home/claude/research/ref/E008.json` (hồ sơ Đám giỗ đã đăng). Làm y hệt cấu trúc đó.

### `article`
- `id`: theo danh sách được giao. `slug`: chữ thường không dấu nối gạch, ngắn (vd `tho-ong-ta-neak-ta`). Bài làm dày: **giữ nguyên id và slug cũ** (lấy từ tệp tham chiếu; nếu tệp cũ không có `slug` thì bỏ trường này).
- `title`: tiêu đề có ý, kiểu "X: điều gì làm nó đáng đọc" (xem các tiêu đề hiện có). `category`, `kind`, `topic`, `historical_area`, `community`: theo danh sách giao.
- `summary` = `introduction`: 2–3 câu nói bài trả lời điều gì.
- `sections`: **7–10 mục** (bài làm dày: giữ các mục cũ đúng/chỉnh lời nếu cần, thêm ít nhất 3 mục mới), mỗi mục `{heading, kind, text, sourceIds}`; `text` 120–260 chữ, một đoạn; `kind` một trong: `documented_history`, `observed_practice`, `folk_belief`, `hypothesis`, `explanation`, `editorial_note`, `legend`, `anecdote`, `community_memory`. Nên có một mục cuối "Điều còn để ngỏ" (`editorial_note`).
- `body`: các mục nối lại dạng `## heading\n\ntext\n\n...`.
- `scope_note`: 50–120 chữ: dựa trên những nguồn nào, giới hạn gì, chưa có gì.
- `classification`: `"source_supported"`.
- `claims`: **một claim cho mỗi nguồn được dùng**: `{source_id, statement (nguồn xác nhận điều gì, lời mới), locator (mục/đoạn/trang trong nguồn), kind ("historical_interpretation"|"observed_practice"|"definition"|"folk_account"|"date"), review_status: "accepted", reviewer: "Claude — source review", checked_at: "2026-12-03"}`.
- `knowledge`: như mẫu. `primary_domain`/`secondary_domains` ∈ `lich-su-khao-co, phong-tuc-doi-song, tin-nguong-ton-giao, phuong-ngu-nam-bo, van-hoc-nghe-thuat, dia-danh, am-thuc, lang-nghe-sinh-ke, kien-truc-khong-gian-song, le-hoi, nhan-vat-ky-uc, dia-ly-sinh-thai`; `regions` ∈ `dong-nam-bo, tay-nam-bo, lien-vung`; `communities` ∈ `kinh, khmer, hoa, cham, khac`; `aliases` chỉ khi có nguồn; `historical_places: []`, `current_admin: null`; `origin_section`/`change_section` = chỉ số mục (0-based) nói về nguồn gốc / thay đổi, nếu có.
- `answers`: đủ 7 khóa `what, when_where, community, origins, changes, unknowns, related`, mỗi khóa `{state: supported|partial|unknown, text, source_ids}`.
- `media: []`, `publication_status: "published"`, `review_status: "verified"`, `rights_review_status: "cleared"`, `publish_approval: true`, `reviewed_at: "2026-12-03"`, `rights_basis`: "Lời văn biên soạn mới, diễn giải và dẫn đúng vị trí trong nguồn đọc ngày 03/12/2026; không sao chép toàn văn, bảng hay ảnh của nguồn."

### `sources`
Mỗi nguồn: `{id, name, url, publisher (tác giả + nơi đăng + ngày nếu có), source_type, source_version ("Đọc 03/12/2026; …"), license_reported ("copyright_unspecified" nếu không ghi), rights ("Chỉ diễn giải bằng lời mới…"), consulted_extent ("full_article"|"excerpt"|"secondary_citation"), review_status: "accepted", checked_at: "2026-12-03"}`.
- `id` mới: `DP-d3-<tiền tố lô>-<số>` (tiền tố được giao, vd `DP-d3-tin-01`). Nếu nguồn đã có trong kho (danh sách mã tại `/home/claude/research/ref/_existing_source_ids.json`, nội dung trong các tệp `ref/*.json`) thì dùng lại mã cũ và chép nguyên bản ghi nguồn cũ.

## Văn phong
Tiếng Việt chuẩn, câu ngắn, cụ thể, có tên người nói và năm. Mỗi mục mở bằng điều quan trọng nhất. Không sáo ngữ ("đậm đà bản sắc", "nét đẹp văn hóa"), không cảm thán. Ghi "hồ sơ không đoán" khi chưa có nguồn.

## Báo lại
Khi xong, báo: danh sách tệp đã ghi; mỗi bài số mục, số nguồn, số chữ; nguồn nào chỉ đọc gián tiếp; điều gì bạn không chắc.
