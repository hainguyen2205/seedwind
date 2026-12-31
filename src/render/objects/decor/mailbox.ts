import { paintTexture } from "../../art/pixels";
import { GLASS, PAINTED_METAL, WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

export const mailbox = simpleProp(1, () =>
    paintTexture(16, HEIGHT.mailbox, (painter) => {
        painter.box(6, 9, 3.5, HEIGHT.mailbox - 9, WOOD.outline, WOOD.base, 0.5);
        painter.rect(6.5, 9, 1, HEIGHT.mailbox - 9.5, WOOD.light);
        painter.disc(5, 5, 4, 4.5, PAINTED_METAL.outline);
        painter.disc(10, 5, 4, 4.5, PAINTED_METAL.outline);
        painter.rect(5, 0.5, 5, 9.5, PAINTED_METAL.outline);
        painter.rect(1, 5, 13, 5.5, PAINTED_METAL.outline);
        painter.disc(5, 5, 3.4, 3.9, PAINTED_METAL.base);
        painter.disc(10, 5, 3.4, 3.9, PAINTED_METAL.dark);
        painter.rect(5, 1.2, 5, 8.3, PAINTED_METAL.dark);
        painter.rect(1.6, 5, 6.8, 4.8, PAINTED_METAL.base);
        painter.rect(8.4, 5, 5, 4.8, PAINTED_METAL.dark);
        painter.rect(3, 2.5, 3, 1, GLASS.light);
        painter.rect(3, 6, 4, 0.5, PAINTED_METAL.outline);
        painter.rect(14, 2, 1, 5, PAINTED_METAL.flag);
        painter.rect(14, 2, 2, 2, PAINTED_METAL.flag);
    }),
);
