import { createRandom } from "../../../core/rng";
import { blade, brushTexture, dab, line } from "../../art/brush";
import { GROUND_COLORS } from "../../tokens/ground";
import { STRANGE_SEED } from "../../tokens/plants";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 26, height: 15 };
const MIDDLE = SIZE.width / 2;

export const strangeSeed = simpleProp(0, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { soil, grass, tuft } = GROUND_COLORS[season];
        const random = createRandom(3);
        dab(brush, MIDDLE, 11, 11, 3.8, soil.edge);
        dab(brush, MIDDLE, 10, 9.6, 4, soil.dark);
        dab(brush, MIDDLE - 1, 8.8, 7.4, 2.9, soil.base);
        dab(brush, MIDDLE - 2, 7.7, 4.2, 1.4, soil.light);
        for (let clod = 0; clod < 9; clod++) dab(brush, 4 + random() * 18, 9 + random() * 3.6, 0.9, 0.6, clod % 2 === 0 ? soil.light : soil.edge);
        brush.save();
        brush.translate(MIDDLE + 0.6, 7.4);
        brush.rotate(-0.5);
        dab(brush, 3.6, -1.4, 4.4, 1.8, STRANGE_SEED.outline, -0.24);
        dab(brush, 3.6, -1.4, 3.8, 1.3, STRANGE_SEED.wing, -0.24);
        line(brush, [[0.6, -0.6], [6.6, -2.2]], 0.4, STRANGE_SEED.vein);
        dab(brush, -0.4, 0, 2.2, 1.9, STRANGE_SEED.outline);
        dab(brush, -0.4, 0, 1.6, 1.35, STRANGE_SEED.nut);
        dab(brush, -0.9, -0.5, 0.6, 0.4, STRANGE_SEED.shine);
        brush.restore();
        for (const x of [2.4, 4.4, 21.4, 23.4]) {
            blade(brush, { x, y: SIZE.height - 0.6, height: 3.6, lean: (x - MIDDLE) * 0.14, thickness: 1, color: x < MIDDLE ? tuft.light : grass.edge });
        }
    }),
);
