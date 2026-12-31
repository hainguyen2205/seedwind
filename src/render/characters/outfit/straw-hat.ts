import { curve, curvedShape, dab, sideLight } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { EDGE } from "../layers";
import type { Hat } from "../layers";

const CROWN: CurveStep[] = [[-4.7, -0.2], [-4.9, -4.6, -2.8, -5.8], [0, -6.9, 2.8, -5.8], [4.9, -4.6, 4.7, -0.2], [0, 1.5, -4.7, -0.2]];
const BAND: CurveStep[] = [[-4.75, -1.9], [0, -0.3, 4.75, -1.9], [4.7, -0.2], [0, 1.5, -4.7, -0.2]];

export function strawHat(straw: ClothesShades, band: ClothesShades): Hat {
    function paintBrim(brush: Brush): void {
        dab(brush, 0, 0.3, 8.6, 2.5, straw.outline);
        dab(brush, 0, 0, 8.1, 2.05, sideLight(brush, -8, 8, [straw.light, straw.base, straw.dark]));
        for (const reach of [0.66, 0.86]) {
            brush.beginPath();
            brush.ellipse(0, 0, 8.1 * reach, 2.05 * reach, 0, 0.1, Math.PI - 0.1);
            brush.strokeStyle = straw.dark;
            brush.lineWidth = 0.35;
            brush.stroke();
        }
    }

    return {
        paint: (brush, side) => {
            brush.save();
            brush.translate(side === "side" ? 0.5 : 0, -19);
            brush.rotate(-0.035);
            paintBrim(brush);
            curvedShape(brush, CROWN, sideLight(brush, -4.8, 4.8, [straw.light, straw.base, straw.dark]), straw.outline, EDGE);
            curvedShape(brush, BAND, sideLight(brush, -4.8, 4.8, [band.light, band.base, band.dark]), band.outline, 0.4);
            curve(brush, [[-3.4, -4.2], [-2.6, -5.4, -1, -5.8]], 0.7, straw.light);
            curve(brush, [[-3, -2.8], [0.4, -1.8, 3.6, -3]], 0.3, straw.dark);
            brush.restore();
        },
    };
}
