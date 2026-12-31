import type { Texture } from "pixi.js";
import { RISE_HEIGHT, toBox } from "../../../core/grid";
import { createRandom } from "../../../core/rng";
import type { Season, StairsDef, StairsLook } from "../../../core/types";
import { blade, brushTexture, dab, line, shape } from "../../art/brush";
import type { Brush, Point } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { CUT_STONE_WALL, GROUND_COLORS } from "../../tokens/ground";
import { MOSS, WOOD } from "../../tokens/materials";
import { FOLIAGE } from "../../tokens/plants";
import type { Stage } from "../shared/stage";

type StepPainter = (brush: Brush, width: number, height: number, season: Season) => void;

const MARGIN = 4;
const LOG = { spacing: 7.6, thickness: 3.5, shadow: 0.36 };
const SLAB = { spacing: 5.6, front: 2.2 };
const CUT_STEP = 4.4;
const SIDE_BLOCK = 5;

const STEP_PAINTERS: Record<Exclude<StairsLook, "slope">, StepPainter> = {
    log_steps: paintLogs,
    old_stone: paintOldSlabs,
    cut_stone: paintCutStone,
};

export function addStairs(stage: Stage, stairs: StairsDef): void {
    if (stairs.look === "slope") return;
    const { x, y, width } = toBox(stairs);
    const height = RISE_HEIGHT[stairs.rise];
    const texture = stepsTexture(STEP_PAINTERS[stairs.look], width, height, stage.season);
    const steps = stage.place(stage.withSnow(texture, 1), x + width / 2, y + height + MARGIN);
    steps.zIndex = 0;
}

function stepsTexture(paint: StepPainter, width: number, height: number, season: Season): Texture {
    return brushTexture(width + MARGIN * 2, height + MARGIN * 2, (brush) => {
        brush.translate(MARGIN, MARGIN);
        paint(brush, width, height, season);
    });
}

function paintLogs(brush: Brush, width: number, height: number, season: Season): void {
    const random = createRandom(Math.round(width + height));
    const count = Math.round(height / LOG.spacing);
    for (let step = 0; step < count; step++) {
        const y = ((step + 0.6) / count) * height;
        const left = 2.4 + random() * 1.6;
        const right = width - 2.4 - random() * 1.6;
        const tilt = (random() - 0.5) * 1.8;
        const bow = 0.5 + random() * 0.8;
        const log = (lift: number, inset = 0): Point[] => [
            [left + inset, y - lift],
            [(left + right) / 2, y + bow + tilt / 2 - lift],
            [right - inset, y + tilt - lift],
        ];
        brush.globalAlpha = LOG.shadow;
        line(brush, log(-3.4, 1.4), 4.6, WOOD.dark);
        line(brush, log(-2.4, 1), 2.6, WOOD.outline);
        brush.globalAlpha = 1;
        line(brush, log(0), LOG.thickness + 1, WOOD.outline);
        line(brush, log(0), LOG.thickness, WOOD.dark);
        line(brush, log(0.5, 0.4), LOG.thickness * 0.55, WOOD.base);
        line(brush, log(1.1, 1.6), 0.8, WOOD.light);
        const pegX = step % 2 === 0 ? left + 3 + random() * 3 : right - 3 - random() * 3;
        line(brush, [[pegX, y + 0.2], [pegX, y + 3.4]], 2.2, WOOD.outline);
        line(brush, [[pegX, y + 0.2], [pegX, y + 3]], 1.3, WOOD.base);
        for (const tuftX of [left - 0.6, right + 0.6]) {
            for (const lean of [-1.2, 0.2, 1.4]) blade(brush, { x: tuftX + lean * 0.5, y: y + 2.4, height: 3 + random() * 1.6, lean, thickness: 0.9, color: FOLIAGE[season].base });
        }
    }
}

function paintOldSlabs(brush: Brush, width: number, height: number, season: Season): void {
    const random = createRandom(83);
    const { light, base, dark, edge } = GROUND_COLORS[season].paving;
    const count = Math.round(height / SLAB.spacing);
    const rowHeight = (height + MARGIN) / count;
    for (let step = 0; step < count; step++) {
        const top = -MARGIN / 2 + step * rowHeight;
        const middle = width * (0.35 + random() * 0.3);
        for (const [from, to] of [[random() * 3, middle - 0.6], [middle + 0.6, width - random() * 3]]) {
            const isBroken = random() < 0.25;
            const right = isBroken ? to - (to - from) * 0.4 : to;
            const sunk = random() * 1.2;
            const tilt = (random() - 0.5) * 1.2;
            const front = top + rowHeight - SLAB.front - 0.4 + sunk;
            shape(brush, [[from, front], [right, front + tilt], [right - 0.4, front + tilt + SLAB.front], [from + 0.4, front + SLAB.front]], edge, edge, OUTLINE.object);
            shape(brush, [[from + 1, top + sunk], [right - 1.4, top + sunk + tilt], [right, front + tilt], [from, front]], random() > 0.5 ? light : base, dark, OUTLINE.object);
            if (random() > 0.4) dab(brush, from + 2 + random() * 5, front - 0.6, 3, 1.1, MOSS.base);
        }
    }
}

function paintCutStone(brush: Brush, width: number, height: number): void {
    const random = createRandom(57);
    const { deep, dark, base, light } = CUT_STONE_WALL;
    const count = Math.round((height + MARGIN) / CUT_STEP);
    const stepHeight = (height + MARGIN) / count;
    for (let step = 0; step < count; step++) {
        const top = -MARGIN / 2 + step * stepHeight;
        shape(brush, [[SIDE_BLOCK, top], [width - SIDE_BLOCK, top], [width - SIDE_BLOCK, top + stepHeight], [SIDE_BLOCK, top + stepHeight]], dark, deep, OUTLINE.object);
        shape(brush, [[SIDE_BLOCK, top], [width - SIDE_BLOCK, top], [width - SIDE_BLOCK, top + stepHeight * 0.6], [SIDE_BLOCK, top + stepHeight * 0.6]], light);
        const seam = SIDE_BLOCK + (0.2 + random() * 0.6) * (width - SIDE_BLOCK * 2);
        line(brush, [[seam, top + 0.3], [seam, top + stepHeight]], OUTLINE.detail, dark);
    }
    for (const x of [0, width - SIDE_BLOCK]) {
        shape(brush, [[x, 0], [x + SIDE_BLOCK, 0], [x + SIDE_BLOCK, height + 1], [x, height + 1]], base, deep, OUTLINE.object);
        shape(brush, [[x - 0.6, -2.4], [x + SIDE_BLOCK + 0.6, -2.4], [x + SIDE_BLOCK + 0.6, 1], [x - 0.6, 1]], light, deep, OUTLINE.object);
    }
}
