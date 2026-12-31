import { brushTexture, curve, curvedShape, dab, line, shape, sideLight } from "../../art/brush";
import type { CurveStep } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { EDGE } from "../layers";
import type { Neckwear } from "../layers";

const TAIL_SIZE = { width: 7, height: 8 };
const TAIL: CurveStep[] = [[2.5, 0.8], [4.5, 0.8], [5.4, 3.6, 4.8, 6.8], [3.6, 6.1], [2.3, 7.1], [1.8, 3.6, 2.5, 0.8]];

export function scarf({ light, base, dark, outline }: ClothesShades): Neckwear {
    return {
        paintWrap: (brush, side) => {
            const reach = side === "side" ? 3.2 : 4;
            dab(brush, 0, -12.1, reach + 0.5, 1.95, outline);
            dab(brush, 0, -12.2, reach, 1.45, sideLight(brush, -reach, reach, [light, base, dark]));
            curve(brush, [[-reach * 0.7, -12], [0, -11, reach * 0.7, -11.9]], 0.4, dark);
        },
        tailTexture: () =>
            brushTexture(TAIL_SIZE.width, TAIL_SIZE.height, (brush) => {
                curvedShape(brush, TAIL, sideLight(brush, 1.8, 5.1, [light, base, dark]), outline, EDGE);
                line(brush, [[2.4, 5.2], [4.9, 5]], 0.5, light);
                shape(brush, [[2.6, 0.5], [4.4, 0.5], [4.2, 1.8], [2.8, 1.8]], dark);
            }),
    };
}
