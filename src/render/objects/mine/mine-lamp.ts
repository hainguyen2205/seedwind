import { brushTexture, dab, line, shape } from "../../art/brush";
import { AGED_WOOD, LAMP, SOOT } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";
import { paintBeam } from "../shared/timber";

export const mineLamp = simpleProp(1, () =>
    brushTexture(22, 36, (brush) => {
        paintBeam(brush, [[7, 34], [7, 4]], 3);
        paintBeam(brush, [[4, 6], [17, 6]], 2.2);
        line(brush, [[15, 7], [15, 11]], 0.8, SOOT);
        const glow = brush.createRadialGradient(15, 16, 1, 15, 16, 7);
        glow.addColorStop(0, LAMP.glow);
        glow.addColorStop(1, `${LAMP.glow}00`);
        dab(brush, 15, 16, 7, 7, glow);
        shape(brush, [[12, 11], [18, 11], [18.6, 19.4], [11.4, 19.4]], LAMP.core, SOOT, 0.9);
        line(brush, [[10.8, 11], [19.2, 11]], 1.6, SOOT);
        dab(brush, 7, 34, 4.4, 1.6, AGED_WOOD.dark);
    }),
);
