import { brushTexture, curve, curvedShape, dab, shape } from "../../art/brush";
import { CONCH } from "../../tokens/coast";
import { GROUND_COLORS } from "../../tokens/ground";
import { simpleProp } from "../shared/prop";

export const giantConch = simpleProp(1, (season) =>
    brushTexture(64, 50, (brush) => {
        const { outline, shade, base, light, lip, inside } = CONCH;
        const { sand } = GROUND_COLORS[season];
        const pearl = brush.createLinearGradient(6, 8, 50, 46);
        pearl.addColorStop(0, light);
        pearl.addColorStop(0.6, base);
        pearl.addColorStop(1, shade);
        curvedShape(brush, [[6, 34], [8, 14, 30, 8], [52, 6, 60, 20], [52, 30, 46, 38], [28, 50, 12, 44], [4, 42, 6, 34]], pearl, outline, 1.2);
        curve(brush, [[34, 8], [46, 22, 38, 42]], 1.6, shade);
        curve(brush, [[44, 9], [52, 18, 47, 36]], 1.6, shade);
        curve(brush, [[51, 11], [56, 18, 52, 29]], 1.6, shade);
        for (const [x, y] of [[22, 9], [31, 6], [40, 5]]) shape(brush, [[x - 3, y + 3], [x, y - 3], [x + 4, y + 3]], light, outline, 0.8);
        curvedShape(brush, [[8, 36], [14, 20, 28, 24], [32, 34, 22, 42], [12, 45, 8, 36]], lip, outline, 0.9);
        curvedShape(brush, [[12, 36], [16, 26, 25, 28], [27, 35, 20, 39], [14, 41, 12, 36]], inside);
        for (let index = 0; index < 9; index++) dab(brush, 10 + index * 5.4, 46 + (index % 2), 5, 2.6, index % 2 ? sand.base : sand.light);
    }),
);
