import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { brushTexture, dab, shape } from "../../art/brush";
import { createRamp } from "../../art/ramp";
import { PINE_NEEDLES } from "../../tokens/plants";
import { HEIGHT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import type { PropBuilder } from "../shared/prop";
import { trunkTexture } from "../shared/trunk";

const SIZE = { width: 54, height: HEIGHT.pine };
const TRUNK = { thickness: 6.5, height: 24 };
const TIER_COUNT = 7;
const NEEDLES_PER_TIER = 110;
const SHAPES = 3;

export const pineTree: PropBuilder = (stage) => {
    const trunk = trunkTexture(TRUNK.thickness, TRUNK.height);
    const shapes = Array.from({ length: SHAPES }, (_, seed) => needlesTexture(stage.season, seed + 1));
    return ({ x, y: baseY }, seed) => {
        stage.castRoundShadow(x + 5, baseY - 1, SIZE.width * 0.42, 7);
        stage.place(trunk, x, baseY, 1);
        const needles = stage.place(shapes[seed % SHAPES], x, baseY);
        needles.y = baseY - 10;
        needles.zIndex = baseY + 0.1;
        fadeWhenHidingPlayer(stage, { sprites: [needles], x, baseY, ...SIZE });
    };
};

function needlesTexture(season: Season, seed: number): Texture {
    const random = createRandom(seed * 17);
    const tones = createRamp(PINE_NEEDLES[season], 24);
    const height = SIZE.height - 12;
    const center = SIZE.width / 2;
    return brushTexture(SIZE.width, height, (brush) => {
        for (let tier = TIER_COUNT - 1; tier >= 0; tier--) {
            const progress = (tier + 1) / TIER_COUNT;
            const bottom = 6 + progress * (height - 12);
            const top = Math.max(1, bottom - height * 0.3);
            const half = 4 + progress * (center - 7);
            shape(brush, [[center, top], [center + half * 0.86, bottom], [center - half * 0.86, bottom]], tones(0.12));
            const needles = Array.from({ length: NEEDLES_PER_TIER }, () => {
                const down = Math.sqrt(random());
                const side = random() * 2 - 1;
                return { down, side, light: 0.5 - side * 0.2 - (1 - down) * 0.42 + (random() - 0.5) * 0.4 };
            }).sort((a, b) => a.down - b.down);
            for (const { down, side, light } of needles) {
                const x = center + side * half * down;
                const y = top + down * (bottom - top) + Math.abs(side) * -1.5;
                dab(brush, x, y, 0.95, 2.7, tones(light), -side * 0.7);
            }
        }
    });
}
