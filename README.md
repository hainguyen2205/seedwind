# seedwind

Game nông trại 2D bốn mùa chạy trên trình duyệt, viết bằng TypeScript, PixiJS và Svelte 5.

Dự án đang thiết kế lại từng phần, từ cơ bản đến chi tiết. Hiện game có ba map là nông trại, làng và bờ biển (`src/view/`), cùng nhân vật đi lại trên đó: phím WASD hoặc mũi tên để đi, phím B để xem cả map, phím M để chuyển lần lượt qua các map. Thanh công cụ ở góc dưới bên trái đổi mùa (phím N), thời tiết (phím T), mức gió (phím V), hướng gió (phím H), nhân vật nữ hay nam (phím G) và bộ đồ đang mặc (phím O) để xem thử. Ý tưởng, câu chuyện và bản đồ nằm trong [docs/game](docs/game/README.md), kế hoạch kỹ thuật nằm trong [docs/plans](docs/plans/00-tong-quan.md), việc đang làm nằm trong [lộ trình](docs/plans/03-lo-trinh.md).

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
