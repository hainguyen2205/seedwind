import { curve, curvedShape, dab, sideLight } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import type { HairShades } from "../../tokens/person";
import type { Hair } from "../layers";
import type { Side } from "../skeleton";

const LOCKS: Record<Side, CurveStep[]> = {
    front: [[-5.1, -15.8], [-5.4, -20.4, 0, -20.8], [5.4, -20.4, 5.1, -15.8], [4.3, -16.2, 4.1, -17.8], [2.4, -17, 1.4, -18.2], [-0.4, -16.4, -2.6, -16.8], [-2.2, -17.6, -2.4, -18], [-4, -17.6, -4.2, -16.4], [-5.1, -15.8]],
    side: [[4.4, -17.4], [3.4, -17.2, 2.4, -18.2], [1.8, -16.8, 0.9, -16.8], [0.9, -15.6, 0.3, -14.6], [-0.8, -17, -1.6, -14.8], [-2.4, -13.4, -3.4, -13.6], [-5.9, -16.2, -4.8, -19.4], [0, -21.2, 4.4, -17.4]],
    back: [[-5.1, -16], [-5.4, -20.8, 0, -21], [5.4, -20.8, 5.1, -16], [4.8, -14.4, 3.6, -13.8], [2.6, -13, 1.6, -13.6], [0, -12.6, -1.6, -13.6], [-2.6, -13, -3.6, -13.8], [-4.8, -14.4, -5.1, -16]],
};
const STRANDS: Record<Side, CurveStep[][]> = {
    front: [[[1, -19.4], [-0.6, -18, -2, -17.6]]],
    side: [[[-3.4, -18.6], [-4, -16.4, -3, -14.8]]],
    back: [[[-2.6, -18], [-3, -16, -2.4, -14.6]], [[0.4, -18.4], [0.2, -16, 0.6, -14.4]], [[3, -18], [3.4, -16, 2.8, -14.8]]],
};

export function short(shades: HairShades): Hair {
    return {
        paintBehindHead: (brush: Brush, side) => dab(brush, side === "side" ? -0.6 : 0, -17.2, 5.1, 4.2, shades.dark),
        paintOverHead: (brush, side) => {
            curvedShape(brush, LOCKS[side], sideLight(brush, -5, 5, [shades.light, shades.base, shades.dark]), shades.dark, 0.4);
            for (const strand of STRANDS[side]) curve(brush, strand, 0.4, shades.dark);
        },
    };
}
