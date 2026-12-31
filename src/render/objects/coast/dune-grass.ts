import type { Texture } from "pixi.js";
import type { Season } from "../../../core/types";
import { blade, brushTexture } from "../../art/brush";
import { hash } from "../../art/random";
import { DUNE_GRASS } from "../../tokens/coast";
import type { PropBuilder } from "../shared/prop";
import { plantSwaying } from "../shared/swaying";

const SIZE = { width: 26, height: 20 };
const VARIANTS = 3;
const TUFTS = [{ x: -13, y: 0 }, { x: 0, y: 3 }, { x: 13, y: -1 }];

export const duneGrass: PropBuilder = (stage) => {
    const textures = Array.from({ length: VARIANTS }, (_, variant) => tuftTexture(stage.season, variant));
    return ({ x, y }, seed) => {
        TUFTS.forEach((tuft, index) => plantSwaying(stage, textures[(seed + index) % VARIANTS], x + tuft.x, y + tuft.y));
    };
};

function tuftTexture(season: Season, variant: number): Texture {
    const colors = DUNE_GRASS[season];
    return brushTexture(SIZE.width, SIZE.height, (brush) => {
        for (let index = 0; index < 15; index++) {
            const spread = (index / 14 - 0.5) * 2;
            blade(brush, {
                x: SIZE.width / 2 + spread * 5,
                y: SIZE.height - hash(index, variant),
                height: 9 + hash(variant, index) * 9 - Math.abs(spread) * 3,
                lean: spread * 5 + (hash(index, variant + 9) - 0.5) * 3,
                thickness: 1.1,
                color: colors[index % colors.length],
            });
        }
    });
}
