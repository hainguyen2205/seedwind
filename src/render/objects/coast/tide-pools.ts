import { brushTexture, dab, shape } from "../../art/brush";
import type { Brush, Point } from "../../art/brush";
import { GROUND_COLORS } from "../../tokens/ground";
import { BARN_PAINT, KITE, PRODUCE, STONE } from "../../tokens/materials";
import type { PropBuilder } from "../shared/prop";

const SIZE = { width: 92, height: 50 };
const POOLS = [
    { x: 26, y: 18, radiusX: 20, radiusY: 11 },
    { x: 64, y: 32, radiusX: 22, radiusY: 12 },
    { x: 62, y: 10, radiusX: 11, radiusY: 6 },
];
const RIM_STONES = 13;

export const tidePools: PropBuilder = (stage) => {
    const { foam, shallow, base } = GROUND_COLORS[stage.season].water;
    const texture = brushTexture(SIZE.width, SIZE.height, (brush) => {
        for (const { x, y, radiusX, radiusY } of POOLS) {
            for (let stone = 0; stone < RIM_STONES; stone++) {
                const angle = (stone / RIM_STONES) * Math.PI * 2;
                const stoneX = x + Math.cos(angle) * (radiusX + 1);
                const stoneY = y + Math.sin(angle) * (radiusY + 1);
                dab(brush, stoneX, stoneY + 1.4, 4.6, 3, STONE.outline);
                dab(brush, stoneX, stoneY, 4.2, 2.6, stone % 2 ? STONE.base : STONE.light);
            }
            dab(brush, x, y, radiusX, radiusY, base);
            dab(brush, x, y + 1, radiusX - 2.6, radiusY - 2.4, shallow);
            dab(brush, x - radiusX * 0.3, y - radiusY * 0.3, radiusX * 0.35, 0.9, foam);
        }
        paintStarfish(brush, 21, 20, 4.2, PRODUCE.orange);
        paintStarfish(brush, 72, 34, 3.8, KITE.rose);
    });
    return ({ x, y }) => {
        stage.place(texture, x, y).zIndex = 0;
    };
};

function paintStarfish(brush: Brush, x: number, y: number, radius: number, color: string): void {
    const points = Array.from({ length: 10 }, (_, index): Point => {
        const angle = (index / 10) * Math.PI * 2 - Math.PI / 2;
        const reach = index % 2 ? radius * 0.42 : radius;
        return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.8];
    });
    shape(brush, points, color, BARN_PAINT.outline, 0.5);
}
