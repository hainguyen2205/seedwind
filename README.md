# seedwind

Game nông trại 2D bốn mùa chạy trên trình duyệt, viết bằng TypeScript, PixiJS và Svelte 5.

Dự án mới ở bước 1: đi dạo quanh nông trại bằng WASD hoặc phím mũi tên, đổi mùa bằng phím M và thời tiết bằng phím T, chưa trồng trọt được. Kế hoạch nằm trong [docs/plans](docs/plans/00-tong-quan.md), việc đang làm nằm trong [lộ trình](docs/plans/03-lo-trinh.md).

## Chạy trên máy

Cần Node 26, đã ghi trong `.nvmrc`.

```bash
nvm use
npm install
npm run dev
```

## Kiểm tra

```bash
npm run lint
npm run check
npm run build
npx vitest run
```

`npm run build` không kiểm tra kiểu, `npm run check` mới kiểm tra.
