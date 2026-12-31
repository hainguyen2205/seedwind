import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { brushTexture } from "../../art/brush";
import { GUST } from "../../tokens/motion";
import { BUSH_BLOOMS, BUSH_LEAVES } from "../../tokens/plants";
import { HEIGHT } from "../../tokens/scale";
import { paintBloom } from "../shared/bloom";
import { paintLeaves } from "../shared/leaves";
import type { PropBuilder } from "../shared/prop";
import { swayFoliage } from "../shared/swaying";

const SEED = 3;
const BLOOM_RADIUS = 1.05;
const SIZE = { width: 30, height: HEIGHT.bush + 1 };

export const bush: PropBuilder = (stage) => {
    const texture = bushTexture(stage.season);
    return ({ x, y }) => {
        stage.castRoundShadow(x + 1, y - 1, SIZE.width * 0.45, 3);
        swayFoliage(stage, [stage.place(texture, x, y, 1)], x, y, GUST.bushLean);
    };
};

const bushTexture = (season: Season) =>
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
    });
