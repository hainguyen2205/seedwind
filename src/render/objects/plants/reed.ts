import type { Texture } from "pixi.js";
import type { Season } from "../../../core/types";
import { blade, brushTexture, dab } from "../../art/brush";
import { REEDS } from "../../tokens/plants";

const SIZE = { width: 16, height: 19 };
const BLADES: [x: number, height: number, lean: number][] = [
    [5, 11, -4], [6, 14, -2], [7, 16, 0.6], [8, 13, 3], [9, 15, 2.4], [10, 10, 5], [7.5, 9, -1.4],
];
const HEADS: [x: number, height: number, lean: number][] = [[6.5, 15.5, -1], [8.8, 13, 2.2]];

export function reedTexture(season: Season): Texture {
    const { head, light, dark } = REEDS[season];
    return brushTexture(SIZE.width, SIZE.height, (brush) => {
        BLADES.forEach(([x, height, lean], index) =>
            blade(brush, { x, y: SIZE.height, height, lean, thickness: 1.2, color: index % 2 === 0 ? dark : light }),
        );
        for (const [x, height, lean] of HEADS) {
            blade(brush, { x, y: SIZE.height, height, lean, thickness: 0.8, color: dark });
            dab(brush, x + lean, SIZE.height - height, 0.95, 2.4, head, 0.1);
        }
    });
}
