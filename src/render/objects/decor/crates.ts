import type { Brush } from "../../art/brush";
import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { DARK_ROOM, PRODUCE, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 32, height: 27 };
const CRATE = { width: 14, height: 11, depth: 3.4 };

export const crates = simpleProp(1.5, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        for (const x of [1.4, 16.6]) paintCrate(brush, x, SIZE.height - 1);
        paintCrate(brush, 7.6, SIZE.height - CRATE.height - 1);
        for (const [index, x] of [10.4, 14.4, 18.6].entries()) {
            dab(brush, x, 2.8, 2.5, 2.3, WOOD.outline);
            dab(brush, x, 2.8, 2, 1.8, [PRODUCE.red, PRODUCE.gold, PRODUCE.green][index]);
        }
    }),
);

function paintCrate(brush: Brush, left: number, bottom: number): void {
    const right = left + CRATE.width;
    const top = bottom - CRATE.height;
    shape(brush, [[left + 1.2, top - CRATE.depth], [right - 1.2, top - CRATE.depth], [right, top], [left, top]], DARK_ROOM, WOOD.outline, OUTLINE.building);
    const boards = sideLight(brush, left, right, [WOOD.light, WOOD.base, WOOD.dark]);
    shape(brush, [[left, top], [right, top], [right, bottom], [left, bottom]], boards, WOOD.outline, OUTLINE.building);
    for (const y of [top + CRATE.height / 3, top + (CRATE.height * 2) / 3]) line(brush, [[left, y], [right, y]], OUTLINE.object, WOOD.outline);
    for (const x of [left + 1.5, right - 1.5]) {
        line(brush, [[x, top], [x, bottom]], 2.4, WOOD.outline);
        line(brush, [[x, top + 0.4], [x, bottom - 0.4]], 1.5, WOOD.light);
    }
}
