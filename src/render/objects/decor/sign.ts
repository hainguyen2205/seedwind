import { paintTexture } from "../../art/pixels";
import { WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

export const sign = simpleProp(1, () =>
    paintTexture(24, HEIGHT.sign, (painter) => {
        painter.box(10.5, 1, 3.5, HEIGHT.sign - 1, WOOD.outline, WOOD.base, 0.5);
        painter.rect(11, 1.5, 1, HEIGHT.sign - 2, WOOD.light);
        painter.shade(0, 2, 24, 13, (x, y) => {
            const point = 24 - Math.abs(y - 7.5) * 0.8;
            if (x > point) return null;
            if (x < 0.5 || x > point - 0.8 || y < 2.5 || y > 12.5) return WOOD.outline;
            if (y < 3.5) return WOOD.light;
            const isWriting = (y > 5.4 && y < 6.4 && x > 3 && x < 17 && x % 5 > 0.8) || (y > 8.4 && y < 9.4 && x > 3 && x < 13 && x % 4 > 0.8);
            return isWriting ? WOOD.outline : y > 11.5 ? WOOD.dark : WOOD.base;
        });
    }),
);
