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

```
seedwind/
├── docs/                 bộ kế hoạch này
├── public/assets/        ảnh, bản đồ, âm thanh
├── src/
│   ├── main.ts           khởi động, nối các phần với nhau
│   ├── core/             KHÔNG import pixi.js hay svelte
│   │   ├── types.ts
│   │   ├── state.ts      tạo trạng thái mới
│   │   ├── actions.ts    cuốc, gieo, tưới, thu hoạch; mua, bán từ bước 7
│   │   ├── clock.ts      nhịp đồng hồ
│   │   ├── day.ts        xử lý khi qua ngày
│   │   ├── inventory.ts
│   │   ├── movement.ts   di chuyển và va chạm
│   │   ├── rng.ts        số ngẫu nhiên có seed
│   │   └── save.ts       lưu, đọc, nâng cấp file lưu
│   ├── data/             crops.ts, items.ts, seasons.ts, areas.ts
│   ├── render/           world.ts, tiles.ts, player.ts, camera.ts, effects.ts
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
| `src/core/` | `types.ts`, `state.ts`, `movement.ts`, `collision.ts`, `rng.ts`, `season.ts` |
| `src/data/` | `areas.ts`, `props.ts`, `seasons.ts` |
| `src/input/` | `keyboard.ts` |
| `src/render/` | `world.ts`, `tiles.ts`, `scenery.ts`, `player.ts`, `wildlife.ts`, `weather.ts`, `effects.ts`, `camera.ts` |
| `src/render/art/` | `pixels.ts`, `nature.ts`, `buildings.ts`, `windmill.ts`, `snow.ts`, `farmer.ts`: hình pixel vẽ bằng code |
| `src/ui/` | `SeasonPicker.svelte`: bảng chọn mùa và thời tiết để xem thử |
| `tests/` | `movement.test.ts`, `season.test.ts` |

## Kiểu dữ liệu chính

Mẫu TypeScript của Vite có thể bật luật không cho dùng `enum`, nên dùng kiểu hợp (`'a' | 'b'`).

```ts
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'sunny' | 'rain' | 'snow';
export type Direction = 'up' | 'down' | 'left' | 'right';
export type AreaId = 'farm' | 'village';

export interface CropDef {
  id: string;
  name: string;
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

export interface GameState {
  version: number;
  seed: number;
  year: number;
  season: Season;
  day: number;         // 1 đến 7
  minutes: number;     // 360 là 06:00, 1440 là 24:00
  weather: Weather;
  energy: number;
  player: { area: AreaId; x: number; y: number; facing: Direction };
  bag: (ItemStack | null)[];
  selectedSlot: number;
  soil: Record<AreaId, Record<string, SoilTile>>; // khoá là "x,y", chỉ lưu ô đã cuốc
}

export type Action =
  | { type: 'use'; x: number; y: number }
  | { type: 'harvest'; x: number; y: number }
  | { type: 'select'; slot: number }
  | { type: 'swap'; from: number; to: number }
  | { type: 'sleep' };

export type GameEvent =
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

## Hình pixel nét

- Ô gốc 16 × 16 pixel, phóng to số nguyên lần (2, 3 hoặc 4).
- Đặt chế độ lấy mẫu `nearest` **trước khi** tải ảnh.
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
  name: string;
  map: string;                       // 'assets/maps/farm.tmj'
  exits: { x: number; y: number; to: AreaId; toX: number; toY: number }[];
}
```

Thêm khu mới gồm: vẽ bản đồ, thêm id vào `AreaId`, thêm một mục `AreaDef`, thêm lối ra ở khu bên cạnh,
và viết hàm nâng cấp save để thêm khu mới vào `soil`. Không phải sửa code chuyển cảnh.
