# Tổng quan dự án

Game nông trại 2D bốn mùa, chạy trên trình duyệt, viết bằng TypeScript, PixiJS và Svelte.
Thế giới mở nhẹ nhàng, xoay quanh gió và chút cổ tích. Ý tưởng, câu chuyện, bản đồ và luật chơi nằm trong [docs/game](../game/README.md).
Tên game và tên repo là `seedwind`.

## Mục tiêu

1. Học PixiJS, Svelte và cách tổ chức code game, tự tay viết phần lớn code.
2. Có một repo khác hẳn các dự án Shopify và React.
3. Có link chơi được ngay từ bước 1, rồi lớn dần theo từng bước.

## Bản đầu tiên (v1) gồm những gì

| Có trong v1 | Để sau v1 |
|---|---|
| Nông Trại, Đồi Gió, Làng có cửa hàng | Rừng Lá Đỏ, Bờ Biển, Thung Lũng Hoa, Núi Tuyết |
| Đi lại, cuốc, gieo, tưới, thu hoạch | Thu thập và kết hợp vật phẩm, câu cá, nuôi gia cầm, gia súc và cá (map đã chừa sẵn khu) |
| 4 mùa, mỗi mùa 7 ngày, 2 loại cây | Lễ hội, sự kiện theo mùa |
| Thời gian trong ngày, thể lực, ngủ qua ngày | Nâng cấp dụng cụ, mở rộng nhà |
| Trời nắng và trời mưa (tuyết vào mùa đông) | Gió theo hướng, gió mang vật phẩm tới vườn |
| Lưu game trên trình duyệt | Tài khoản, lưu trên server, nhiều người chơi |
| Chủ cửa hàng, bà kể chuyện, thợ mộc, đứng yên một chỗ và có vài câu thoại mỗi mùa | Ba dân làng còn lại, lịch sinh hoạt, tình bạn, nhiệm vụ |
| Tiền, mua bán, mục tiêu 2.000 xu (làm cuối cùng, ở bước 7) | Giá lên xuống, chợ phiên |

Khi nảy ra ý tưởng mới, ghi vào mục "Kho ý tưởng" ở cuối file này rồi làm tiếp bước đang dở.

## Công nghệ

Phiên bản ngày 28/12/2026. Gói đã có trong repo thì ghi bản đang cài, gói chưa có thì ghi bản tra trên npm.

| Việc | Dùng gì | Phiên bản | Thêm từ bước |
|---|---|---|---|
| Chạy công cụ | Node | 26 | có sẵn, ghi trong `.nvmrc` |
| Ngôn ngữ | TypeScript | 6.0.3 | có sẵn |
| Dev server và build | Vite | 8.4.6 | có sẵn |
| Vẽ hình | pixi.js | 8.24.0 | có sẵn |
| Test luật chơi | Vitest | 5.1.2 | có sẵn |
| Giao diện | Svelte | 5.63.0 | có sẵn, dùng từ 4 |
| Ghép Svelte vào Vite | @sveltejs/vite-plugin-svelte | 7.4.0 | có sẵn |
| Kiểm tra kiểu file Svelte | svelte-check | 4.8.2 | có sẵn |
| Vẽ bản đồ | Tiled (phần mềm cài trên máy) | bản mới nhất | 6 |
| Âm thanh | @pixi/sound | 6.2.0 | sau bước 7 |

Giữ TypeScript ở 6.0.x, chưa lên 7: `typescript-eslint` 8.77.0 chỉ hỗ trợ TypeScript dưới 6.1.
Dùng Node 26, không dùng Node 25: Vitest 5 không hỗ trợ Node 25. Mở terminal mới thì chạy `nvm use` trước.

Hai thư viện này **chưa cần**, chỉ thêm khi gặp đúng vấn đề:

- `@pixi/tilemap`: khi bản đồ quá lớn và vẽ từng sprite bị chậm.
- `pixi-viewport`: khi cần kéo, phóng to bằng chuột. Camera đi theo nhân vật nên tự viết để học.

> Nhiều bài hướng dẫn PixiJS trên mạng viết cho bản 7 trở về trước. Thấy `new Application({...})`
> có tham số, `app.view` hoặc `beginFill` thì đó là cách viết cũ. Cách viết của bản 8 nằm trong
> file `03-lo-trinh.md`, bước 1.

> Tương tự với Svelte: `export let`, `$:` và `on:click` là cách viết của bản 4. Bản 5 dùng
> `$props()`, `$derived` và `onclick`.

**Phân vai:** PixiJS vẽ thế giới game, Svelte vẽ giao diện, TypeScript thuần giữ luật chơi.
Repo tạo từ mẫu Svelte nên Svelte đã cài sẵn, nhưng bước 1 đến 3 chưa dùng đến.

## Nguyên tắc làm việc

1. **Mỗi bước phải chơi được.** Không để repo ở trạng thái hỏng qua nhiều ngày.
2. **Luật chơi riêng, phần vẽ riêng.** Thư mục `core/` không bao giờ import `pixi.js` hay `svelte`.
3. **Ô màu trước, hình đẹp sau.** Chưa vui với ô màu thì hình đẹp cũng không cứu được.
4. **Nội dung là dữ liệu.** Thêm một loại cây là thêm một mục dữ liệu, không thêm `if`.
5. **Xong bước nào, commit và gắn tag bước đó** (`step-1`, `step-2`...), kèm một GIF trong README.

## Các file trong bộ kế hoạch

Thư mục này chỉ giữ tài liệu kỹ thuật. Tài liệu game có mục lục riêng ở [docs/game](../game/README.md).

| File | Đọc khi nào |
|---|---|
| `00-tong-quan.md` | Đầu tiên, và mỗi khi muốn thêm tính năng |
| `02-kien-truc.md` | Trước bước 1 đọc phần cấu trúc thư mục và các lớp vẽ, trước bước 2 đọc hết |
| `03-lo-trinh.md` | Hằng ngày, đây là danh sách việc cần làm |
| `04-hinh-anh-am-thanh.md` | Khi bắt đầu thay ô màu bằng hình |
| `06-bo-quy-chuan-hinh-anh.md` | Trước khi vẽ map, vật thể hay vật phẩm mới |

## Những chỗ dễ bỏ dở

| Dấu hiệu | Cách xử lý |
|---|---|
| Vẽ mãi không xong bộ hình | Quay lại ô màu, làm tiếp luật chơi |
| Viết engine tổng quát thay vì làm game | Chỉ tách thành hàm chung khi đã lặp lại lần thứ ba |
| Muốn thêm câu cá khi cây chưa lớn được | Ghi vào kho ý tưởng |
| Sửa một chỗ, hỏng ba chỗ | Viết test cho phần `core/` trước khi sửa tiếp |

## Kho ý tưởng

- Gió thổi hạt sang ô bên cạnh. Phần gió đã chốt nằm trong [06-luat-choi.md](../game/06-luat-choi.md).
- Bù nhìn, chim ăn hạt.
- Cây ra quả nhiều lần, không cần gieo lại.
- Chợ phiên cuối mùa, giá nông sản lên xuống.
- Món ăn và nông sản Việt Nam, Tết là lễ hội mùa đông hoặc mùa xuân.
