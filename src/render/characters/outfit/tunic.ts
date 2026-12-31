import { curve, curvedShape, line, shape, sideLight } from "../../art/brush";
import type { Brush, CurveStep, Point } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { SKIN } from "../../tokens/person";
import { EDGE, paintLimb } from "../layers";
import type { Top } from "../layers";

const FACING_TORSO: CurveStep[] = [[-3.4, -12.4], [0, -13, 3.4, -12.4], [4.1, -10, 3.9, -8.4], [4.8, -6.6, 5, -4.7], [0, -3.5, -5, -4.7], [-4.8, -6.6, -3.9, -8.4], [-4.1, -10, -3.4, -12.4]];
const PROFILE_TORSO: CurveStep[] = [[-2.4, -12.4], [0.4, -13, 2.4, -12.2], [3.4, -10, 3.1, -8.4], [3.9, -6.6, 4, -4.7], [0, -3.6, -3.9, -4.7], [-3.6, -6.8, -2.9, -8.4], [-3.4, -10, -2.4, -12.4]];

export function tunic({ light, base, dark, outline }: ClothesShades, trim: ClothesShades, kites: string[]): Top {
    function paintKite(brush: Brush, x: number, y: number, color: string): void {
        shape(brush, [[x, y - 0.8], [x + 0.65, y], [x, y + 0.8], [x - 0.65, y]], color);
    }

    return {
        paintTorso: (brush, side) => {
            const isProfile = side === "side";
            const reach = isProfile ? 3.9 : 5;
            curvedShape(brush, isProfile ? PROFILE_TORSO : FACING_TORSO, sideLight(brush, -reach, reach, [light, base, dark]), outline, EDGE);
            curve(brush, [[-reach + 0.35, -5.4], [0, -4.3, reach - 0.35, -5.4]], 1.1, trim.light);
            kites.forEach((color, index) => paintKite(brush, (index - (kites.length - 1) / 2) * reach * 0.5, -5 + (index % 2) * 0.1, color));
            curve(brush, [[-reach * 0.76, -8.4], [0, -7.6, reach * 0.76, -8.4]], 0.9, trim.dark);
        },
        paintSleeve: (brush, { shoulder, elbow, hand }) => {
            paintLimb(brush, [elbow, hand], 1.7, SKIN.base, SKIN.outline);
            paintLimb(brush, [shoulder, elbow], 2.6, base, outline);
            line(brush, [shoulder, elbow].map(([x, y]): Point => [x - 0.5, y - 0.1]), 0.8, light);
        },
    };
}
