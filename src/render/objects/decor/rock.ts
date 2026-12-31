import { blade, brushTexture, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { STONE } from "../../tokens/materials";
import { FOLIAGE } from "../../tokens/plants";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 18, height: 12 };

export const rock = simpleProp(1, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const body = sideLight(brush, 1, 17, [STONE.light, STONE.base, STONE.deep]);
        shape(brush, [[1, 11], [1.6, 7], [4.6, 2.6], [9, 0.9], [13.4, 2.6], [16.4, 7], [17, 11]], body, STONE.outline);
        shape(brush, [[4.8, 3], [9, 1.3], [12.8, 3], [10, 5.6], [5.6, 5.8]], STONE.light);
        shape(brush, [[10.2, 5.8], [13, 3.2], [16, 7.2], [16.6, 10.7], [11, 10.7]], STONE.dark);
        line(brush, [[6, 6.4], [5, 8.6], [6, 10]], OUTLINE.detail, STONE.outline);
        for (const x of [1.6, 3, 4.4, 13, 14.8, 16.2]) {
            blade(brush, { x, y: SIZE.height, height: 2.8, lean: (x - 9) * 0.12, thickness: 0.9, color: FOLIAGE[season].base });
        }
    }),
);
