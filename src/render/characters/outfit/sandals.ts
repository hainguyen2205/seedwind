import { curve, dab } from "../../art/brush";
import type { ClothesShades } from "../../tokens/clothes";
import { SKIN } from "../../tokens/person";
import type { Shoes } from "../layers";

export function sandals({ base, outline }: ClothesShades): Shoes {
    return {
        paintShoe: (brush, [footX, y], side) => {
            const isProfile = side === "side";
            const x = footX + (isProfile ? 0.7 : 0);
            const reach = isProfile ? 2.3 : 1.8;
            dab(brush, x, y + 0.5, reach + 0.4, 1.3, outline);
            dab(brush, x, y - 0.1, reach, 1.25, SKIN.outline);
            dab(brush, x, y - 0.15, reach - 0.35, 0.95, SKIN.base);
            curve(brush, [[x - reach + 0.4, y + 0.3], [x, y - 1.3, x + reach - 0.4, y + 0.3]], 0.75, base);
        },
    };
}
