# Lộ trình 7 bước

> **Đang làm:** thiết kế 3 map đợt 1 (Nông Trại, Đồi Gió, Làng) trong `src/view/`, trước khi làm tiếp bước 1.
> Nông trại:
> - [x] Bố cục 68 × 48, tỷ lệ theo nhân vật, độ nét gấp đôi.
> - [x] Nền, sông, cầu, đường mòn, rừng bao quanh, ba lối ra.
> - [x] Nhà, cối xay gió kèm nhà kho, chuồng gà, chuồng lớn, rào cho từng khu.
> - [x] Cây, bụi, đá, đồ nhỏ, rau mẫu, lá súng và lau sậy.
> - [x] Nhân vật đi lại trên map, camera đi theo.
> - [x] Cách vẽ mềm, theo nét cọ, cho cả bốn mùa.
> - [x] Khớp câu chuyện: cánh cối gỗ cũ, góc của gió, cây lá đỏ phía bắc, bãi cát phía nam, lá trôi trên sông.
> - [x] Chia bốn tầng cao thấp: đồi nhà và cối xay, thềm giữa, tầng ruộng và ao, vũng cát.
> - [x] Vẽ lại nhân vật theo nét mới, có khăn đỏ bay theo gió.
> - [x] Nhân vật nữ và nam, tách riêng người, tóc và từng món đồ để sau này làm thời trang.
> - [x] Bộ đồ thứ hai cho Hội thả diều, có nút đổi để xem thử.
> - [x] Gió là trạng thái chung: bốn mức, bốn hướng, cây cỏ và lá bay theo.
> - [x] Vẽ lại thân cây có cành trong tán, cả cây mờ đi khi che nhân vật.
> - [ ] Vẽ lại bù nhìn, gà, vịt theo nét mới.
> - [x] Nối lại đổi mùa và thời tiết trên map mới, có thanh công cụ để xem thử.
>
> Làng:
> - [x] Nền, quảng trường tròn, năm con đường, suối, cầu, rừng, khung giữ chỗ cho công trình.
> - [x] Triền đồi có vách đá và bậc thang, ruộng lúa mì, hoa văn bốn hướng gió giữa quảng trường.
> - [x] Chong chóng, đèn, luống hoa, giếng, bảng tin.
> - [x] Cối xay gió lớn có chong chóng chỉ hướng trên đỉnh, bốn trụ gió khắc tinh linh.
> - [x] Cửa hàng và bốn nhà dân, mỗi nhà một dáng và một màu mái.
> - [x] Khớp câu chuyện: nền nhà cũ, lối đá vào Phố Cũ, góc của gió, thác Suối Cối, đàn gió, dây cờ, diều mắc cây, bốn mép map đổi dần theo vùng kế bên.
> - [x] Dọn quảng trường: cối xay lùi lên bệ đá riêng, bốn trụ gió đứng đúng hướng, giếng và bảng tin dời ra ngoài.
> - [x] Chia làng thành bốn tầng cao thấp có vách, lối lên và bóng đổ.
> - [ ] Tượng chỉ hướng gió trên mái các nhà.
>
> Thứ tự làm map nằm trong [05-ban-do.md](../game/05-ban-do.md).

Đánh dấu `[x]` khi xong. Mỗi bước có **Xong khi** để biết lúc nào nên dừng và sang bước sau.
Cỡ của bước: S là nhỏ, M là vừa, L là lớn, chỉ để so sánh các bước với nhau.

| Bước | Kết quả | Cỡ |
|---|---|---|
| 1 | Cài đặt, cấu trúc dự án, bối cảnh nông trại, hành động nhân vật | L |
| 2 | Cuốc, gieo, tưới | M |
| 3 | Thời gian, ngủ, cây lớn, thu hoạch | M |
| 4 | Giao diện Svelte, túi đồ, lưu game | L |
| 5 | Bốn mùa và thời tiết | M |
| 6 | Làng, Đồi Gió và chuyển khu vực | L |
| 7 | Tiền tệ, cửa hàng, mục tiêu | M |

**Tiền tệ để đến bước 7.** Trước đó không có tiền, giá, mua hay bán. Hạt giống có sẵn trong tay và gieo không bị trừ.

---

## Bước 1: Nền móng, bối cảnh và hành động nhân vật (L)

**Học:** khởi tạo PixiJS, container, ticker, bàn phím, toạ độ ô và toạ độ pixel, va chạm, camera, chia code theo thư mục.

Bước này dài, nên chia làm bốn phần và commit sau mỗi phần. Chưa có luật trồng trọt: cuốc, tưới, gieo mới chỉ là động tác.

### 1a. Cài đặt

- [x] Tạo dự án `seedwind` từ mẫu Svelte + TypeScript của Vite.
- [x] Cài PixiJS: `npm install pixi.js`.
- [x] Cài Vitest: `npm install -D vitest`.
- [x] Đặt `base: './'` trong `vite.config.ts`, giữ nguyên `plugins: [svelte()]`.
- [x] Xoá code mẫu của Vite và Svelte, kể cả phần `mount(App, ...)` trong `main.ts`.

### 1b. Cấu trúc dự án

- [x] Tạo các thư mục `core/`, `data/`, `render/`, `input/` và `tests/`, chỉ với các file của bước 1 ghi trong `02-kien-truc.md`.
- [ ] Nếu muốn import bằng `@/`, khai báo thêm alias trong `vite.config.ts`. Hiện chỉ `tsconfig.app.json` có.
- [x] Khởi tạo `Application`, canvas chiếm toàn màn hình, nền màu cỏ, thế giới phóng to 3 lần.
- [ ] Đưa lên GitHub, thêm GitHub Actions chạy `npm run lint`, `npm run check`, `npm run build` rồi đăng lên GitHub Pages. Dùng bản Node trong `.nvmrc`.

Khởi tạo theo cách của PixiJS 8. Mẫu này gom hết vào một chỗ để chạy thử, chạy được rồi thì tách ra đúng thư mục:

```ts
import { Application, Container, Graphics, TextureSource } from 'pixi.js';

TextureSource.defaultOptions.scaleMode = 'nearest';

const app = new Application();
await app.init({
  background: '#7EC850',
  resizeTo: window,
  resolution: window.devicePixelRatio, // màn hình Retina không bị mờ
  autoDensity: true,
  roundPixels: true,
});
document.body.appendChild(app.canvas);

const world = new Container();
world.scale.set(3);
app.stage.addChild(world);

const player = new Graphics().rect(0, 0, 16, 16).fill('#ffcc33');
world.addChild(player);

app.ticker.add((ticker) => {
  const dt = Math.min(ticker.deltaMS / 1000, 0.1);
  // phần của bạn: đọc phím, tính hướng, cập nhật player.x và player.y theo dt
});
```

### 1c. Bối cảnh nông trại

- [x] Ghi bản đồ nông trại (nay là 68 × 48) vào `data/areas/farm.ts` theo mục "Bối cảnh nông trại" trong [07-luat-choi-v1.md](../game/07-luat-choi-v1.md).
- [x] Vẽ nền: cỏ, đường, nước, đất trồng. Vẽ sẵn thành một ảnh lớn lúc khởi động, không vẽ lại từng ô mỗi khung hình.
- [x] Vẽ nhà, cây to và hàng rào thành vật thể riêng, không vẽ chung với nền.
- [x] Vật ở dưới màn hình che vật ở trên, dùng `sortableChildren` và `zIndex`.
- [x] Camera đi theo nhân vật, không lộ ra ngoài mép bản đồ.

### 1d. Hành động nhân vật

- [x] Vẽ nhân vật 16 × 25 nhìn được 4 hướng, có dáng đi, dáng đứng thở và bụi chân.
- [x] Ghi lại phím **đang được giữ** bằng một `Set` theo `event.code`. Xoá hết khi cửa sổ mất focus.
- [x] Viết `core/movement.ts`: di chuyển theo `dt`, khoảng 80 pixel gốc mỗi giây, đi chéo không nhanh hơn đi thẳng.
- [x] Va chạm với nước, hàng rào, tường nhà, gốc cây. Hộp va chạm nhỏ hơn hình, chỉ ở chân (10 × 6).
- [ ] Viền sáng ở ô trước mặt nhân vật.
- [ ] Phím 1, 2, 3 chọn cuốc, bình tưới, hạt cải xanh. Space làm động tác của vật đang cầm, E làm động tác nhặt.
- [ ] Đang làm động tác thì đứng yên, xong mới đi tiếp. Thời lượng ghi ở mục "Hành động nhân vật" trong [07-luat-choi-v1.md](../game/07-luat-choi-v1.md).
- [x] Test `movement.ts`: đi chéo đúng tốc độ, không xuyên tường, trượt được dọc tường, không ra ngoài bản đồ.

**Gợi ý:**

- Đi chéo nhanh hơn vì vector (1, 1) dài khoảng 1,41. Chia vector cho độ dài của nó trước khi nhân tốc độ.
- Xử lý va chạm trục X trước, rồi mới đến trục Y. Nhờ vậy nhân vật trượt dọc tường thay vì dính cứng.

**Hay vấp:**

- Quên `await app.init()`. Trang trắng trên GitHub Pages vì quên đặt `base`.
- `npm run build` không kiểm tra kiểu, nên build xong vẫn có thể còn lỗi kiểu mà chỉ `npm run check` mới báo.
- Lẫn lộn pixel gốc với pixel màn hình. Chọn pixel gốc cho mọi thứ trong `core/`, chỉ nhân hệ số phóng ở `world.scale`.
- Bản đồ phóng 3 lần rộng 3264 × 2304. Màn hình lớn hơn thế thì đặt bản đồ vào giữa, vì camera không còn chỗ để đi.
- Giữ phím Space làm động tác chạy liên tục. Chỉ xử lý lần nhấn đầu (`event.repeat` bằng `false`).

**Xong khi:** mở link công khai, đi 8 hướng khắp nông trại không xuyên tường, không kẹt góc, camera dừng ở mép bản đồ,
làm được đủ các động tác, chuyển tab rồi quay lại không bị trôi.

---

## Bước 2: Cuốc, gieo, tưới (M)

**Học:** tách luật chơi khỏi phần vẽ, mô hình hành động và sự kiện, viết test.

- [ ] Mở rộng `types.ts` và `state.ts` theo `02-kien-truc.md`. Lúc này chỉ cần các trường đang dùng.
- [ ] Nối các động tác ở bước 1 với luật chơi: nhấn Space thì gửi hành động `use` cho ô trước mặt.
- [ ] Viết hành động `use` cho từng loại vật đang cầm, trả về danh sách sự kiện. Gieo hạt chưa trừ hạt.
- [ ] Ô không hợp lệ thì trả về `refused` kèm lý do, trạng thái giữ nguyên.
- [ ] Vẽ: đất cuốc màu nâu, đất ướt nâu sẫm, hạt là chấm xanh.
- [ ] Trừ thể lực và hiện thanh thể lực đơn giản.
- [ ] Test: cuốc, gieo, tưới, hết thể lực, gieo lên cỏ, gieo lên ô đã có cây.

**Gợi ý:** viết test trước cho một hành động, rồi mới viết hành động đó. Nếu phải mở trình duyệt mới biết luật
đúng hay sai thì luật đang nằm nhầm chỗ.

**Hay vấp:** nhấn Space khi động tác trước chưa xong làm trừ thể lực hai lần. Bỏ qua lần nhấn đó.

**Xong khi:** cuốc, gieo, tưới được bằng phím, test chạy xanh, `core/` không có dòng `import` nào từ `pixi.js`.

---

## Bước 3: Qua ngày và thu hoạch (M)

**Học:** thời gian trong game, thứ tự xử lý, số ngẫu nhiên có seed.

- [ ] Đồng hồ: 3 giây thật bằng 10 phút trong game. Hiện giờ và ngày.
- [ ] Giường: bấm E để ngủ, màn hình tối dần rồi sáng lại.
- [ ] Viết `day.ts` đúng thứ tự 8 mục trong `02-kien-truc.md` (chưa có mùa, thời tiết và lưu game thì bỏ qua mục đó).
- [ ] Khai báo cây trong `data/crops.ts`: trước mắt là cải xanh và dâu tây, chưa cần giá.
- [ ] Cây đổi hình theo giai đoạn lớn.
- [ ] Bấm E trước cây chín để thu hoạch.
- [ ] Quá 24:00 thì tự về giường, chỉ hồi 50 thể lực.
- [ ] Lớp phủ màu theo giờ: sáng trong, chiều cam, tối xanh đậm.
- [ ] Test: cây lớn đúng ngày, quên tưới, thu hoạch xong gieo lại được.

**Gợi ý:** công thức chọn hình là `Math.floor(grown / days * (stages - 1))`. Khi `grown` bằng `days` thì ra đúng hình cuối.

**Hay vấp:** lệch một ngày. Dùng mốc này để kiểm tra: gieo và tưới ngày 1, cải xanh thu hoạch được vào ngày 4.

**Xong khi:** gieo, tưới, ngủ 3 lần rồi thu hoạch được. Đây là lúc game bắt đầu là game, hãy đưa cho một người bạn chơi thử.

---

## Bước 4: Giao diện Svelte, túi đồ, lưu game (L)

**Học:** Svelte 5, nối giao diện với game loop, quản lý vật phẩm, lưu và nâng cấp dữ liệu.

Bước này dài, nên chia làm ba phần và commit sau mỗi phần.

### 4a. Làm quen Svelte

- [ ] Làm phần cơ bản trong tutorial ở svelte.dev: `$state`, `$derived`, `$props`, `{#if}`, `{#each}`.
- [x] Cài Svelte, plugin Vite và `svelte-check` (có sẵn từ mẫu).
- [ ] Gắn giao diện trong `main.ts` bằng `mount(App, { target: document.body })`, với `mount` lấy từ `svelte`.
- [ ] HUD: thanh công cụ, giờ, thể lực. Bỏ thanh tạm đã làm ở bước 2 và 3.

### 4b. Túi đồ

- [ ] `inventory.ts`: thêm, bớt, gộp chồng (tối đa 99), túi đầy.
- [ ] `Bag.svelte`: hiện 27 ô bằng `{#each}`, bấm để đổi chỗ hai ô (hành động `swap`, trả về `bagChanged`).
- [ ] Đồng hồ dừng khi có cửa sổ đang mở.

### 4c. Lưu game

- [ ] Lưu khi ngủ, có nút "Chơi tiếp" và "Chơi mới".
- [ ] `save.ts` có `version`, kèm một hàm nâng cấp mẫu và test cho nó.
- [ ] Nút tải file lưu về máy và nạp lại.
- [ ] Test: túi đầy không mất đồ, lưu rồi đọc lại giống hệt.

**Gợi ý:** đọc mục "Nối game với Svelte" trong `02-kien-truc.md` trước khi viết component đầu tiên. Làm cho con số
thể lực chạy đúng cả vòng rồi mới làm túi đồ.

**Hay vấp:**

- Đang mở túi đồ mà nhân vật vẫn đi. Cần một biến cho biết đang ở chế độ nào: chơi, cửa sổ, hay chuyển cảnh.
- Bấm nút bằng chuột xong, nhấn Space thì vừa cuốc đất vừa bấm lại nút đó, vì nút vẫn đang giữ focus.
  Trả focus về game khi đóng cửa sổ, và gọi `event.preventDefault()` cho phím game đã xử lý.
- Dùng `$state` trong file `.ts` thường sẽ lỗi. File phải có đuôi `.svelte.ts`.

**Xong khi:** trồng, thu hoạch, sắp xếp túi đồ, tắt trình duyệt rồi mở lại chơi tiếp được. Đây là bản v0.5, đáng để khoe.

---

## Bước 5: Bốn mùa và thời tiết (M)

**Học:** đổi bộ hình theo dữ liệu, particle, lớp phủ màu.

- [ ] Thêm đủ 8 loại cây theo bảng trong [07-luat-choi-v1.md](../game/07-luat-choi-v1.md), chưa cần cột giá. Túi có sẵn hạt của cả 8 loại.
- [ ] Chỉ gieo được cây đúng mùa, sai mùa thì trả về `refused`.
- [x] Bảng màu hoặc tileset riêng cho từng mùa, ghi trong file của từng vật thể và `render/tokens/`.
- [ ] Sang mùa mới: cây trái mùa héo, có màn hình giới thiệu mùa.
- [ ] Thời tiết ngẫu nhiên theo seed, ngày đầu luôn nắng, mưa tự tưới cây.
- [x] Hiệu ứng: cánh hoa mùa xuân, lá mùa thu, mưa, tuyết. Đang đổi bằng `PreviewBar.svelte`, bỏ phần mùa và thời tiết khi mùa tự đổi theo ngày.
- [ ] Tuỳ chọn tắt hiệu ứng trong màn hình tạm dừng.
- [ ] Test: đổi mùa, sang năm mới, mưa tưới đủ mọi ô.

**Gợi ý:** tạo sẵn khoảng 150 hạt rồi dùng lại. Hạt rơi khỏi màn hình thì đưa về phía trên, đừng tạo mới và huỷ liên tục.

**Hay vấp:** viết `if (season === 'autumn')` khắp nơi. Nếu thấy mình viết lần thứ hai, chuyển nó thành dữ liệu:
luật vào `data/seasons.ts`, màu và hình vào bảng theo mùa trong file của vật thể.

**Xong khi:** chơi trọn 28 ngày, bốn mùa nhìn khác nhau rõ rệt, sang năm 2 không lỗi.

---

## Bước 6: Làng, Đồi Gió và chuyển khu vực (L)

**Học:** phần mềm Tiled, tải và giải phóng asset, chuyển cảnh.

- [ ] Vẽ lại nông trại bằng Tiled, xuất JSON (`.tmj`), nhúng tileset vào bản đồ.
- [ ] Viết bộ đọc bản đồ cho các lớp: `ground`, `detail`, `above`, `collision` và lớp đối tượng `objects`.
- [ ] Lối ra, giường, cửa hàng là đối tượng trong Tiled, không ghi toạ độ trong code.
- [ ] Vẽ làng 64 × 48, có cửa hàng nhưng chưa mua bán được.
- [ ] Vẽ Đồi Gió 48 × 40, có cối xay cổ.
- [ ] Chuyển cảnh: tối dần → bỏ khu cũ → tải khu mới → đặt nhân vật → sáng dần.
- [ ] Chặn phím trong lúc chuyển cảnh.
- [ ] Chủ cửa hàng, bà kể chuyện và thợ mộc đứng trước nhà, có vài câu thay đổi theo mùa, hiện trong `Dialog.svelte`.
- [ ] Nâng `version` của file lưu, save từ bước 5 vẫn mở được.
- [ ] Test: ngủ ở nông trại sau khi đi làng, cây vẫn lớn đúng.

**Gợi ý:** khi rời khu, gọi `destroy({ children: true })` cho container của khu đó, rồi `Assets.unload` ảnh mà khu mới không dùng.

**Hay vấp:** số ô trong Tiled bắt đầu từ 1, số 0 là ô trống. Bản đồ có ô lật hoặc xoay sẽ cho ra con số rất lớn, vì các bit cao
được dùng làm cờ. Ở v1 cứ tránh lật và xoay ô.

**Xong khi:** đi lại giữa các khu 20 lần, game không chậm dần, cây ở nông trại vẫn lớn khi bạn ở làng.

---

## Bước 7: Tiền tệ, cửa hàng và mục tiêu (M)

**Học:** cân bằng kinh tế bằng dữ liệu, thêm một hệ thống mới vào game đang chạy, nâng cấp file lưu.

- [ ] Thêm các kiểu ở mục "Phần tiền tệ" trong `02-kien-truc.md`, thêm giá vào `data/crops.ts`.
- [ ] Gieo hạt bắt đầu trừ hạt trong túi.
- [ ] HUD hiện tiền và mục tiêu.
- [ ] Thùng bán hàng cạnh nhà, thêm vào bản đồ Tiled.
- [ ] `Shop.svelte`: mở ở cửa hàng trong làng, từ 08:00 đến 18:00, bán hạt giống của mùa hiện tại.
- [ ] Từ ngày 6 bán thêm hạt mùa sau, cảnh báo hạt không kịp chín.
- [ ] Mục tiêu 2.000 xu và màn hình tổng kết.
- [ ] Nâng `version` của file lưu: save từ bước 6 mở được, bỏ hạt có sẵn khỏi túi và nhận 100 xu khởi đầu.
- [ ] Test: không âm tiền, túi đầy thì không mua được và không mất tiền, hết hạt thì không gieo được, nâng cấp save.

**Gợi ý:** làm cho con số tiền chạy đúng cả vòng với thùng bán hàng trước, rồi mới làm cửa hàng.

**Hay vấp:** đang mở cửa hàng mà đồng hồ vẫn chạy. Cửa hàng là một cửa sổ như túi đồ, nên dùng chung cách dừng đã làm ở bước 4.

**Xong khi:** từ 100 xu chơi được cả vòng mua hạt, trồng, bán, và có thể đạt 2.000 xu trong năm đầu. Đây là **v1.0**.

---

## Sau v1

Chọn **một** hướng, chơi thử rồi mới làm hướng tiếp theo:

- [ ] Âm thanh và nhạc nền theo mùa.
- [ ] Điều khiển cảm ứng cho điện thoại.
- [ ] Nâng cấp dụng cụ: cuốc và tưới nhiều ô một lần.
- [ ] Gió là luật chơi (xem [06-luat-choi.md](../game/06-luat-choi.md)).
- [ ] Rừng Lá Đỏ và Bờ Biển: thu thập, câu cá.
- [ ] Kết hợp vật phẩm.
- [ ] Thung Lũng Hoa và Núi Tuyết, các tinh linh gió.
- [ ] Dân làng: lịch sinh hoạt, quà tặng, nhiệm vụ.

## Danh sách kiểm tra cuối mỗi bước

- [ ] `npm run lint`, `npm run check`, `npm run build` và `npx vitest run` không lỗi.
- [ ] Chơi thử 5 phút trên bản đã đăng, không phải trên máy dev.
- [ ] Quay một GIF, thêm vào README.
- [ ] Ghi 2 đến 3 dòng "học được gì" vào README hoặc `docs/nhat-ky.md`.
- [ ] Commit, gắn tag `step-N`.
