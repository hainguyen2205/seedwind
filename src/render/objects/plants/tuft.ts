import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { blade, brushTexture } from "../../art/brush";
import { GROUND_COLORS } from "../../tokens/ground";

const SIZE = { width: 10, height: 8 };
const SHAPES = 4;
const BLADE_COUNT = 7;

export function grassBladeTextures(season: Season): Texture[] {
    const { tuft, grass } = GROUND_COLORS[season];
    const shades = [tuft.dark, grass.dark, tuft.light];
    return Array.from({ length: SHAPES }, (_, seed) => {
        const random = createRandom(seed + 5);
        return brushTexture(SIZE.width, SIZE.height, (brush) => {
            for (let index = 0; index < BLADE_COUNT; index++) {
                const side = (index / (BLADE_COUNT - 1)) * 2 - 1;
                blade(brush, {
                    x: SIZE.width / 2 + side * 2,
                    y: SIZE.height,
                    height: 3.4 + (1 - Math.abs(side)) * 2.4 + random() * 1.6,
                    lean: side * 1.8 + (random() - 0.3) * 1.2,
                    thickness: 1,
                    color: shades[index % shades.length],
                });
            }
        });
    });
}
