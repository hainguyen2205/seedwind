import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import type { Brush, Point } from "../../art/brush";
import { BRASS, HARP_STRING, STONE, WOOD } from "../../tokens/materials";
import { HARP } from "../../tokens/motion";
import { HEIGHT } from "../../tokens/scale";
import { SPIRIT_COLORS, SPIRITS } from "../../tokens/spirits";
import type { PropBuilder } from "../shared/prop";
import { createGustMeter } from "../shared/wind";

const SIZE = { width: 46, height: HEIGHT.windHarp };
const MIDDLE = SIZE.width / 2;
const ARCH = { top: 3.4, shoulder: 21, half: 17 };
const BOX = { top: SIZE.height - 14, bottom: SIZE.height - 7 };
const STRING_GAP = 2.9;
const STRINGS_PER_SIDE = 4;

export const windHarp: PropBuilder = (stage) => {
    const frame = stage.withSnow(brushTexture(SIZE.width, SIZE.height, paintFrame), 1);
    const singing = brushTexture(SIZE.width, SIZE.height, (brush) => paintStrings(brush, 1.1, HARP_STRING.singing));
    return ({ x, y }) => {
        stage.castRoundShadow(x + 2, y - 1, SIZE.width * 0.45, 4);
        stage.place(frame, x, y, 1);
        const glow = stage.place(singing, x, y, 1);
        glow.zIndex = y + 0.1;
        const gust = createGustMeter(x, y);
        stage.animate(({ wind }) => {
            glow.alpha = Math.min(1, gust.power(wind)) * HARP.brightness;
        });
    };
};

function paintFrame(brush: Brush): void {
    const { height } = SIZE;
    const arch = archPoints();
    for (const side of [-1, 1]) {
        const x = MIDDLE + side * ARCH.half;
        const foot = sideLight(brush, x - 5, x + 5, [STONE.light, STONE.base, STONE.dark]);
        shape(brush, [[x - 4, height - 6.4], [x + 4, height - 6.4], [x + 5, height - 0.8], [x - 5, height - 0.8]], foot, STONE.outline);
    }
    line(brush, arch, 5.4, WOOD.outline);
    line(brush, arch, 4.2, WOOD.dark);
    line(brush, arch.map(([x, y]) => [x - 0.5, y - 0.4]), 2.9, WOOD.base);
    line(brush, arch.map(([x, y]) => [x - 1.1, y - 0.9]), 0.8, WOOD.light);

    const left = MIDDLE - ARCH.half;
    const right = MIDDLE + ARCH.half;
    shape(brush, [[left - 0.4, BOX.top], [right + 0.4, BOX.top], [right - 1.6, BOX.bottom], [left + 1.6, BOX.bottom]], WOOD.base, WOOD.outline);
    line(brush, [[left + 1, BOX.top + 1], [right - 1, BOX.top + 1]], 0.9, WOOD.light);
    dab(brush, MIDDLE, BOX.top + 3.9, 3.4, 1.7, WOOD.outline);

    paintStrings(brush, 0.6, HARP_STRING.still);
    SPIRITS.forEach((spirit, index) => {
        const x = MIDDLE + (index - 1.5) * 7.2;
        const y = archHeightAt(x) - 0.2;
        dab(brush, x, y, 1.9, 1.9, WOOD.outline);
        dab(brush, x, y, 1.4, 1.4, SPIRIT_COLORS[spirit].base);
        dab(brush, x - 0.4, y - 0.4, 0.5, 0.5, SPIRIT_COLORS[spirit].light);
    });
}

function paintStrings(brush: Brush, width: number, color: string): void {
    for (let string = -STRINGS_PER_SIDE; string <= STRINGS_PER_SIDE; string++) {
        const x = MIDDLE + string * STRING_GAP;
        line(brush, [[x, archHeightAt(x) + 2.6], [x, BOX.top - 0.4]], width, color);
        dab(brush, x, BOX.top - 0.2, 0.7, 0.7, BRASS);
    }
}

function archPoints(): Point[] {
    const points: Point[] = [[MIDDLE - ARCH.half, SIZE.height - 6]];
    for (let turn = 0; turn <= 16; turn++) {
        const angle = Math.PI * (1 - turn / 16);
        points.push([MIDDLE + Math.cos(angle) * ARCH.half, ARCH.shoulder - Math.sin(angle) * (ARCH.shoulder - ARCH.top)]);
    }
    return [...points, [MIDDLE + ARCH.half, SIZE.height - 6]];
}

function archHeightAt(x: number): number {
    const across = Math.min(1, Math.abs(x - MIDDLE) / ARCH.half);
    return ARCH.shoulder - Math.sqrt(1 - across * across) * (ARCH.shoulder - ARCH.top);
}
