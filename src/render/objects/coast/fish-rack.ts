import { brushTexture, dab, line, shape } from "../../art/brush";
import { FISHING, GLASS, STONE, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 62, height: 40 };
const RAILS = [6, 19];
const FISH_PER_RAIL = 6;

export const fishRack = simpleProp(1, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        for (const x of [6, 56]) {
            for (const [width, left, right] of [[2.8, WOOD.outline, WOOD.outline], [1.7, WOOD.base, WOOD.dark]] as const) {
                line(brush, [[x - 4, 39], [x, 4]], width, left);
                line(brush, [[x + 4, 39], [x, 4]], width, right);
            }
        }
        for (const y of RAILS) {
            line(brush, [[2, y], [60, y]], 2.6, WOOD.outline);
            line(brush, [[2, y], [60, y]], 1.6, WOOD.light);
            for (let index = 0; index < FISH_PER_RAIL; index++) {
                const x = 12 + index * 7.6;
                line(brush, [[x, y + 1], [x, y + 3]], 0.6, FISHING.rope);
                dab(brush, x, y + 6.4, 2.1, 3.7, STONE.outline);
                dab(brush, x, y + 6.4, 1.6, 3.2, GLASS.light);
                shape(brush, [[x, y + 9], [x - 2, y + 12], [x + 2, y + 12]], GLASS.base, STONE.outline, 0.4);
            }
        }
    }),
);
