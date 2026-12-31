import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { COW } from "../../tokens/animals";
import { HEIGHT } from "../../tokens/scale";
import type { PropBuilder } from "../shared/prop";

const WIDTH = 40;
const FEET = HEIGHT.cow + 3;

export const cow: PropBuilder = (stage) => {
    const texture = paintTexture(WIDTH, FEET, paintCow);
    return ({ x, y }, seed) => {
        stage.castRoundShadow(x + 1, y - 1.5, 17, 4);
        stage.place(texture, x, y).scale.x = seed % 2 === 0 ? 1 : -1;
    };
};

function paintCow(painter: PixelPainter): void {
    for (const [x, color] of [[12, COW.shade], [27, COW.shade], [8, COW.coat], [23.5, COW.coat]] as const) {
        painter.box(x, FEET - 11, 4.5, 11, COW.outline, color, 0.6);
        painter.rect(x + 0.5, FEET - 2.5, 3.5, 2, COW.outline);
    }
    painter.rect(4.5, 7, 1.5, 11, COW.outline);
    painter.disc(5.2, 18, 1.6, 2.4, COW.patchDark);
    painter.shade(4, 3, 33, FEET - 6, (x, y) => {
        const bodyBottom = FEET - 7.5;
        const fromX = Math.max(0, Math.abs(x - 18.5) - 9) / 4.5;
        const middle = (5 + bodyBottom) / 2;
        const fromY = Math.max(0, Math.abs(y - middle) - 3) / ((bodyBottom - 5) / 2 - 3);
        const edge = Math.hypot(fromX, fromY);
        if (edge > 1) return null;
        if (edge > 0.86) return COW.outline;
        const isPatch = Math.hypot((x - 12) / 4.6, (y - 8.5) / 4) < 1 || Math.hypot((x - 24) / 4, (y - 13.5) / 3.6) < 1;
        const isLow = y > bodyBottom - 4;
        if (isPatch) return isLow ? COW.patchDark : COW.patch;
        return isLow ? COW.shade : COW.coat;
    });
    painter.disc(18, FEET - 6.8, 2.6, 1.8, COW.muzzleDark);
    painter.disc(18, FEET - 7.2, 2, 1.4, COW.muzzle);
    painter.rect(28.8, 0.8, 1.4, 3.4, COW.horn);
    painter.rect(35, 0.8, 1.4, 3.4, COW.horn);
    painter.disc(27, 5.6, 2.8, 1.6, COW.outline);
    painter.disc(27.2, 5.6, 2, 0.9, COW.patch);
    painter.disc(32.6, 7.4, 4.8, 5.4, COW.outline);
    painter.disc(32.6, 7.4, 4.1, 4.7, COW.coat);
    painter.disc(30.6, 5.6, 2, 2.6, COW.patch);
    painter.disc(34, 11.6, 4.4, 3.2, COW.outline);
    painter.disc(34, 11.6, 3.7, 2.5, COW.muzzle);
    for (const x of [32.6, 35.2]) painter.rect(x, 11, 0.8, 1, COW.muzzleDark);
    for (const x of [30.8, 34.4]) painter.rect(x, 6.2, 1, 1.6, COW.eye);
}
