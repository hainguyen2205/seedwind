import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { blade, brushTexture, dab } from "../../art/brush";
import { WHEAT } from "../../tokens/plants";

const SIZE = { width: 20, height: 19 };
const SHAPES = 3;
const STALK_COUNT = 11;
const SHORTEST_WITH_HEAD = 8;

export function wheatTextures(season: Season): Texture[] {
    const { stalk, shade, head, shine, height } = WHEAT[season];
    return Array.from({ length: SHAPES }, (_, seed) => {
        const random = createRandom(seed + 61);
        return brushTexture(SIZE.width, SIZE.height, (brush) => {
            for (let index = 0; index < STALK_COUNT; index++) {
                const x = 2.5 + (index / (STALK_COUNT - 1)) * (SIZE.width - 5) + (random() - 0.5);
                const tall = height * (0.86 + random() * 0.24);
                const lean = (random() - 0.35) * 2.4;
                blade(brush, { x, y: SIZE.height, height: tall, lean, thickness: 1.1, color: index % 2 === 0 ? shade : stalk });
                if (height < SHORTEST_WITH_HEAD) continue;
                const tipX = x + lean;
                const tipY = SIZE.height - tall;
                dab(brush, tipX, tipY + 1, 1, 2.5, stalk, 0.2);
                dab(brush, tipX - 0.15, tipY + 0.8, 0.8, 2.1, head, 0.2);
                dab(brush, tipX - 0.4, tipY + 0.1, 0.35, 1.1, shine, 0.2);
            }
        });
    });
}
