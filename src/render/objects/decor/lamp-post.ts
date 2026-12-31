import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { IRON, LAMP, STONE, WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 20, height: HEIGHT.lampPost };
const POST_X = 6;
const LAMP_X = 14;
export const LAMP_POST_OFFSET = POST_X - SIZE.width / 2;

export const lampPost = simpleProp(1, () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        const { height } = SIZE;
        const post = sideLight(brush, POST_X - 1.6, POST_X + 1.6, [WOOD.light, WOOD.base, WOOD.dark]);
        shape(brush, [[POST_X - 1.5, 2], [POST_X + 1.5, 2], [POST_X + 1.5, height - 2], [POST_X - 1.5, height - 2]], post, WOOD.outline);
        shape(brush, [[POST_X - 3.4, height - 4.4], [POST_X + 3.4, height - 4.4], [POST_X + 4.2, height - 0.6], [POST_X - 4.2, height - 0.6]], STONE.base, STONE.outline);
        line(brush, [[POST_X, 4], [LAMP_X, 4]], 2, WOOD.outline);
        line(brush, [[POST_X, 3.8], [LAMP_X, 3.8]], 1, WOOD.light);
        line(brush, [[POST_X + 1, 9], [POST_X + 5, 4.6]], 1.2, WOOD.outline);
        line(brush, [[LAMP_X, 4.6], [LAMP_X, 7.4]], 0.5, IRON);
        shape(brush, [[LAMP_X - 3.4, 9.6], [LAMP_X, 7], [LAMP_X + 3.4, 9.6]], WOOD.dark, WOOD.outline);
        shape(brush, [[LAMP_X - 2.6, 9.8], [LAMP_X + 2.6, 9.8], [LAMP_X + 2, 15.6], [LAMP_X - 2, 15.6]], LAMP.glow, WOOD.outline);
        dab(brush, LAMP_X, 13, 1.1, 1.7, LAMP.core);
        line(brush, [[LAMP_X - 2.2, 15.9], [LAMP_X + 2.2, 15.9]], 1, WOOD.outline);
    }),
);
