import { dab } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import type { Shoes } from "../layers";

export function boots({ light, base, outline }: ClothesShades): Shoes {
    return {
        paintShoe: (brush, [footX, y], side) => {
            const isProfile = side === "side";
            const x = footX + (isProfile ? 0.7 : 0);
            const radiusX = isProfile ? 2.5 : 2;
            dab(brush, x, y, radiusX + 0.4, 1.9, outline);
            dab(brush, x, y - 0.1, radiusX, 1.5, base);
            dab(brush, x - radiusX * 0.3, y - 0.7, radiusX * 0.45, 0.5, light);
        },
    };
}
