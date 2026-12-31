import { brushTexture, dab, line, ring, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { BARK, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 18, height: 13 };
const TOP = { x: 9, y: 4, radiusX: 7, radiusY: 3.3 };

export const stump = simpleProp(1, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const bark = sideLight(brush, 2, 16, [BARK.light, BARK.base, BARK.dark]);
        shape(brush, [[2, 4], [1.8, 9], [0.6, 12], [5, 11.4], [9, 12.5], [13, 11.4], [17.4, 12], [16.2, 9], [16, 4]], bark, BARK.outline);
        for (const x of [5, 8.4, 12.6]) line(brush, [[x, 7.4], [x - 0.3, 10.8]], 0.5, BARK.outline);
        dab(brush, TOP.x, TOP.y, TOP.radiusX + 0.4, TOP.radiusY + 0.4, BARK.outline);
        dab(brush, TOP.x, TOP.y, TOP.radiusX, TOP.radiusY, WOOD.light);
        for (const reach of [0.75, 0.48, 0.2]) {
            ring(brush, TOP.x, TOP.y, TOP.radiusX * reach, TOP.radiusY * reach, OUTLINE.detail, WOOD.dark);
        }
    }),
);
