import { brushTexture, line } from "../../art/brush";
import { DRIFTWOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

export const driftwood = simpleProp(1, () =>
    brushTexture(52, 20, (brush) => {
        line(brush, [[4, 14], [26, 10], [46, 12]], 6.6, DRIFTWOOD.outline);
        line(brush, [[4, 14], [26, 10], [46, 12]], 5, DRIFTWOOD.base);
        line(brush, [[5, 12.8], [26, 8.8], [45, 10.8]], 1.4, DRIFTWOOD.light);
        line(brush, [[28, 10], [35, 3]], 3.4, DRIFTWOOD.outline);
        line(brush, [[28, 10], [35, 3]], 2.2, DRIFTWOOD.base);
    }),
);
