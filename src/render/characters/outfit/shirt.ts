import { curvedShape, line, sideLight } from "../../art/brush";
import type { CurveStep, Point } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { EDGE, paintLimb } from "../layers";
import type { Top } from "../layers";

const FACING_TORSO: CurveStep[] = [[-3.4, -12.4], [0, -13, 3.4, -12.4], [4.4, -10, 4.4, -6], [0, -4.8, -4.4, -6], [-4.4, -10, -3.4, -12.4]];
const PROFILE_TORSO: CurveStep[] = [[-2.4, -12.4], [0.4, -13, 2.4, -12.2], [3.6, -9.6, 3.3, -6], [0, -4.8, -3.1, -6], [-3.4, -10, -2.4, -12.4]];

export function shirt({ light, base, dark, outline }: ClothesShades): Top {
    return {
        paintTorso: (brush, side) => {
            const isProfile = side === "side";
            const reach = isProfile ? 3.3 : 4.4;
            curvedShape(brush, isProfile ? PROFILE_TORSO : FACING_TORSO, sideLight(brush, -reach, reach, [light, base, dark]), outline, EDGE);
        },
        paintSleeve: (brush, { shoulder, elbow, hand }) => {
            const points = [shoulder, elbow, hand];
            paintLimb(brush, points, 2.3, base, outline);
            line(brush, points.map(([x, y]): Point => [x - 0.5, y - 0.1]), 0.7, light);
        },
    };
}
