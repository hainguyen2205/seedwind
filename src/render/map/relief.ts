import { elevationsOf, RISE_HEIGHT, toBox } from "../../core/grid";
import { distanceToBox } from "../../core/shapes";
import type { AreaDef, RiseKind, StairsLook } from "../../core/types";
import type { Brush } from "../art/brush";
import { createCanvas } from "../art/canvas";
import { CLIFF, RELIEF, SLOPE } from "../tokens/detail";
import type { GroundColors } from "../tokens/ground";
import { GROUND_SHADOW, OBJECT_LIGHT } from "../tokens/light";
import { cliffPainter, cutStonePainter } from "./shaders";
import type { WallPainter } from "./shaders";
import { sampled } from "./shapes";

const WALLS: Record<RiseKind, (colors: GroundColors, height: number) => WallPainter> = {
    cliff: cliffPainter,
    ledge: cliffPainter,
    terrace: (_, height) => cutStonePainter(height),
};

export interface Passage {
    look: StairsLook;
    along: number;
    toSide: number;
    bank: number;
}

export type Relief = ReturnType<typeof createRelief>;

export function createRelief(area: AreaDef, colors: GroundColors, width: number, height: number) {
    const tiers = elevationsOf(area).map(({ rise, level, height: wallHeight, distance }) => ({
        level,
        wallHeight,
        distance: sampled(distance, width, height),
        wallAt: WALLS[rise](colors, wallHeight),
        waver: rise === "terrace" ? 0 : 0.5,
    }));

    const passages = area.stairs.map((stairs) => {
        const box = { ...toBox(stairs), height: RISE_HEIGHT[stairs.rise] };
        const run = { ...box, y: box.y - SLOPE.runUp, height: box.height + SLOPE.runUp + SLOPE.runOut };
        return {
            look: stairs.look,
            run,
            toRun: distanceToBox(run, 0),
            toSteps: distanceToBox(box, 0),
            shelter: distanceToBox({ ...box, height: box.height * 2 }, 0),
        };
    });
    const carved = passages.filter(({ look }) => look !== "cut_stone");

    function passageAt(x: number, y: number, toPath: number): Passage | undefined {
        for (const { look, run, toRun, toSteps } of carved) {
            const along = (y - run.y) / run.height;
            if (along <= 0 || along >= 1 || toRun(x, y) > SLOPE.reach) continue;
            const isOldStone = look === "old_stone";
            const toSide = isOldStone ? toSteps(x, y) : toPath;
            const bank = isOldStone ? 0 : Math.sin(Math.PI * along) * SLOPE.bank;
            if (toSide < SLOPE.shoulder) return { look, along, toSide, bank };
        }
        return undefined;
    }

    function wallAt(x: number, y: number, wobble: number): string | undefined {
        for (const { distance, wallHeight, wallAt: paintWall, waver } of tiers) {
            const toEdge = distance(x, y) + wobble * waver;
            if (toEdge < 0) return undefined;
            if (distance(x, y - wallHeight) + wobble * waver < 0) return paintWall(x, y, Math.min(1, toEdge / wallHeight));
        }
        return undefined;
    }

    function lipGlowAt(x: number, y: number, wobble: number): number {
        for (const { distance, waver } of tiers) {
            const toEdge = distance(x, y) + wobble * waver;
            if (toEdge < 0) return Math.max(0, 1 + toEdge / CLIFF.lip) * CLIFF.lipGlow;
        }
        return 0;
    }

    function distanceToWall(x: number, y: number, wobble: number): number {
        let nearest = Infinity;
        for (const { distance, wallHeight, waver } of tiers) {
            const toEdge = distance(x, y) + wobble * waver;
            if (toEdge < 0) return Math.min(nearest, -toEdge);
            nearest = Math.min(nearest, distance(x, y - wallHeight) + wobble * waver);
        }
        return nearest;
    }

    function shadowAt(x: number, y: number): number {
        let shadow = 0;
        for (const { distance, wallHeight } of tiers) {
            if (distance(x, y) < 0) return shadow;
            if (distance(x, y - wallHeight) < 0) return 0;
            const toShadow = distance(x - wallHeight * RELIEF.shadowSide, y - wallHeight * (1 + RELIEF.shadowReach));
            const openness = passages.reduce((least, { shelter }) => Math.min(least, shelter(x, y) / SLOPE.unshaded), 1);
            shadow = Math.max(shadow, Math.max(0, openness) * Math.min(1, Math.max(0, 0.5 - toShadow / RELIEF.softness)));
        }
        return shadow;
    }

    function levelAt(x: number, y: number): number {
        return tiers.find(({ distance }) => distance(x, y) < 0)?.level ?? 0;
    }

    function gradualLevelAt(x: number, y: number): number {
        const passage = carved.find(({ toRun }) => toRun(x, y) < 0);
        if (!passage) return levelAt(x, y);
        const { run } = passage;
        const along = (y - run.y) / run.height;
        return levelAt(x, run.y) * (1 - along) + levelAt(x, run.y + run.height) * along;
    }

    function paintLight(brush: Brush): void {
        if (tiers.length === 0) return;
        const paintLayer = (color: string, alphaAt: (x: number, y: number) => number) =>
            brush.drawImage(tintedLayer(width, height, color, alphaAt), 0, 0, width, height);
        paintLayer(OBJECT_LIGHT.sun, (x, y) => Math.max(0, gradualLevelAt(x, y) - 1) * RELIEF.sunPerLevel);
        paintLayer(GROUND_SHADOW.color, (x, y) => Math.max(shadowAt(x, y) * RELIEF.shadow, Math.max(0, 1 - gradualLevelAt(x, y)) * RELIEF.lowlandShade));
    }

    return { passageAt, wallAt, lipGlowAt, distanceToWall, paintLight };
}

function tintedLayer(width: number, height: number, color: string, alphaAt: (x: number, y: number) => number): HTMLCanvasElement {
    const { canvas, context } = createCanvas(width, height);
    const image = context.createImageData(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) image.data[(y * width + x) * 4 + 3] = alphaAt(x + 0.5, y + 0.5) * 255;
    }
    context.putImageData(image, 0, 0);
    context.globalCompositeOperation = "source-in";
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    return canvas;
}
