# Hình ảnh và âm thanh

## Cách làm: ba lượt

1. **Ô màu** (bước 1 đến 3): không cần hình nào.
2. **Hình tạm** (từ bước 4): dùng bộ asset có sẵn, hoặc tự vẽ thật nhanh.
3. **Hình chính thức** (từ bước 5): thay dần từng nhóm. Nhóm nào người chơi nhìn nhiều nhất thì thay trước:
   nhân vật, đất và cây trồng, rồi mới đến nhà cửa và đồ trang trí.

Code gọi hình bằng tên (`mustard_greens_2`), không gọi bằng đường dẫn. Nhờ vậy thay hình không phải sửa code.

## Quy cách

| Thứ | Quy cách |
|---|---|
| Ô nền | 16 × 16 |
| Nhân vật | 16 × 24, điểm neo ở giữa chân |
| Cây trồng | 16 × 16, cây cao thì 16 × 32, điểm neo ở cạnh dưới |
| Biểu tượng vật phẩm | 16 × 16 |
| Nhà | Bội số của 16 |
| Định dạng | PNG nền trong suốt, gộp thành sprite sheet |
| Màu | Một bảng khoảng 32 màu cho cả game |
| Nguồn sáng | Từ trên bên trái, thống nhất mọi hình |

Khi gộp tileset, chừa 1 đến 2 pixel lặp lại quanh mỗi ô để tránh bị lẫn màu ô bên cạnh.

## Danh sách hình cho v1

| Nhóm | Số lượng | Ghi chú |
|---|---|---|
| Nhân vật đi | 16 khung | 4 hướng × 4 khung. Hướng trái có thể lật từ hướng phải, còn 12 khung |
| Nhân vật dùng cuốc, bình tưới | 16 khung | 2 dụng cụ × 4 hướng × 2 khung |
| Đất cuốc | 2 ô | Khô và ướt. Viền tự nối để sau v1 |
| Cây trồng | 32 hình | 8 loại × 4 giai đoạn |
| Cây héo | 1 hình | Dùng chung |
| Vật phẩm | 18 biểu tượng | 8 nông sản, 8 gói hạt, 2 dụng cụ |
| Nền cỏ, đường, nước, bờ | Khoảng 30 ô | Vẽ cho mùa xuân trước |
| Biến thể mùa | 3 bộ | Đổi màu từ bộ mùa xuân, riêng mùa đông vẽ thêm tuyết |
| Vật thể | Khoảng 10 | Nhà, giường, thùng bán, hàng rào, cây to, cửa hàng, bảng tin |
| Chủ cửa hàng | 2 khung | Đứng yên, thở nhẹ |
| Hạt hiệu ứng | 5 hình | Cánh hoa, lá, giọt mưa, bông tuyết, đất bắn |

## Màu gợi ý cho từng mùa

Dùng ngay ở giai đoạn ô màu để thấy bốn mùa khác nhau.

| Mùa | Cỏ | Tán cây | Điểm nhấn | Cảm giác |
|---|---|---|---|---|
| Xuân | `#7EC850` | `#F2A7C3` | `#FFF1A8` | Tươi, nhiều hoa |
| Hạ | `#4FA83D` | `#2F7D32` | `#FFD23F` | Rực, xanh đậm |
| Thu | `#C9A24B` | `#D9622B` | `#8C3B2A` | Ấm, vàng cam |
| Đông | `#E6EEF5` | `#9DB4C0` | `#4A6FA5` | Lạnh, yên tĩnh |

Đất khô `#A0703C`, đất ướt `#6B4423`, nước `#4A90C2`, đường `#D8B878`.
Hàng rào `#8A5A2B`, tường nhà `#E8D5B0`, mái nhà `#B5483A`, thân cây `#6E4A2A`.

## Công cụ

| Việc | Công cụ |
|---|---|
| Vẽ pixel art và animation | Aseprite (trả phí), LibreSprite hoặc Piskel (miễn phí) |
| Vẽ bản đồ | Tiled |
| Tạo hiệu ứng âm thanh 8-bit | jsfxr, chạy trên trình duyệt |
| Tìm asset | itch.io, OpenGameArt, Kenney |

## Giấy phép

Repo công khai nghĩa là ai cũng tải được file hình của bạn, nên cần cẩn thận hơn so với game chỉ phát hành bản build.

- [ ] Đọc giấy phép của **từng** bộ asset. Nhiều bộ miễn phí cho dùng trong game nhưng cấm chia sẻ lại file gốc.
- [ ] Ưu tiên CC0 cho repo công khai. CC-BY dùng được nhưng phải ghi tên tác giả.
- [ ] Bộ nào cấm chia sẻ lại thì không commit, thêm vào `.gitignore` và ghi trong README cách tự tải.
- [ ] Ghi nguồn vào `CREDITS.md`: tên bộ, tác giả, link, giấy phép.
- [ ] Không lấy hình, nhạc, tên hay nhân vật từ các game khác.

## Âm thanh (sau bước 7)

| Nhóm | Cần có |
|---|---|
| Hành động | Cuốc, tưới, gieo, thu hoạch, bán hàng |
| Giao diện | Mở và đóng cửa sổ, chọn ô, không làm được |
| Môi trường | Mưa, tiếng chim ban ngày, tiếng dế ban đêm |
| Nhạc | Mỗi mùa một bài lặp lại |

Trình duyệt chặn âm thanh cho đến khi người chơi bấm phím hoặc chuột lần đầu, nên bật nhạc sau nút "Chơi".
