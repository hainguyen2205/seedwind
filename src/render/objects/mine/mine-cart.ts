import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { AGED_WOOD, SOOT, STONE, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";
import { paintCrystal } from "./salt-crystals";

const LOAD = [[8, 11, -3, 2], [12, 16, -3, 0], [31, 12, 4, 0], [26, 17, 2, 2], [19, 21, 0, 1]];

export const mineCart = simpleProp(1, () =>
    brushTexture(40, 40, (brush) => {
        for (const [x, height, lean, tint] of LOAD) paintCrystal(brush, { x, y: 24, width: 6, height, lean, tint });
        shape(brush, [[3, 20], [37, 20], [33, 34], [7, 34]], sideLight(brush, 3, 37, [WOOD.light, WOOD.base, WOOD.dark]), AGED_WOOD.outline, 1.2);
        line(brush, [[4.6, 25], [35.4, 25]], 0.8, WOOD.outline);
        line(brush, [[6, 29.6], [34, 29.6]], 0.8, WOOD.outline);
        line(brush, [[2.4, 20], [37.6, 20]], 2.8, STONE.outline);
        line(brush, [[2.4, 19.6], [37.6, 19.6]], 1.4, STONE.base);
        for (const x of [11, 29]) {
            dab(brush, x, 35, 4, 4, SOOT);
            dab(brush, x, 35, 2.8, 2.8, STONE.deep);
            dab(brush, x, 35, 1, 1, STONE.light);
        }
    }),
);
