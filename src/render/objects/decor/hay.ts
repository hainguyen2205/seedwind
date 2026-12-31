import { paintTexture } from "../../art/pixels";
import { grain } from "../../art/random";
import { HAY } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

const WIDTH = 28;
const TOP_DEPTH = 6;

export const hay = simpleProp(2, () =>
    paintTexture(WIDTH, HEIGHT.hay, (painter) => {
        painter.shade(0, 0, WIDTH, HEIGHT.hay, (x, y) => {
            const isCorner = Math.min(x, WIDTH - x) + Math.min(y, HEIGHT.hay - y) < 1.5;
            if (isCorner) return null;
            if (x < 0.7 || x > WIDTH - 0.7 || y < 0.7 || y > HEIGHT.hay - 0.7) return HAY.outline;
            if (Math.abs(x - 8) < 0.6 || Math.abs(x - 20) < 0.6) return HAY.outline;
            const straw = grain(x / 4, y);
            if (y < TOP_DEPTH) return straw > 0.75 ? HAY.base : HAY.light;
            if (y < TOP_DEPTH + 0.7) return HAY.dark;
            return straw > 0.78 ? HAY.light : straw < 0.25 ? HAY.dark : HAY.base;
        });
    }),
);
