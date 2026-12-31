import { createRandom } from "../../../core/rng";
import { brushTexture } from "../../art/brush";
import { BUSH_BLOOMS, BUSH_LEAVES } from "../../tokens/plants";
import { HEIGHT } from "../../tokens/scale";
import { paintBloom } from "../shared/bloom";
import { paintLeaves } from "../shared/leaves";
import { simpleProp } from "../shared/prop";

const SEED = 3;
const BLOOM_RADIUS = 1.05;
const SIZE = { width: 30, height: HEIGHT.bush + 1 };

export const bush = simpleProp(0, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        paintLeaves(brush, BUSH_LEAVES[season], SEED, {
            x: SIZE.width / 2,
            y: SIZE.height / 2,
            radiusX: SIZE.width / 2 - 1.5,
            radiusY: SIZE.height / 2 - 1.5,
            clumps: 5,
        });
        const random = createRandom(SEED);
        for (let i = 0; i < 9; i++) {
            const x = 5 + random() * (SIZE.width - 10);
            const y = 5 + random() * (SIZE.height - 10);
            paintBloom(brush, BUSH_BLOOMS[season], x, y, BLOOM_RADIUS);
        }
    }),
);
