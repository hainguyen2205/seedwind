import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { blade, brushTexture, dab } from "../../art/brush";
import { TALL_GRASS } from "../../tokens/plants";

const SIZE = { width: 22, height: 21 };
const SHAPES = 4;
const BLADE_COUNT = 11;
const BLADES_PER_PLUME = 4;

export function tallGrassTextures(season: Season): Texture[] {
    const { dark, base, light, plume, plumeShine, height } = TALL_GRASS[season];
    const shades = [dark, base, light];
    return Array.from({ length: SHAPES }, (_, seed) => {
        const random = createRandom(seed + 83);
        return brushTexture(SIZE.width, SIZE.height, (brush) => {
            for (let index = 0; index < BLADE_COUNT; index++) {
                const side = (index / (BLADE_COUNT - 1)) * 2 - 1;
                const x = SIZE.width / 2 + side * 6;
                const isPlume = index % BLADES_PER_PLUME === seed % BLADES_PER_PLUME;
                const tall = height * (isPlume ? 1.1 : 0.62 + random() * 0.3);
                const lean = side * 2.6 + (random() - 0.3) * 2;
                blade(brush, { x, y: SIZE.height, height: tall, lean, thickness: 1.3, color: shades[index % shades.length] });
                if (!isPlume) continue;
                const tilt = 0.25 + side * 0.3;
                dab(brush, x + lean, SIZE.height - tall + 1.6, 1.1, 3, plume, tilt);
                dab(brush, x + lean - 0.3, SIZE.height - tall + 1, 0.5, 1.8, plumeShine, tilt);
            }
        });
    });
}
