import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { BRASS, PAPER, ROOF_COLORS, WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 36, height: HEIGHT.noticeBoard };
const PAPERS = [{ x: 7, y: 11, width: 6, height: 7 }, { x: 15, y: 10, width: 7, height: 9 }, { x: 24, y: 11.5, width: 5.5, height: 6 }];

export const noticeBoard = simpleProp(1, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { width, height } = SIZE;
        const roof = ROOF_COLORS[season];
        for (const x of [5.5, width - 5.5]) {
            const post = sideLight(brush, x - 1.6, x + 1.6, [WOOD.light, WOOD.base, WOOD.dark]);
            shape(brush, [[x - 1.5, 5], [x + 1.5, 5], [x + 1.5, height - 0.6], [x - 1.5, height - 0.6]], post, WOOD.outline);
        }
        shape(brush, [[3, 7], [width - 3, 7], [width - 3, 22], [3, 22]], WOOD.dark, WOOD.outline);
        shape(brush, [[4.4, 8.4], [width - 4.4, 8.4], [width - 4.4, 20.6], [4.4, 20.6]], WOOD.light);
        for (const paper of PAPERS) {
            const right = paper.x + paper.width;
            const bottom = paper.y + paper.height;
            shape(brush, [[paper.x, paper.y], [right, paper.y], [right, bottom], [paper.x, bottom]], PAPER.light, PAPER.dark, OUTLINE.detail);
            for (let y = paper.y + 2.4; y < bottom - 1; y += 1.7) line(brush, [[paper.x + 1.2, y], [right - 1.4, y]], OUTLINE.detail, PAPER.dark);
            dab(brush, paper.x + paper.width / 2, paper.y + 0.8, 0.6, 0.6, BRASS);
        }
        const tiles = sideLight(brush, 0, width, [roof.light, roof.base, roof.dark]);
        shape(brush, [[0.6, 7.4], [5, 1], [width - 5, 1], [width - 0.6, 7.4]], tiles, roof.outline);
        line(brush, [[5, 1.2], [width - 5, 1.2]], 1.2, roof.shine);
    }),
);
