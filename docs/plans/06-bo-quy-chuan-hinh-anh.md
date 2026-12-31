# Bộ quy chuẩn hình ảnh

Tên gọi chung là **design system**: các giá trị và hàm vẽ dùng chung, để map, vật thể và vật phẩm làm sau vẫn cùng một kiểu.
Kiểu đồ họa này được duyệt ngày 31/12/2026. Ảnh chuẩn để đối chiếu:

![Nông trại mùa xuân](images/chuan-nong-trai-xuan.jpg)

Nhân vật trong ảnh còn là hình cũ, chưa phải chuẩn.

## Bộ gồm bốn lớp

| Lớp | Nằm ở | Giữ gì |
|---|---|---|
| Quy tắc | `04-hinh-anh-am-thanh.md`, mục "Phong cách chung" | Sáu quy tắc, tỷ lệ, bố cục map |
| Token | `src/render/tokens/` | Màu theo mùa, kích thước, ánh sáng, độ dày viền, tốc độ chuyển động |
| Cọ vẽ | `src/render/art/` | Các nét cơ bản: chấm, lá cỏ, đường, mảng màu, chuyển sáng tối |
| Mẫu vẽ sẵn | `src/render/objects/shared/`, `src/render/map/shaders.ts` | Tán lá, thân cây, bông hoa, ngói, đá, gỗ, bóng đổ, gió, các loại nền |

Muốn đổi cả game thì sửa token. Muốn vẽ thứ mới thì ghép từ mẫu vẽ sẵn trước, thiếu mới dùng cọ vẽ.

## Có sẵn hàm nào

### Vật mềm: cây, cỏ, hoa, quả, đá, đồ nhỏ

| Cần vẽ | Dùng | File |
|---|---|---|
| Khung để vẽ một hình | `brushTexture` | `art/brush.ts` |
| Chấm màu, lá cỏ, nét, vòng, mảng có viền | `dab`, `blade`, `line`, `ring`, `shape` | `art/brush.ts` |
| Sáng bên trái, tối bên phải | `sideLight` | `art/brush.ts` |
| Vật tròn có khối, ví dụ quả, trứng | `roundLight` | `art/brush.ts` |
| Tán lá | `paintLeaves` | `objects/shared/leaves.ts` |
| Thân cây | `trunkTexture` | `objects/shared/trunk.ts` |
| Bông hoa | `paintBloom` | `objects/shared/bloom.ts` |

### Công trình

| Cần vẽ | Dùng | File |
|---|---|---|
| Khung để vẽ | `paintTexture` | `art/pixels.ts` |
| Cả một ngôi nhà: khung, bóng, tuyết, mờ đi khi che nhân vật | `cottage` | `objects/shared/cottage.ts` |
| Mái ngói, đầu hồi, vách vữa, vách gỗ, móng đá | `paintRoof`, `paintGableRoof`, `paintPlaster`, `paintBoards`, `paintFooting` | `objects/shared/facade.ts` |
| Cửa, cửa sổ, bồn hoa, bậc thềm, ống khói, đèn, dầm | `paintDoor`, `paintWindow`, `paintFlowerBox`, `paintSteps`, `paintChimney`, `paintLantern`, `paintTimber` | `objects/shared/facade.ts` |
| Mái ngói, tường đá, dầm gỗ, dây leo (lối cũ của nông trại) | `shingleColor`, `paintStones`, `paintBeam`, `paintIvy` | `objects/shared/masonry.ts` |
| Tháp tám mặt: mặt đá, vị trí trên từng mặt | `paintFaceStones`, `onFace`, `facePatch` | `objects/shared/octagon.ts` |
| Hình bốn tinh linh: cáo, cá chuồn, hươu, cú | `paintSpirit` | `objects/shared/spirit.ts` |
| Phủ ánh nắng, gọi sau cùng | `glaze`, hoặc `painter.glaze()` khi dùng `paintTexture` | `art/glaze.ts` |

### Đặt vào map

| Cần | Dùng | File |
|---|---|---|
| Đồ vật đứng yên, tự có bóng và tuyết | `simpleProp` | `objects/shared/prop.ts` |
| Bóng tròn, bóng hộp, bóng theo dáng vật | `castRoundShadow`, `castBoxShadow`, `castSilhouette` | `objects/shared/stage.ts` |
| Cây nhỏ đung đưa theo gió | `plantSwaying` | `objects/shared/swaying.ts` |
| Mờ đi khi che nhân vật | `fadeWhenHidingPlayer` | `objects/shared/cover.ts` |
| Nền cỏ, đường, ruộng, sân, đá lát, quảng trường tròn, cát có vỏ sò, vách đá, nước | Tự có khi khai báo map | `map/ground.ts` |
| Các tầng cao thấp, có vách và bóng đổ | Khai báo `uplands` với `level` và `rise`: `cliff` (vách cao), `ledge` (vách thấp), `terrace` (bệ đá đẽo). Nối bằng `stairs` cùng `rise` | `map/relief.ts` |
| Lối lên giữa hai tầng | Chọn `look` trong `stairs`: `slope` (dốc đất, mặc định cho đường mòn), `log_steps` (bậc đất chặn gỗ, chỗ dốc hoặc gần nhà), `old_stone` (chỉ ở phế tích), `cut_stone` (chỉ ở công trình lớn). Đặt đúng chỗ `paths` cắt vách | `map/relief.ts`, `objects/buildings/stairs.ts` |
| Đám cỏ cao để hoang | Khai báo `tallGrass` trong map, tự chừa chỗ quanh đồ vật | `map/plants.ts` |
| Đồng hoa dại dày | Khai báo `flowerFields` trong map, mùa đông tự trống | `map/plants.ts` |
| Đường đá cũ sứt mẻ lẫn cỏ | Khai báo khu có `ground: "old_paving"` | `map/shaders.ts` |
| Thác nước | Khai báo `waterfalls` ở chỗ suối cắt mép `uplands`, mùa đông tự đóng băng | `map/waterfall.ts` |
| Dây cờ | Khai báo `buntings`, nối từ cột đèn này sang cột đèn kia | `objects/decor/bunting.ts` |
| Phế tích | Ghép `ruin_wall`, `ruin_side`, `ruin_stub`, `broken_pillar`, `fallen_pillar` trong `props` | `objects/decor/ruin.ts` |
| Lá trôi theo dòng nước | `carriesLeaves: true` ở `streams` | `map/stream.ts` |
| Vật quay hoặc lay theo gió | `createGustMeter` | `objects/shared/wind.ts` |

## Thêm một map

Tạo một file trong `src/data/areas/`, khai báo đường, sông, vùng đất, cây và đồ vật. Nền, bóng, màu theo mùa tự lấy từ bộ chung, không viết code vẽ.
Map cần loại đất mới (như bùn) thì thêm màu vào `tokens/ground.ts` và một hàm vào `map/shaders.ts`.

## Thêm một vật thể

1. Thêm chiều cao vào `HEIGHT` trong `tokens/scale.ts`, tính theo số lần chiều cao nhân vật.
2. Chọn màu có sẵn trong token. Thiếu thì thêm vào token, đủ các nấc tối, vừa, sáng.
3. Tạo file trong nhóm phù hợp của `src/render/objects/`: `plants/`, `crops/`, `buildings/`, `animals/`, `decor/`. Sau đó làm theo bảng "Muốn thêm gì thì sửa ở đâu" trong `02-kien-truc.md`.

Ví dụ một thùng gỗ:

```ts
import { brushTexture, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 16, height: 14 };

export const crate = simpleProp(1, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const front = sideLight(brush, 1, 15, [WOOD.light, WOOD.base, WOOD.dark]);
        shape(brush, [[1, 4], [15, 4], [15, 13], [1, 13]], front, WOOD.outline);
        shape(brush, [[1, 4], [3, 1], [13, 1], [15, 4]], WOOD.light, WOOD.outline);
        for (const y of [7, 10]) line(brush, [[1.5, y], [14.5, y]], OUTLINE.detail, WOOD.dark);
    }),
);
```

## Thêm một vật phẩm trong túi đồ

Game chưa có túi đồ nên chưa có code. Khi làm thì theo các quy ước sau:

- Vẽ bằng `brushTexture(16, 16, ...)`, cùng cọ và cùng màu với vật ngoài map.
- Vật phẩm lấy từ cây nào thì dùng màu của cây đó, ví dụ quả dâu lấy từ `CROP_COLORS.strawberry`.
- Hình chiếm khoảng 12 trên 16 đơn vị, nắng vẫn từ trên bên trái, không vẽ bóng đổ xuống đất.

## Chống lệch

`npm run lint` báo lỗi khi file vẽ:

- viết thẳng mã màu thay vì lấy từ token,
- tự tạo canvas thay vì dùng cọ vẽ chung.

Các hình cũ chưa vẽ lại được miễn, danh sách là `NOT_YET_RESTYLED` trong `eslint.config.js`. Không thêm file mới vào danh sách này.

Những điều máy không kiểm tra được, tự nhìn trước khi coi là xong:

- [ ] Đặt cạnh nhân vật và cạnh nhà thấy đúng cỡ.
- [ ] Sáng bên trái, tối bên phải, bóng đổ sang phải.
- [ ] Viền là màu đậm của chính vật đó, cây cỏ không có viền.
- [ ] Xem đủ bốn mùa, mùa đông có tuyết.
- [ ] Đặt cạnh ảnh chuẩn ở đầu trang không thấy lạc kiểu.
