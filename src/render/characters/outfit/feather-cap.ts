import { curve, curvedShape, sideLight } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { EDGE } from "../layers";
import type { Hat } from "../layers";

const CROWN: CurveStep[] = [[-5.2, 0], [-7.4, -1.6, -6, -3.6], [-3, -5.6, 1, -5], [5.4, -4.4, 5.4, 0], [0, 1.6, -5.2, 0]];
const BAND: CurveStep[] = [[-5.3, -1], [0, 0.5, 5.4, -1], [5.4, 0.4], [0, 2, -5.3, 0.4]];
const FEATHER: CurveStep[] = [[3.8, -0.6], [2.4, -4.6, -1.8, -7.4], [2.8, -7.4, 4.8, -4], [5.2, -2, 3.8, -0.6]];

export function featherCap(cloth: ClothesShades, band: ClothesShades, feather: ClothesShades): Hat {
    function paintFeather(brush: Brush): void {
        curvedShape(brush, FEATHER, sideLight(brush, -1.8, 5, [feather.light, feather.base, feather.dark]), feather.outline, 0.45);
        curve(brush, [[3.8, -0.4], [3.2, -4.4, -0.4, -6.7]], 0.35, feather.outline);
    }

    return {
        paint: (brush, side) => {
            brush.save();
            brush.translate(side === "side" ? -0.2 : 0, -18.4);
            curvedShape(brush, CROWN, sideLight(brush, -6, 5.4, [cloth.light, cloth.base, cloth.dark]), cloth.outline, EDGE);
            curve(brush, [[-4.6, -3.2], [-2.6, -4.4, 0, -4.2]], 0.7, cloth.light);
            curvedShape(brush, BAND, sideLight(brush, -5.3, 5.4, [band.light, band.base, band.dark]), band.outline, 0.4);
            if (side === "back") brush.scale(-1, 1);
            paintFeather(brush);
            brush.restore();
        },
    };
}
