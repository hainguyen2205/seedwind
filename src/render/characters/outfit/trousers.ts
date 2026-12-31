import { curvedShape, line, sideLight } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { SKIN } from "../../tokens/person";
import { EDGE, paintLimb } from "../layers";
import type { Bottom } from "../layers";

const ANKLE_HEIGHT = 1.5;

export function rolledTrousers({ light, base, dark, outline }: ClothesShades): Bottom {
    return {
        coversTop: false,
        paintLeg: (brush, { hip, knee, foot }, isFar) => {
            const cuff = foot[1] - ANKLE_HEIGHT;
            paintLimb(brush, [[foot[0], cuff], foot], 1.9, isFar ? SKIN.dark : SKIN.base, SKIN.outline);
            paintLimb(brush, [hip, knee, [foot[0], cuff - 0.4]], 3.3, isFar ? dark : base, outline);
            line(brush, [[foot[0] - 1.3, cuff + 0.7], [foot[0] + 1.3, cuff + 0.7]], 0.9, isFar ? base : light);
        },
        paintWaist: (brush, side) => {
            const reach = side === "side" ? 3.2 : 4.2;
            curvedShape(brush, [[-reach, -8.4], [reach, -8.4], [reach, -5.8], [0, -4.7, -reach, -5.8]], sideLight(brush, -reach, reach, [light, base, dark]), outline, EDGE);
        },
    };
}
