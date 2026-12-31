import { curve, curvedShape, dab, sideLight } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import type { HairShades } from "../../tokens/person";
import type { Hair } from "../layers";

const BRAID_KNOTS = [1.2, 1.15, 1];

export function braids(shades: HairShades, ribbon: string): Hair {
    const across = (brush: Brush, reach: number) => sideLight(brush, -reach, reach, [shades.light, shades.base, shades.dark]);

    function paintBraid(brush: Brush, x: number, top: number, lean: number): void {
        const length = BRAID_KNOTS.length * 1.75;
        dab(brush, x + lean, top + length + 1.2, 0.8, 1.3, shades.dark);
        BRAID_KNOTS.forEach((radius, knot) => {
            const knotX = x + (lean * knot) / BRAID_KNOTS.length;
            const knotY = top + knot * 1.75;
            dab(brush, knotX, knotY, radius + 0.35, 1.45, shades.dark);
            dab(brush, knotX, knotY - 0.1, radius, 1.05, shades.base);
            dab(brush, knotX - 0.4, knotY - 0.3, radius * 0.4, 0.4, shades.light);
        });
        dab(brush, x + lean, top + length - 0.1, 1, 0.6, ribbon);
    }

    function paintFringe(brush: Brush): void {
        for (const x of [-4.9, 4.9]) dab(brush, x, -15.8, 1.2, 2.5, shades.base);
        const fringe: CurveStep[] = [[-5, -16.4], [-5, -20, 0, -20.4], [5, -20, 5, -16.4], [3.6, -17, 3, -18], [1.6, -16.8, 0.4, -17.9], [-1.2, -16.7, -2.4, -18], [-3.4, -16.8, -5, -16.4]];
        curvedShape(brush, fringe, across(brush, 5));
        for (const x of [-1, 1]) paintBraid(brush, x * 4.7, -12.6, x * 0.3);
    }

    function paintProfile(brush: Brush): void {
        const locks: CurveStep[] = [[4.2, -18], [3, -17, 2.2, -18], [1.4, -16, 0.2, -15.8], [-0.2, -14, -1.4, -13], [-3.4, -12.4, -4.6, -13.8], [-6.2, -16.6, -5, -19.6], [0, -21, 4.2, -18]];
        curvedShape(brush, locks, across(brush, 5.2));
        curve(brush, [[-3.6, -18], [-3.8, -15.6, -2.6, -13.6]], 0.4, shades.dark);
        paintBraid(brush, -2.8, -12.6, -0.7);
    }

    function paintBack(brush: Brush): void {
        dab(brush, 0, -16.2, 5.6, 4.9, shades.dark);
        dab(brush, 0, -16.4, 5.1, 4.5, across(brush, 5));
        curve(brush, [[0, -20], [0.3, -16, 0, -12.2]], 0.45, shades.dark);
        for (const x of [-1, 1]) {
            curve(brush, [[x * 1.6, -18], [x * 3, -15.4, x * 3, -12.8]], 0.4, shades.dark);
            paintBraid(brush, x * 3.4, -12.2, x * 0.3);
        }
    }

    return {
        paintBehindHead: (brush, side) => dab(brush, side === "side" ? -0.6 : 0, -16.6, 5.5, 5, shades.dark),
        paintOverHead: (brush, side) => {
            if (side === "front") paintFringe(brush);
            else if (side === "side") paintProfile(brush);
            else paintBack(brush);
        },
    };
}
