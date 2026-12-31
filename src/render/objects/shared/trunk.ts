import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Random } from "../../../core/rng";
import { brushTexture, curve, curvedShape, line } from "../../art/brush";
import type { Brush, CurveStep, Point } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { SNOW } from "../../tokens/materials";
import type { BarkShades } from "../../tokens/materials";

export interface Bark {
    shades: BarkShades;
    marks: "upright" | "across";
}

interface TreeFrame {
    height: number;
    thickness: number;
    crown: { width: number; height: number };
    isSnowy: boolean;
    isBare?: boolean;
}

interface Limb {
    from: Point;
    bend: Point;
    to: Point;
    startWidth: number;
    endWidth: number;
}

interface Stem {
    center: number;
    half: number;
    top: number;
    foot: number;
    narrowing: number;
}

const FOOT_DEPTH = 2.4;
const LIMB_STEPS = 14;
const PINE_TIERS = 4;
const BARE_SPROUTS = [
    { spots: [0.34, 0.56, 0.78, 0.96], length: 0.2, spread: 0.62 },
    { spots: [0.45, 0.85], length: 0.1, spread: 0.55 },
];

export function branchingTrunkTexture({ shades, marks }: Bark, { height, thickness, crown, isSnowy, isBare = false }: TreeFrame, seed: number): Texture {
    const stem: Stem = { center: crown.width / 2, half: thickness / 2, top: crown.height * 0.84, foot: height - FOOT_DEPTH, narrowing: 0.8 };
    const random = createRandom(seed * 71 + 5);
    const boughs = threeLimbs(stem, crown, thickness, seed, random);
    const limbs = isBare ? withSprouts(boughs, crown.height, random) : boughs;
    return brushTexture(crown.width, height, (brush) => {
        paintWood(brush, stem, limbs, shades, isSnowy);
        if (marks === "upright") paintUprightMarks(brush, stem, shades);
        else paintAcrossMarks(brush, stem, shades);
    });
}

export function straightTrunkTexture({ shades }: Bark, { height, thickness, crown, isSnowy }: TreeFrame): Texture {
    const stem: Stem = { center: crown.width / 2, half: thickness / 2, top: height * 0.14, foot: height - FOOT_DEPTH, narrowing: 0.2 };
    const limbs = Array.from({ length: PINE_TIERS }, (_, tier) => (tier + 1) / PINE_TIERS).flatMap((down) => {
        const y = stem.top + down * (crown.height - stem.top) * 0.84;
        const reach = down * crown.width * 0.34;
        return [-1, 1].map((side): Limb => ({
            from: [stem.center, y - 3],
            bend: [stem.center + side * reach * 0.6, y - 1.5],
            to: [stem.center + side * reach, y + 2],
            startWidth: 1 + down * 1.2,
            endWidth: 0.7,
        }));
    });
    return brushTexture(crown.width, height, (brush) => {
        paintWood(brush, stem, limbs, shades, isSnowy);
        paintUprightMarks(brush, { ...stem, top: crown.height }, shades);
    });
}

function threeLimbs({ center, top }: Stem, crown: TreeFrame["crown"], thickness: number, seed: number, random: Random): Limb[] {
    const mirror = seed % 2 === 0 ? 1 : -1;
    const spot = (across: number, down: number): Point => [
        center + mirror * (across + (random() - 0.5) * 0.05) * crown.width,
        (down + (random() - 0.5) * 0.06) * crown.height,
    ];
    const root = (across: number): Point => [center + mirror * across * thickness, top + thickness * 0.5];
    const mains: Limb[] = [
        { from: root(-0.14), bend: spot(-0.05, 0.62), to: spot(-0.27, 0.36), startWidth: thickness * 0.55, endWidth: 1.3 },
        { from: root(0.14), bend: spot(0.06, 0.66), to: spot(0.29, 0.44), startWidth: thickness * 0.52, endWidth: 1.2 },
        { from: root(0), bend: spot(-0.02, 0.5), to: spot(0.06, 0.18), startWidth: thickness * 0.5, endWidth: 1.1 },
    ];
    const tips = [spot(-0.33, 0.55), spot(0.2, 0.25), spot(-0.1, 0.17)];
    const twigs = mains.map((main, index): Limb => {
        const from = pointAlong(main, 0.52);
        const to = tips[index];
        return {
            from,
            bend: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + (index === 0 ? 1.5 : -1.5)],
            to,
            startWidth: widthAlong(main, 0.52) * 0.75,
            endWidth: 0.9,
        };
    });
    return [...mains, ...twigs];
}

function withSprouts(boughs: Limb[], crownHeight: number, random: Random): Limb[] {
    const all = [...boughs];
    let parents = boughs;
    for (const { spots, length, spread } of BARE_SPROUTS) {
        parents = parents.flatMap((parent, index) =>
            spots.map((spot, order) => sproutFrom(parent, spot, (index + order) % 2 ? 1 : -1, length * crownHeight * (0.75 + random() * 0.5), spread * (0.8 + random() * 0.4))),
        );
        all.push(...parents);
    }
    return all;
}

function sproutFrom(parent: Limb, spot: number, side: -1 | 1, length: number, spread: number): Limb {
    const from = pointAlong(parent, spot);
    const [behindX, behindY] = pointAlong(parent, spot - 0.1);
    const angle = Math.atan2(from[1] - behindY, from[0] - behindX) + side * spread;
    const bend: Point = [from[0] + Math.cos(angle) * length * 0.55, from[1] + Math.sin(angle) * length * 0.55];
    // Young twigs turn toward the light.
    const to: Point = [bend[0] + Math.cos(angle) * length * 0.35, bend[1] + Math.sin(angle) * length * 0.35 - length * 0.22];
    return { from, bend, to, startWidth: Math.min(1.7, widthAlong(parent, spot) * 0.62), endWidth: 0.4 };
}

function pointAlong({ from, bend, to }: Limb, t: number): Point {
    const mix = (axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * (1 - t) * t * bend[axis] + t * t * to[axis];
    return [mix(0), mix(1)];
}

const widthAlong = ({ startWidth, endWidth }: Limb, t: number) => startWidth + (endWidth - startWidth) * t;

// Every outline goes down before any fill, so trunk and limbs read as one piece of wood.
function paintWood(brush: Brush, stem: Stem, limbs: Limb[], shades: BarkShades, isSnowy: boolean): void {
    const silhouette = stemOutline(stem);
    curve(brush, silhouette, OUTLINE.object * 2, shades.outline);
    for (const limb of limbs) paintLimb(brush, limb, shades.outline, { extra: Math.min(OUTLINE.object * 2, limb.startWidth * 0.6) });
    curvedShape(brush, silhouette, shades.base);
    for (const limb of limbs) paintLimb(brush, limb, shades.base);

    brush.globalCompositeOperation = "source-atop";
    shadeStem(brush, stem, shades);
    for (const limb of limbs) paintLimb(brush, limb, shades.light, { from: 0.25, thinness: 0.3, lift: 0.22 });
    brush.globalCompositeOperation = "source-over";
    if (isSnowy) for (const limb of limbs) paintLimb(brush, limb, SNOW.light, { from: 0.2, thinness: 0.5, lift: 0.35 });
}

function paintLimb(brush: Brush, limb: Limb, color: string, { extra = 0, from = 0, thinness = 1, lift = 0 } = {}): void {
    for (let step = 0; step < LIMB_STEPS; step++) {
        const start = from + ((1 - from) * step) / LIMB_STEPS;
        const end = from + ((1 - from) * (step + 1)) / LIMB_STEPS;
        const width = widthAlong(limb, start);
        const segment = [pointAlong(limb, start), pointAlong(limb, end)].map(([x, y]): Point => [x - width * lift * 0.5, y - width * lift]);
        line(brush, segment, width * thinness + extra, color);
    }
}

function stemOutline({ center, half, top, foot, narrowing }: Stem): CurveStep[] {
    const at = (reach: number) => center + reach * half;
    return [
        [at(-narrowing), top],
        [at(-0.85), foot - 9, at(-1), foot - 5],
        [at(-1.15), foot - 1.4, at(-1.9), foot],
        [at(-1), foot + 0.5, at(-0.6), foot + 1.5],
        [at(0), foot + 0.4, at(0.65), foot + 1.6],
        [at(1), foot + 0.5, at(1.9), foot - 0.1],
        [at(1.15), foot - 1.4, at(1), foot - 5],
        [at(0.85), foot - 9, at(narrowing), top],
    ];
}

function shadeStem(brush: Brush, { center, half, top, foot }: Stem, shades: BarkShades): void {
    const fadingUp = (color: string) => {
        const gradient = brush.createLinearGradient(0, top - half, 0, top + (foot - top) * 0.5);
        gradient.addColorStop(0, `${color}00`);
        gradient.addColorStop(1, color);
        return gradient;
    };
    for (const [side, width, color] of [[1, 0.75, shades.dark], [-1, 0.6, shades.light]] as const) {
        const edge = center + side * half;
        const reach = side * half * width;
        curvedShape(brush, [[edge + side * half, top - half], [edge + side * half, foot + 1], [edge, foot + 1], [edge - reach, foot - 4, edge - reach, top - half]], fadingUp(color));
    }
}

function paintUprightMarks(brush: Brush, { center, half, top, foot }: Stem, shades: BarkShades): void {
    const length = foot - top;
    for (const [across, from, to] of [[-0.15, 0.35, 0.62], [0.2, 0.55, 0.86]]) {
        const x = center + across * half;
        curve(brush, [[x, top + from * length], [x + 0.5, top + ((from + to) / 2) * length, x, top + to * length]], 0.55, shades.dark);
    }
}

function paintAcrossMarks(brush: Brush, { center, half, top, foot }: Stem, shades: BarkShades): void {
    const length = foot - top;
    for (const [across, down] of [[-0.2, 0.38], [0.15, 0.62]]) {
        const x = center + across * half;
        const y = top + down * length;
        curve(brush, [[x - half * 0.35, y], [x, y + 0.6, x + half * 0.35, y]], 0.6, shades.dark);
    }
}
