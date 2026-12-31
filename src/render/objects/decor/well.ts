import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { GLASS, ROOF_COLORS, STONE, WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 38, height: HEIGHT.well };
const MIDDLE = SIZE.width / 2;
const RIM = { y: HEIGHT.well - 15, radiusX: 13, radiusY: 4.6 };
const COURSES = [[-13, -5, 4, 13], [-13, -9, 0, 8, 13]];

export const well = simpleProp(1, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { height } = SIZE;
        const roof = ROOF_COLORS[season];
        const wall = sideLight(brush, MIDDLE - 13, MIDDLE + 13, [STONE.light, STONE.base, STONE.deep]);
        dab(brush, MIDDLE, height - 5.4, 13.3, 4.9, STONE.outline);
        shape(brush, [[MIDDLE - 13, RIM.y], [MIDDLE + 13, RIM.y], [MIDDLE + 13, height - 5.4], [MIDDLE - 13, height - 5.4]], wall, STONE.outline);
        dab(brush, MIDDLE, height - 5.4, 12.8, 4.5, wall);
        COURSES.forEach((seams, row) => {
            const top = RIM.y + 3.6 + row * 5;
            const bow = (x: number) => Math.sqrt(1 - (x / 13.4) ** 2) * 4;
            line(brush, [-13, -7, 0, 7, 13].map((x) => [MIDDLE + x, top + bow(x)]), OUTLINE.detail, STONE.outline);
            for (const x of seams) line(brush, [[MIDDLE + x, top - 4 + bow(x)], [MIDDLE + x, top + bow(x)]], OUTLINE.detail, STONE.outline);
        });
        dab(brush, MIDDLE, RIM.y, RIM.radiusX + 0.8, RIM.radiusY + 0.6, STONE.outline);
        dab(brush, MIDDLE, RIM.y, RIM.radiusX + 0.2, RIM.radiusY, STONE.light);
        dab(brush, MIDDLE, RIM.y + 0.3, RIM.radiusX - 2.6, RIM.radiusY - 1.5, STONE.outline);
        dab(brush, MIDDLE, RIM.y + 1.1, RIM.radiusX - 3.4, RIM.radiusY - 2.6, GLASS.dark);
        for (const x of [MIDDLE - 12, MIDDLE + 12]) {
            const post = sideLight(brush, x - 1.4, x + 1.4, [WOOD.light, WOOD.base, WOOD.dark]);
            shape(brush, [[x - 1.3, 12], [x + 1.3, 12], [x + 1.3, RIM.y + 1.4], [x - 1.3, RIM.y + 1.4]], post, WOOD.outline);
        }
        line(brush, [[MIDDLE - 12, 18], [MIDDLE + 12, 18]], 2.2, WOOD.outline);
        line(brush, [[MIDDLE - 12, 17.7], [MIDDLE + 12, 17.7]], 1.2, WOOD.light);
        line(brush, [[MIDDLE, 18], [MIDDLE, 25]], 0.5, WOOD.outline);
        shape(brush, [[MIDDLE - 2.6, 25], [MIDDLE + 2.6, 25], [MIDDLE + 2, 30], [MIDDLE - 2, 30]], WOOD.base, WOOD.outline);
        const tiles = sideLight(brush, 1, SIZE.width - 1, [roof.light, roof.base, roof.dark]);
        shape(brush, [[1, 14], [8, 2], [SIZE.width - 8, 2], [SIZE.width - 1, 14]], tiles, roof.outline);
        line(brush, [[4.5, 8.2], [SIZE.width - 4.5, 8.2]], OUTLINE.detail, roof.outline);
        for (const x of [-10, -5, 0, 5, 10]) line(brush, [[MIDDLE + x * 0.9, 2.5], [MIDDLE + x * 1.15, 8]], OUTLINE.detail, roof.outline);
        for (const x of [-13, -7.5, -2.5, 2.5, 7.5, 13]) line(brush, [[MIDDLE + x, 8.4], [MIDDLE + x * 1.12, 13.6]], OUTLINE.detail, roof.outline);
        line(brush, [[8, 2], [SIZE.width - 8, 2]], 1.6, roof.shine);
    }),
);
