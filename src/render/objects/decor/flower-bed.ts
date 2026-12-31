import { SEASONS } from "../../../data/seasons";
import { createRandom } from "../../../core/rng";
import { brushTexture, dab, shape, sideLight } from "../../art/brush";
import { SNOW, STONE } from "../../tokens/materials";
import { BUSH_LEAVES, WILDFLOWERS } from "../../tokens/plants";
import { paintBloom } from "../shared/bloom";
import { paintLeaves } from "../shared/leaves";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 40, height: 21 };
const RIM_TOP = 12;
const STONE_WIDTH = 6;
const BLOOM_COUNT = 13;

export const flowerBed = simpleProp(0, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { width, height } = SIZE;
        paintLeaves(brush, BUSH_LEAVES[season], 9, { x: width / 2, y: 9.5, radiusX: width / 2 - 2.5, radiusY: 7.5, clumps: 8 });
        const { blooms } = WILDFLOWERS[season];
        const random = createRandom(12);
        for (let index = 0; index < BLOOM_COUNT && blooms.length > 0; index++) {
            const x = 5 + (index / (BLOOM_COUNT - 1)) * (width - 10);
            paintBloom(brush, blooms[index % blooms.length], x, 4.5 + random() * 7, 1.5);
        }
        for (let x = 1; x < width - 2; x += STONE_WIDTH + 0.4) {
            const top = RIM_TOP + random() * 1.2;
            const right = Math.min(x + STONE_WIDTH, width - 1);
            const face = sideLight(brush, x, right, [STONE.light, STONE.base, STONE.dark]);
            shape(brush, [[x + 0.8, top], [right - 0.8, top], [right, top + 1.6], [right, height - 1], [x, height - 1], [x, top + 1.6]], face, STONE.outline);
            dab(brush, (x + right) / 2, top + 1, 2, 0.6, SEASONS[season].isSnowy ? SNOW.light : STONE.light);
        }
    }),
);
