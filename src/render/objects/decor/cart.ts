import type { Season } from "../../../core/types";
import type { Brush, Point } from "../../art/brush";
import { blade, brushTexture, dab, line, ring, roundLight, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { BARK, CLOTH, FISHING, HAY, IRON, MOSS, PRODUCE, WOOD } from "../../tokens/materials";
import { simpleProp } from "../shared/prop";

const SIZE = { width: 54, height: 32 };
const BED = { left: 17, right: 49, top: 12, bottom: 21 };
const WHEEL = { x: 34, y: 23, radius: 8 };
const SPOKES = 8;

const LOADS: Record<Season, (brush: Brush) => void> = {
    spring: paintSeedSacks,
    summer: paintMelons,
    autumn: paintPumpkins,
    winter: paintFirewood,
};

export const cart = simpleProp(2, (season) =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        LOADS[season](brush);
        paintShaft(brush);
        paintBed(brush);
        paintWheel(brush);
    }),
);

function paintShaft(brush: Brush): void {
    const shaft: Point[] = [[BED.left + 4, BED.bottom - 1], [9, BED.bottom - 1.4], [2, BED.bottom - 4]];
    const rest: Point[] = [[11, BED.bottom - 1], [10, SIZE.height - 1.4]];
    for (const pole of [rest, shaft]) {
        line(brush, pole, 2.8, WOOD.outline);
        line(brush, pole, 1.8, WOOD.base);
    }
    line(brush, shaft.map(([x, y]): Point => [x, y - 0.5]), 0.6, WOOD.light);
    line(brush, [[2, BED.bottom - 4], [4.4, BED.bottom - 3.1]], 2.8, IRON);
}

function paintBed(brush: Brush): void {
    const { left, right, top, bottom } = BED;
    const side: Point[] = [[left - 1.6, top], [right + 1.6, top], [right, bottom], [left, bottom]];
    shape(brush, side, sideLight(brush, left, right, [WOOD.light, WOOD.base, WOOD.dark]), WOOD.outline, OUTLINE.building);
    for (const y of [top + 3, top + 6]) line(brush, [[left - 0.8, y], [right + 0.8, y]], OUTLINE.object, WOOD.outline);
    line(brush, [[left - 0.6, top + 0.9], [right + 0.6, top + 0.9]], 0.7, WOOD.light);
    for (const x of [left + 2.6, (left + right) / 2, right - 2.6]) {
        line(brush, [[x, top - 1.6], [x, bottom]], 2.8, WOOD.outline);
        line(brush, [[x, top - 1.4], [x, bottom - 0.4]], 1.8, WOOD.base);
    }
}

function paintWheel(brush: Brush): void {
    const { x, y, radius } = WHEEL;
    ring(brush, x, y, radius - 0.9, radius - 0.9, 3, WOOD.outline);
    ring(brush, x, y, radius - 0.9, radius - 0.9, 1.8, WOOD.base);
    ring(brush, x - 0.3, y - 0.3, radius - 0.9, radius - 0.9, 0.5, WOOD.light);
    for (let spoke = 0; spoke < SPOKES; spoke++) {
        const angle = (spoke / SPOKES) * Math.PI * 2 + 0.2;
        const tip: Point = [x + Math.cos(angle) * (radius - 1.8), y + Math.sin(angle) * (radius - 1.8)];
        line(brush, [[x, y], tip], 1.7, WOOD.outline);
        line(brush, [[x, y], tip], 0.9, WOOD.light);
    }
    dab(brush, x, y, 2.2, 2.2, WOOD.outline);
    dab(brush, x, y, 1.5, 1.5, WOOD.light);
    dab(brush, x, y, 0.6, 0.6, IRON);
}

function paintSeedSacks(brush: Brush): void {
    for (const x of [29, 37]) {
        for (const lean of [-2.4, 0, 2.4]) blade(brush, { x: x + lean, y: 6, height: 4.6, lean, thickness: 1.8, color: MOSS.base });
    }
    for (const x of [23.5, 42.5, 33]) {
        dab(brush, x, 10, 6, 6.4, WOOD.outline);
        dab(brush, x, 10, 5.5, 5.9, roundLight(brush, x, 10, 5.5, 5.9, [CLOTH.fold, CLOTH.dark, FISHING.rope]));
        line(brush, [[x - 2.2, 5.2], [x + 2.2, 5.2]], 1.2, WOOD.dark);
    }
}

function paintMelons(brush: Brush): void {
    for (const [x, y] of [[29, 6.6], [38, 6.4], [23, 9.6], [33.4, 10], [43, 9.6]]) {
        dab(brush, x, y, 5.2, 4.8, MOSS.dark);
        dab(brush, x, y, 4.7, 4.3, roundLight(brush, x, y, 4.7, 4.3, [MOSS.light, MOSS.base, MOSS.dark]));
        for (const bend of [-2.6, 0, 2.6]) line(brush, [[x + bend * 0.5, y - 4], [x + bend, y], [x + bend * 0.5, y + 4]], 0.6, MOSS.dark);
    }
}

function paintPumpkins(brush: Brush): void {
    for (const [x, y] of [[29, 6.6], [38.6, 6.2], [23, 9.6], [33.6, 10], [43.4, 9.6]]) {
        dab(brush, x, y, 5.5, 4.6, HAY.outline);
        for (const [offset, tone] of [[-2.6, PRODUCE.gold], [2.6, HAY.dark], [0, PRODUCE.orange]] as const) dab(brush, x + offset, y, 2.6, 4, tone);
        line(brush, [[x, y - 3.8], [x + 0.8, y - 6]], 1.4, MOSS.dark);
    }
}

function paintFirewood(brush: Brush): void {
    for (const [row, count] of [4, 3].entries()) {
        for (let log = 0; log < count; log++) {
            const x = 22 + row * 3.6 + log * 7.4;
            const y = 9.6 - row * 5.6;
            dab(brush, x, y, 4, 4, BARK.outline);
            dab(brush, x, y, 3.2, 3.2, WOOD.light);
            ring(brush, x, y, 1.8, 1.8, 0.5, WOOD.base);
        }
    }
}
