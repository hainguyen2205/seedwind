# Kiến trúc

## Ý chính

```
bàn phím ──► hành động ──► core (luật chơi) ──► sự kiện ──► render, UI, âm thanh
                              │
                              └──► GameState ──► file lưu
```

- `core/` là TypeScript thuần: nhận trạng thái và hành động, đổi trạng thái, trả về sự kiện.
- `render/` đọc trạng thái để vẽ, **không bao giờ** sửa trạng thái.
- `ui/` là các component Svelte đặt đè lên canvas, thêm từ bước 4. Giao diện là HTML thật nên chữ nét và dễ bấm.
  Svelte chỉ giữ **bản sao để hiển thị**, state gốc luôn nằm trong `core/`.

Lợi ích thấy ngay: test luật chơi không cần trình duyệt, và cây ở khu vực khác vẫn lớn dù không được vẽ.

## Cấu trúc thư mục

> **Đang làm: thiết kế map trước.** `main.ts` hiện vẽ qua `src/view/`: nền map (`render/map/ground.ts`) và những vật thể đã đưa lên map.
> `maps/map.ts` và `maps/tiles.ts` vẽ một map bất kỳ bằng ô màu, để dành phác bố cục các map sau. Bố cục của mỗi map nằm trong `data/areas/`.
> `maps/plots.ts` vẽ khung cho những công trình chưa có hình.
> `maps/objects.ts` lấy hình từ `render/objects/`. Phím B đổi giữa nhìn gần theo nhân vật và nhìn cả map.
> Phím M chuyển lần lượt qua các map để xem thử, bước 6 thay bằng đi qua lối ra.
> `maps/season.ts` ghép nền và vật thể của một mùa. Mỗi mùa chỉ vẽ một lần rồi giữ lại, nên lần đầu chọn một mùa sẽ khựng khoảng một giây.
> Thanh `ui/PreviewBar.svelte` đổi mùa (phím N), thời tiết (phím T), mức gió (phím V), hướng gió (phím H), nhân vật nữ, nam (phím G) và bộ đồ (phím O) để xem thử, trước khi có đồng hồ ở bước 5.
> `render/world.ts` và `render/map/area.ts` tạm chưa nối vào game, sẽ được đưa lại từng phần.

```
seedwind/
├── docs/                 bộ kế hoạch này
├── public/assets/        ảnh, bản đồ, âm thanh
├── src/
│   ├── main.ts           khởi động, nối các phần với nhau
│   ├── core/             KHÔNG import pixi.js hay svelte
│   │   ├── types.ts      mọi kiểu dữ liệu dùng chung, không import gì
│   │   ├── grid.ts       lưới ô: cỡ ô, ô nào là cỏ, đất, nước
│   │   ├── game.ts       cửa duy nhất vào core: giữ state, nhận hành động, báo sự kiện
│   │   ├── state.ts      tạo trạng thái mới
│   │   ├── environment.ts    bối cảnh chung: đổi mùa, đổi thời tiết
│   │   ├── actions.ts    chuyển mỗi hành động tới đúng luật: đổi mùa, cuốc, gieo, tưới, thu hoạch; mua, bán từ bước 7
│   │   ├── clock.ts      nhịp đồng hồ
│   │   ├── day.ts        xử lý khi qua ngày
│   │   ├── inventory.ts
│   │   ├── movement.ts   di chuyển và va chạm
│   │   ├── rng.ts        số ngẫu nhiên có seed
│   │   └── save.ts       lưu, đọc, nâng cấp file lưu
│   ├── data/             crops.ts, items.ts, seasons.ts, props.ts
│   │   └── areas/        mỗi khu vực một file: farm.ts, village.ts từ bước 6
│   ├── render/           world.ts ghép các phần dưới đây lại với nhau
│   │   ├── map/          vẽ một khu vực: mặt đất, ao, chỗ đặt đồ vật và cây nhỏ
│   │   ├── objects/      chia theo nhóm, mỗi vật thể một file, giữ hình của nó trong cả bốn mùa
│   │   ├── weather/      mỗi hiệu ứng một file: mưa, tuyết, mây, ánh sáng
│   │   ├── characters/   người chơi, sau này thêm dân làng
│   │   └── art/          cọ vẽ và dụng cụ tô màu dùng chung
│   ├── i18n/             en.json chứa mọi chữ người chơi nhìn thấy, i18n.ts đọc nó
│   ├── input/            keyboard.ts
│   └── ui/               Svelte, từ bước 4
│       ├── App.svelte    chọn cửa sổ nào đang mở
│       ├── Hud.svelte
│       ├── Bag.svelte
│       ├── Shop.svelte   từ bước 7
│       ├── view.svelte.ts    dữ liệu để hiển thị ($state)
│       └── bridge.ts     chép từ GameState sang view
└── tests/                movement.test.ts, farming.test.ts, day.test.ts, save.test.ts...
```

Đừng tạo hết một lượt. Bước nào cần file nào thì tạo file đó. Bước 1 cần các file sau:

| Thư mục | File của bước 1 |
|---|---|
| `src/` | `main.ts` |
| `src/core/` | `types.ts`, `grid.ts`, `game.ts`, `actions.ts`, `state.ts`, `environment.ts`, `movement.ts`, `collision.ts`, `appearance.ts` (giới tính, tóc, đồ đang mặc), `rng.ts` |
| `src/data/` | `areas/farm.ts`, `props.ts`, `seasons.ts` |
| `src/i18n/` | `en.json`, `i18n.ts` |
| `src/input/` | `keyboard.ts` |
| `src/render/` | `world.ts`, `camera.ts`, `effects.ts` (bụi chân, khói) |
| `src/render/map/` | `area.ts` ghép các phần còn lại: `ground.ts` (nền, dùng `shaders.ts` để tô từng loại đất, `shapes.ts` để bo mép, `relief.ts` để vẽ vách và bóng giữa các tầng, `plaza-marks.ts` để vẽ bệ và vạch màu của trụ gió), `buildings.ts`, `props.ts`, `plants.ts`, `meadow.ts` (cỏ cao, hoa dại), `pond.ts`, `stream.ts` (dòng chảy, lá trôi), `waterfall.ts` (thác), `glints.ts` (ánh nước), `butterflies.ts`, `drifting.ts` (cánh hoa, lá bay) |
| `src/render/objects/` | `plants/` (cây, bụi, hoa, cỏ, cỏ cao, lau, gốc cây, hạt giống lạ), `crops/` (cây trồng, lúa mì), `buildings/` (nhà, cối xay kèm nhà kho, chuồng, rào, cầu, bậc thang), `animals/` (bò, gà), `decor/` (đá, thùng nước, xe kéo, thùng gỗ, cỏ khô, hòm thư, biển, bù nhìn, chong chóng, đèn, luống hoa, giếng, bảng tin, trụ gió, phế tích, đàn gió, diều, dây cờ). Phần dùng chung nằm trong `shared/`, cách dùng ở `06-bo-quy-chuan-hinh-anh.md` |
| `src/render/weather/` | `weather.ts` ghép các phần còn lại: `clouds.ts`, `light.ts`, `rain.ts`, `snow.ts` |
| `src/render/characters/` | `player.ts` (người chơi trên map), `person.ts` ghép các lớp thành một người, `skeleton.ts` (khung xương và dáng đi), `body.ts` (đầu, mặt, tay), `hair/` (mỗi kiểu tóc một file), `outfit/` (mỗi món đồ một file, danh sách ở `wardrobe.ts`) |
| `src/render/tokens/` | Màu, ánh sáng, chuyển động, độ chi tiết dùng chung cho mọi map. Quy tắc nằm trong `04-hinh-anh-am-thanh.md` |
| `src/render/art/` | `brush.ts` (nét cọ mềm cho cây cỏ), `pixels.ts` (vẽ công trình), `canvas.ts`, `ramp.ts` (chuyển màu), `random.ts`, `snow.ts` (phủ tuyết lên một hình) |
| `src/ui/` | `PreviewBar.svelte`: bảng chọn mùa, thời tiết và nhân vật để xem thử |
| `tests/` | `movement.test.ts`, `environment.test.ts`, `game.test.ts` |

### Thư mục nào được import thư mục nào

ESLint kiểm tra bảng này, import sai thì `npm run lint` báo lỗi.

| Thư mục | Được import | Không được import |
|---|---|---|
| `core/` | `data/` | `pixi.js`, `svelte`, `render/`, `ui/`, `input/`, `i18n/` |
| `data/`, `i18n/` | chỉ `core/types.ts` | mọi thư mục khác |
| `input/` | `core/` | `pixi.js`, `svelte`, `render/`, `ui/`, `i18n/` |
| `render/` | `core/`, `data/`, `pixi.js` | `svelte`, `ui/`, `input/`, `i18n/` |
| `view/` | `core/`, `data/`, `render/`, `pixi.js` | `svelte`, `ui/`, `input/`, `i18n/` |
| `ui/` | `core/`, `data/`, `i18n/`, `svelte` | `pixi.js`, `render/`, `input/` |

Chỉ `main.ts` thấy tất cả và nối chúng lại.

### Muốn thêm gì thì sửa ở đâu

| Muốn thêm | Sửa ở |
|---|---|
| Một luật chơi | `core/`, kèm test trong `tests/` |
| Một hành động của người chơi | `Action` và `GameEvent` trong `core/types.ts`, rồi `core/actions.ts` |
| Một chữ hiển thị | `i18n/en.json` và `Messages` trong `i18n/i18n.ts` |
| Một đồ vật | Tên trong `PropKind` (`core/types.ts`), cỡ va chạm trong `data/props.ts`, hình là một file mới trong nhóm phù hợp của `render/objects/`, rồi thêm vào danh sách ở `render/map/props.ts` |
| Vị trí đồ vật trên bản đồ | File của khu đó trong `data/areas/` |
| Hình của một vật theo mùa | File của vật đó trong `render/objects/` |
| Màu, độ đậm bóng, tốc độ gió, mật độ hoa cỏ | `render/tokens/`, đổi một chỗ là mọi map đổi theo |
| Một map mới | Một file trong `data/areas/`: `paths` và `streams` (đường, sông, là các điểm nối thành đường cong), `bridges`, `uplands` và `stairs` (các tầng đất cao và lối lên; `level` là tầng, `rise` là kiểu vách: `cliff`, `terrace`, `ledge`, `look` là kiểu lối lên), `zones`, `fences`, `ponds`, `woods` (vùng rừng tự mọc cây), `buildings`, `props`, `exits`. Phần nào không có thì để `[]`, không phải viết code vẽ |
| Một loại nền mới (như bùn) | Tên trong `ZoneGround` (`core/types.ts`), màu trong `tokens/ground.ts`, cách tô trong `ZONE_SHADERS` (`render/map/shaders.ts`) |
| Một công trình | Tên trong `BuildingKind`, hình trong `render/objects/buildings/`, rồi thêm vào `BUILDERS` ở `render/map/buildings.ts`. Chưa có hình thì map tự vẽ khung giữ chỗ |
| Một món đồ, một kiểu tóc | Xem mục "Thêm một món đồ hoặc kiểu tóc cho nhân vật" trong `06-bo-quy-chuan-hinh-anh.md` |
| Luật của một mùa | `data/seasons.ts` |
| Một hiệu ứng thời tiết | Một file mới trong `render/weather/`, rồi thêm vào danh sách ở `weather.ts` |

Thiếu tên, cỡ va chạm hay hình của một đồ vật thì `npm run check` báo lỗi ngay.

### Bối cảnh chung và vật thể

`state.environment` giữ mùa, thời tiết và gió, từ bước 3 thêm ngày giờ.
Gió có mức (`calm`, `gentle`, `moderate`, `strong`) và hướng thổi tới (`from`). Đổi mùa thì gió đổi sang hướng của mùa đó, khai báo ở `windFrom` trong `data/seasons.ts`.
Phần vẽ không đọc thẳng gió này mà dùng `frame.wind`, đã được làm mượt: gió lặng dần rồi mới đổi hướng. Độ mạnh từng mức nằm ở `WIND` trong `tokens/motion.ts`. Chỉ hàm trong `core/` được sửa nó.
`game.state` chỉ đọc: gán thẳng vào nó thì `npm run check` báo lỗi. Muốn đổi thì gọi `game.dispatch(...)`,
muốn biết khi nào đổi thì gọi `game.subscribe(...)`. Riêng việc đi lại chạy mỗi khung hình qua `game.advance(...)`.

Một vật thể đổi hình theo bối cảnh bằng hai cách:

- **Theo mùa:** hình được vẽ một lần cho mỗi mùa. File của vật có bảng `Record<Season, ...>`, thiếu mùa nào thì báo lỗi kiểu.
- **Theo thời tiết hoặc thời gian:** gọi `stage.animate(({ environment, seconds }) => ...)`, hàm bên trong chạy mỗi khung hình.

### Chữ hiển thị

Game hiện chỉ có tiếng Anh. Mọi chữ nằm trong `i18n/en.json`, giao diện lấy bằng `i18n.text.seasons[season]`.
`core/` và `data/` chỉ dùng mã như `'spring'` hay `'no_energy'`, không chứa chữ. Thêm một mã mới mà quên đặt chữ
thì `npm run check` báo lỗi. Thêm ngôn ngữ mới là thêm một file JSON cùng cấu trúc và cách chọn ngôn ngữ trong `i18n.ts`.

## Kiểu dữ liệu chính

Mẫu TypeScript của Vite có thể bật luật không cho dùng `enum`, nên dùng kiểu hợp (`'a' | 'b'`).

```ts
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'sunny' | 'rain' | 'snow';
export type Direction = 'up' | 'down' | 'left' | 'right';
export type AreaId = 'farm' | 'village';

export interface CropDef {
  id: string;
  season: Season;
  days: number;        // số ngày được tưới để chín
  stages: number;      // số hình từ lúc gieo đến lúc chín
}

export interface CropState {
  cropId: string;
  grown: number;       // số ngày đã lớn
  dead: boolean;
}

export interface SoilTile {
  watered: boolean;
  crop: CropState | null;
}

export interface ItemStack {
  itemId: string;      // ví dụ 'mustard_greens_seed', 'mustard_greens', 'hoe'
  count: number;
}

export interface Environment {
  year: number;
  season: Season;
  day: number;         // 1 đến 7
  minutes: number;     // 360 là 06:00, 1440 là 24:00
  weather: Weather;
}

export interface GameState {
  version: number;
  seed: number;
  environment: Environment;
  energy: number;
  player: { area: AreaId; x: number; y: number; facing: Direction };
  bag: (ItemStack | null)[];
  selectedSlot: number;
  soil: Record<AreaId, Record<string, SoilTile>>; // khoá là "x,y", chỉ lưu ô đã cuốc
}

export type Action =
  | { type: 'changeSeason'; season: Season } // để xem thử, bỏ cùng PreviewBar ở bước 5
  | { type: 'toggleWeather' }                // để xem thử, bỏ cùng PreviewBar ở bước 5
  | { type: 'use'; x: number; y: number }
  | { type: 'harvest'; x: number; y: number }
  | { type: 'select'; slot: number }
  | { type: 'swap'; from: number; to: number }
  | { type: 'sleep' };

export type GameEvent =
  | { type: 'seasonChanged'; season: Season }
  | { type: 'weatherChanged'; weather: Weather }
  | { type: 'hoed' | 'watered' | 'planted'; x: number; y: number }
  | { type: 'harvested'; x: number; y: number; itemId: string }
  | { type: 'bagChanged' }
  | { type: 'slotSelected'; slot: number }
  | { type: 'dayStarted'; season: Season; day: number }
  | { type: 'refused'; reason: string };
```

`swap` trả về `bagChanged`, `select` trả về `slotSelected`. Đồng hồ dừng khi mở túi đồ, nên thiếu `bagChanged`
thì bấm đổi chỗ hai ô mà màn hình không đổi theo.

Vì sao chỉ lưu ô đã cuốc: file lưu nhỏ, và khi bạn sửa bản đồ trong Tiled thì save cũ vẫn dùng được.

Vị trí nhân vật `x`, `y` tính bằng pixel gốc của bản đồ (chưa phóng to), là điểm giữa hai chân.
Ô đang đứng là `Math.floor(x / 16)` và `Math.floor(y / 16)`.

### Phần tiền tệ, thêm ở bước 7

Trước bước 7 không đưa các trường này vào code.

| Thêm vào | Nội dung |
|---|---|
| `CropDef` | `seedPrice: number`, `sellPrice: number` |
| `GameState` | `money: number`, `goalReached: boolean` |
| `Action` | `{ type: 'buy'; itemId: string; count: number }`, `{ type: 'sell'; slot: number; count: number }` |
| `GameEvent` | `{ type: 'moneyChanged'; amount: number }` |
| `view` | `money: 0`, và `'shop'` trong `openWindow` |

## Thứ tự xử lý khi qua ngày

Thứ tự này quan trọng. Đảo hai dòng là sinh ra lỗi rất khó tìm.

1. Cây nào ở ô ướt và chưa chết thì `grown + 1`, tối đa bằng `days`.
2. Đặt mọi ô về khô.
3. Tăng ngày. Quá ngày 7 thì sang mùa mới, hết mùa đông thì tăng năm.
4. Nếu vừa đổi mùa: cây trái mùa chuyển thành `dead`.
5. Chọn thời tiết ngày mới. Nếu mưa thì mọi ô đã cuốc thành ướt.
6. Hồi thể lực: 100, hoặc 50 nếu bị ép về lúc 24:00.
7. Đặt giờ về 06:00, nhân vật đứng cạnh giường.
8. Lưu game.

## Vòng lặp mỗi khung hình

```
dt = min(ticker.deltaMS / 1000, 0.1)
đọc phím ─► di chuyển (có va chạm) ─► cộng đồng hồ ─► xử lý hành động
         ─► render đọc trạng thái ─► camera ─► cập nhật UI nếu có thay đổi
```

Giới hạn `dt` ở 0,1 giây để chuyển tab rồi quay lại nhân vật không nhảy xuyên tường.

## Các lớp vẽ

Từ dưới lên:

1. `ground`: đất, cỏ, nước.
2. `soil`: ô đã cuốc, ô ướt.
3. `objects`: cây trồng, nhân vật, cây to, nhà. Sắp theo `zIndex` bằng toạ độ `y` ở chân vật.
4. `above`: tán cây, mái hiên luôn che nhân vật.
5. `weather`: mưa, tuyết, lá.
6. `light`: một hình chữ nhật phủ màu theo giờ.
7. Giao diện Svelte nằm ngoài canvas.

Lớp 1 đến 4 nằm trong container `world` và di chuyển theo camera. Lớp 5 và 6 đứng yên theo màn hình.

## Nối game với Svelte

Dữ liệu chỉ đi một chiều, thành vòng khép kín:

```
GameState ──(có sự kiện)──► bridge.ts ──► view ($state) ──► component
    ▲                                                          │
    └───────────────── core ◄── hành động (swap, select) ◄─────┘
```

`src/ui/view.svelte.ts` là nơi duy nhất chứa state dùng chung của giao diện:

```ts
import type { ItemStack } from '../core/types';

export const view = $state({
  energy: 0,
  bag: [] as (ItemStack | null)[],
  openWindow: null as null | 'bag' | 'pause',
});
```

`src/ui/bridge.ts` chép dữ liệu sang:

```ts
import type { GameState } from '../core/types';
import { view } from './view.svelte';

export function syncView(state: GameState) {
  view.energy = state.energy;
  view.bag = state.bag.map((stack) => (stack ? { ...stack } : null));
}
```

`src/ui/Hud.svelte` hiển thị và gửi hành động ngược lại:

```svelte
<script lang="ts">
  import { view } from './view.svelte';

  let { onOpenBag }: { onOpenBag: () => void } = $props();
  let tired = $derived(view.energy < 20);
</script>

<div class="hud">
  <span class={{ tired }}>{view.energy} thể lực</span>
  <button onclick={onOpenBag}>Túi đồ</button>
</div>

<style>
  .hud { position: fixed; top: 12px; right: 12px; display: flex; gap: 12px; }
  .tired { color: #c0392b; }
</style>
```

Bốn điều cần nhớ:

1. Gọi `syncView` khi `core/` trả về sự kiện, khi nạp game và khi đồng hồ nhảy. Không gọi mỗi khung hình.
2. **Chép** túi đồ như trên, đừng gán thẳng `state.bag`. `$state` chỉ theo dõi bản của nó, nên khi `core/` sửa
   mảng gốc thì giao diện sẽ không đổi theo.
3. Component không tự sửa `view.energy` hay `view.bag`. Muốn đổi thì gửi hành động vào `core/`.
4. Vị trí nhân vật, camera và hạt mưa không bao giờ vào `$state`.

## Độ nét của hình

- Ô rộng 16 đơn vị trong code. Vật thể vẽ 4 điểm ảnh cho mỗi đơn vị (`ART_DENSITY`), nền vẽ 3 (`GROUND_DENSITY`) vì ảnh nền rất lớn.
- Hình lấy mẫu `linear` để mép mềm, hợp với nét cọ.
- Làm tròn vị trí camera theo pixel màn hình, nếu không sẽ thấy khe hở giữa các ô.

## Lưu game

- Lưu vào `localStorage`, khoá `seedwind:save:1`. Mỗi lần ngủ thì lưu.
- Bọc đọc và ghi trong `try/catch`, vì trình duyệt có thể chặn hoặc hết dung lượng.
- Luôn có trường `version`. Khi đổi cấu trúc, viết một hàm nâng từ bản N lên N + 1, chạy nối tiếp nhau.
- Đọc lỗi thì **không ghi đè** save cũ. Báo cho người chơi và cho tải file lưu về máy.

## Test

Chỉ test `core/`. Phần vẽ và giao diện thì nhìn bằng mắt, còn kiểu dữ liệu trong Svelte để `svelte-check` lo.

| Cần test | Ví dụ |
|---|---|
| Di chuyển | Đi chéo không nhanh hơn đi thẳng, không xuyên tường, trượt được dọc tường |
| Trồng trọt | Gieo cải xanh ngày 1, tưới 3 ngày, ngày 4 thu hoạch được |
| Quên tưới | Bỏ một ngày thì chín chậm đúng một ngày, không chết |
| Đổi mùa | Sang hạ thì cải xanh chết, hạt trong túi còn nguyên |
| Mưa | Ngày mưa mọi ô đã cuốc đều ướt |
| Thể lực | Còn 1 thể lực thì không tưới được, trạng thái giữ nguyên |
| Tiền (từ bước 7) | Không mua được khi thiếu tiền, không bao giờ âm tiền |
| Lưu | Lưu rồi đọc lại ra trạng thái giống hệt |

Số ngẫu nhiên lấy từ `seed` trong trạng thái, không gọi `Math.random()` trong `core/`, để test luôn ra cùng kết quả.

## Mở rộng khu vực sau này

Mỗi khu là một mục dữ liệu, có đường dẫn bản đồ và danh sách lối ra:

```ts
export interface AreaDef {
  id: AreaId;
  map: string;                       // 'assets/maps/farm.tmj'
  exits: { x: number; y: number; to: AreaId; toX: number; toY: number }[];
}
```

Thêm khu mới gồm: vẽ bản đồ, thêm id vào `AreaId`, thêm một mục `AreaDef`, thêm lối ra ở khu bên cạnh,
và viết hàm nâng cấp save để thêm khu mới vào `soil`. Không phải sửa code chuyển cảnh.
