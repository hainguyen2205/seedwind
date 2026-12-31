import type { Texture } from "pixi.js";
import type { Season } from "../../../core/types";
import { blade, brushTexture } from "../../art/brush";
import { WILDFLOWERS } from "../../tokens/plants";
import { paintBloom } from "../shared/bloom";

export const flowerTextures = (season: Season): Texture[] => bunches(season, 7, [[2, 2.4, 1.05], [5, 3.6, 0.9]]);

export const tinyFlowerTextures = (season: Season): Texture[] => bunches(season, 5, [[1.7, 1.7, 0.75], [3.6, 3, 0.6]]);

function bunches(season: Season, size: number, heads: [x: number, y: number, radius: number][]): Texture[] {
    const { stem, blooms } = WILDFLOWERS[season];
    return blooms.map((bloom) =>
        brushTexture(size, size, (brush) => {
            for (const [x, y] of heads) blade(brush, { x: size / 2, y: size, height: size - y, lean: x - size / 2, thickness: 0.7, color: stem });
            for (const [x, y, radius] of heads) paintBloom(brush, bloom, x, y, radius);
        }),
    );
}
