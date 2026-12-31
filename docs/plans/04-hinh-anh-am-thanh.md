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
| Ô nền | 48 × 48 điểm ảnh, ứng với 16 × 16 đơn vị trong code |
| Vật thể | 4 điểm ảnh cho mỗi đơn vị, tức 64 điểm ảnh cho một ô |
| Nhân vật | Khung 104 × 120, người cao 100, điểm neo ở giữa chân |
| Cây trồng | 64 × 56, điểm neo ở cạnh dưới |
| Biểu tượng vật phẩm | 64 × 64 |
| Nhà | Theo tỷ lệ với nhân vật, xem mục "Phong cách chung" |
| Định dạng | PNG nền trong suốt, gộp thành sprite sheet |
| Màu | Lấy từ `src/render/tokens/`, xem mục "Phong cách chung" |
| Nguồn sáng | Từ trên bên trái, thống nhất mọi hình |

Khi gộp tileset, chừa 1 đến 2 pixel lặp lại quanh mỗi ô để tránh bị lẫn màu ô bên cạnh.

## Danh sách hình cho v1

| Nhóm | Số lượng | Ghi chú |
|---|---|---|
| Nhân vật đi | 24 khung | 3 hướng × 8 khung, hướng trái lật từ hướng phải. Thêm mỗi hướng một dáng đứng và một dáng chớp mắt |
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

## Phong cách chung

Tranh vẽ tay mềm và sáng: tán lá là từng cụm lá nhỏ, cỏ loang như màu nước, bóng đổ nhòe. Chỉ học cách vẽ từ bản phác tham khảo, bố cục từng map vẫn là của game này. Mọi map theo các quy tắc sau:

1. **Nền yên tĩnh.** Nền chỉ có mảng màu nhạt và ít chi tiết, để nhân vật và vật phẩm nổi lên. Chi tiết dồn vào điểm mốc.
2. **Ít thứ chuyển động cùng lúc.** Mỗi màn hình có một chuyển động chính (ở nông trại là cối xay), phần còn lại chậm và nhỏ.
3. **Viền nhẹ, theo màu vật.** Cây, cỏ, hoa không có viền. Công trình và đồ vật có viền mảnh, là màu đậm của chính vật đó, không dùng đen tuyền.
4. **Nắng từ trên bên trái.** Mặt trái sáng và ấm, mặt phải tối và ngả xanh tím, bóng đổ xiên sang phải, mép nhòe, màu xanh lục lam.
5. **Màu chuyển mềm.** Dùng nhiều nấc màu gần nhau, không cắt thành vài mảng rõ ranh giới. Mép đường, ruộng, nước có cỏ mọc lấn ra.
6. **Có khối.** Công trình có phần nhô ra, mặt sáng, mặt tối và bóng đổ của phần này lên phần kia.

### Tỷ lệ: lấy nhân vật làm chuẩn

Nhân vật rộng 1 ô, cao khoảng 1,5 ô kể cả mũ. Mọi thứ khác tính theo số lần chiều cao nhân vật. Con số nằm trong `src/render/tokens/scale.ts`.

| Vật | So với chiều cao nhân vật |
|---|---|
| Gà | 0,5 |
| Hàng rào, ngang hông | 0,6 |
| Kiện cỏ khô | 0,7 |
| Bụi cây, hòm thư | 0,8 |
| Bò | 0,9 |
| Biển chỉ đường | 0,95 |
| Chong chóng | 1,05 |
| Cửa ra vào | 1,25 |
| Bảng tin | 1,35 |
| Cột đèn | 1,7 |
| Cửa chuồng lớn | 1,8 |
| Giếng | 1,9 |
| Trụ gió | 2,4 |
| Cây anh đào, lá đỏ, sồi, thông | 3,2 đến 4,2 |
| Chuồng gà | Khoảng 3 |
| Chuồng lớn | Khoảng 5 |
| Nhà ở nông trại | Khoảng 5,8 |
| Nhà ở làng | 5,2 đến 5,7 |
| Cối xay gió ở nông trại | Khoảng 6,7 |
| Cối xay gió lớn ở làng | Khoảng 10 |

Một ô đất trồng đúng một cây. Đường mòn rộng khoảng 1,6 ô, đường lớn 2,5 ô.

### Bố cục map

- Map mở ra xung quanh bằng rừng, sông, đồng cỏ, không quây rào quanh mép. Rào chỉ dùng cho khu trồng trọt và chăn nuôi.
- Đường và sông uốn cong, không kẻ thẳng.
- Mỗi lối sang map khác có đường dẫn tới tận mép. Lối ra nằm gần chỗ rẽ thì có biển chỉ đường.

### Token

Token là các giá trị dùng chung, nằm trong `src/render/tokens/`. Bảng màu chính xác ở đó, tài liệu này không chép lại.

| File | Giữ gì |
|---|---|
| `scale.ts` | Độ nét khi vẽ, chiều cao nhân vật và chiều cao mọi vật |
| `ground.ts` | Màu cỏ, đường, ruộng, sân, đồng cỏ, đá lát, nước, theo mùa |
| `materials.ts` | Gỗ, tường, đá, mái ngói, kính, vải, gỗ sơn, sắt, tuyết |
| `person.ts`, `clothes.ts` | Màu da, tóc, mắt và màu vải của quần áo |
| `plants.ts` | Màu lá, hoa, lau, lá súng theo mùa |
| `crops.ts` | Màu từng loại cây trồng |
| `animals.ts` | Màu vật nuôi |
| `spirits.ts` | Màu riêng của bốn tinh linh gió |
| `light.ts` | Bóng đổ, ánh nắng phủ lên công trình, bóng mây, ánh nước, màu viền ngoài màn hình |
| `motion.ts` | Tốc độ gió, cối xay, mây, ánh nước |
| `detail.ts` | Độ tương phản của nền, độ mềm của mép, mật độ cỏ, hoa, sỏi, cỡ lá, độ dày viền |

Các hàm vẽ dùng chung và cách thêm map, vật thể, vật phẩm nằm trong `06-bo-quy-chuan-hinh-anh.md`.

Viết thẳng mã màu ngoài thư mục này thì `npm run lint` báo lỗi. Các vật thể chưa vẽ lại theo phong cách mới được miễn,
danh sách nằm ở `NOT_YET_RESTYLED` trong `eslint.config.js`. Vẽ lại xong vật nào thì xoá vật đó khỏi danh sách.

### Không khí từng mùa

| Mùa | Màu chính | Cảm giác |
|---|---|---|
| Xuân | Xanh non ngả vàng, hoa nhiều màu | Tươi, nhiều hoa |
| Hạ | Xanh đậm, nắng vàng | Rực, đầy sức sống |
| Thu | Vàng cam, lá đỏ | Ấm |
| Đông | Trắng ngả xanh lam | Lạnh, yên tĩnh |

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
