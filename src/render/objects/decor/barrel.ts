import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { GLASS, STONE, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 15, height: 16 };
const RIM = { x: 7.5, y: 3.4, radiusX: 6.4, radiusY: 2.6 };

export const barrel = simpleProp(1, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const staves = sideLight(brush, 1, 14, [WOOD.light, WOOD.base, WOOD.dark]);
        shape(brush, [[1.1, 3.4], [0.6, 8.6], [1.8, 14], [4.4, 15.4], [10.6, 15.4], [13.2, 14], [14.4, 8.6], [13.9, 3.4]], staves, WOOD.outline);
        for (const x of [4.2, 7.5, 10.8]) line(brush, [[x, 6], [x, 15]], OUTLINE.detail, WOOD.dark);
        for (const y of [7.4, 12]) line(brush, [[0.9, y], [4, y + 1], [7.5, y + 1.3], [11, y + 1], [14.1, y]], 1, STONE.dark);
        dab(brush, RIM.x, RIM.y, RIM.radiusX + 0.4, RIM.radiusY + 0.4, WOOD.outline);
        dab(brush, RIM.x, RIM.y, RIM.radiusX, RIM.radiusY, WOOD.light);
        dab(brush, RIM.x, RIM.y + 0.2, RIM.radiusX - 0.9, RIM.radiusY - 0.6, GLASS.base);
        dab(brush, RIM.x - 1.6, RIM.y - 0.3, 2, 0.5, GLASS.shine);
    }),
);
