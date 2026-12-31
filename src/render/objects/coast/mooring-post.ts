import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import type { Point } from "../../art/brush";
import { FISHING, MOSS, SANDSTONE, WOOD } from "../../tokens/materials";
import type { PropBuilder } from "../shared/prop";

const SIZE = { width: 26, height: 46 };
export const POST_ROPE_HEIGHT = 27;

export const mooringPost: PropBuilder = (stage) => {
    const texture = stage.withSnow(postTexture(), 1);
    return ({ x, y }) => {
        stage.castRoundShadow(x + 1, y - 1, SIZE.width * 0.45, 4);
        stage.place(texture, x, y, 1);
    };
};

const postTexture = () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { light, base, dark, deep, outline } = SANDSTONE;
        shape(brush, [[4, 9], [22, 9], [23.6, 44], [2.4, 44]], sideLight(brush, 3, 23, [light, base, deep]), outline, 0.9);
        shape(brush, [[2.2, 4.4], [5, 1.4], [21, 1.4], [23.8, 4.4], [23, 11], [3, 11]], sideLight(brush, 2, 24, [light, base, dark]), outline, 0.9);
        for (const y of [16.4, 19.2, 22]) {
            const turn: Point[] = [[3.2, y], [13, y + 1.8], [22.8, y]];
            line(brush, turn, 2.5, WOOD.outline);
            line(brush, turn, 1.6, FISHING.rope);
        }
        for (const [x, radius] of [[7, 3], [16, 3.8], [21, 2]]) dab(brush, x, 42, radius, 1.8, MOSS.base);
        line(brush, [[9, 28], [11, 34], [9.4, 37]], 0.6, outline);
    });
