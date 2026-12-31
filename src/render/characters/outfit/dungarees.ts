import { curve, curvedShape, dab, line, sideLight } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { EDGE, paintLimb } from "../layers";
import type { Bottom } from "../layers";
import type { Side } from "../skeleton";

const CLOTH: Record<Side, CurveStep[]> = {
    front: [[-2.6, -10.4], [2.6, -10.4], [2.9, -8.4], [4.5, -8, 4.5, -5.8], [0, -4.6, -4.5, -5.8], [-4.5, -8, -2.9, -8.4]],
    back: [[-4.4, -8.6], [0, -9.4, 4.4, -8.6], [4.5, -5.8], [0, -4.6, -4.5, -5.8]],
    side: [[-3.2, -8.6], [1, -8.8], [1.8, -10.6], [3.1, -10.4], [3.7, -8, 3.4, -5.8], [0, -4.6, -3.2, -5.8]],
};

export function dungarees({ light, base, dark, outline }: ClothesShades, button: string): Bottom {
    const paintStraps: Record<Side, (brush: Brush) => void> = {
        front: (brush) => {
            for (const x of [-2.1, 2.1]) {
                line(brush, [[x * 1.2, -12.2], [x, -10]], 1.3, base);
                dab(brush, x, -9.8, 0.55, 0.55, button);
            }
            curve(brush, [[-1.4, -8.6], [0, -7.2, 1.4, -8.6]], 0.45, dark);
        },
        back: (brush) => {
            for (const x of [-1, 1]) line(brush, [[x * 2.8, -12], [-x * 1.8, -8.8]], 1.3, base);
        },
        side: (brush) => {
            curve(brush, [[2.4, -10.4], [0.8, -12.4, -1.8, -11.4], [-2.6, -10, -2.6, -8.6]], 1.1, base);
            dab(brush, 2.3, -10, 0.5, 0.5, button);
        },
    };

    return {
        coversTop: true,
        paintLeg: (brush, { hip, knee, foot }, isFar) => {
            const ankle = foot[1] - 0.7;
            paintLimb(brush, [hip, knee, [foot[0], ankle]], 3.5, isFar ? dark : base, outline);
            if (!isFar) line(brush, [[hip[0] - 0.9, hip[1] + 1], [knee[0] - 0.9, knee[1]], [foot[0] - 0.9, ankle - 0.9]], 0.7, light);
        },
        paintWaist: (brush, side) => {
            const reach = side === "side" ? 3.3 : 4.4;
            curvedShape(brush, CLOTH[side], sideLight(brush, -reach, reach, [light, base, dark]), outline, EDGE);
            paintStraps[side](brush);
        },
    };
}
