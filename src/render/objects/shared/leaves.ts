import { createRandom } from "../../../core/rng";
import type { Brush } from "../../art/brush";
import { dab } from "../../art/brush";
import { createRamp } from "../../art/ramp";
import { FOLIAGE_DETAIL } from "../../tokens/detail";
import type { LeafShades } from "../../tokens/plants";

interface Foliage {
    x: number;
    y: number;
    radiusX: number;
    radiusY: number;
    clumps: number;
}

interface Dab {
    x: number;
    y: number;
    radiusX: number;
    radiusY: number;
    color: string;
    angle: number;
}

export type LeafClump = Dab[];

const FILL = 0.88;

export function paintLeaves(brush: Brush, shades: LeafShades, seed: number, foliage: Foliage): void {
    paintClumps(brush, growClumps(shades, seed, foliage));
}

export function paintClumps(brush: Brush, clumps: LeafClump[]): void {
    for (const { x, y, radiusX, radiusY, color, angle } of clumps.flat()) dab(brush, x, y, radiusX, radiusY, color, angle);
}

export function growClumps(shades: LeafShades, seed: number, foliage: Foliage): LeafClump[] {
    const random = createRandom(seed);
    const tones = createRamp(shades, 24);
    const { leafLength, leavesPerClump, jitter } = FOLIAGE_DETAIL;
    const clumpX = foliage.radiusX * 0.46;
    const clumpY = foliage.radiusY * 0.46;
    const clumps = Array.from({ length: foliage.clumps }, (_, index) => {
        const angle = (index / foliage.clumps) * Math.PI * 2 * 2.4 + random() * 0.5;
        const reach = Math.sqrt((index + 0.5) / foliage.clumps) * 0.62;
        return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, size: 0.88 + random() * 0.26 };
    }).sort((a, b) => a.y - b.y);

    return clumps.map((clump) => {
        const centerX = foliage.x + clump.x * foliage.radiusX;
        const centerY = foliage.y + clump.y * foliage.radiusY;
        const overall = 0.4 - clump.y * 0.36 - clump.x * 0.16;
        const leaves = Array.from({ length: leavesPerClump }, () => {
            const angle = random() * Math.PI * 2;
            const reach = Math.sqrt(random());
            const x = Math.cos(angle) * reach;
            const y = Math.sin(angle) * reach;
            return { x, y, light: overall - x * 0.16 - y * 0.34 + (random() - 0.5) * jitter };
        }).sort((a, b) => a.light - b.light);
        const shade: Dab = {
            x: centerX,
            y: centerY,
            radiusX: clumpX * clump.size * FILL,
            radiusY: clumpY * clump.size * FILL,
            color: tones(overall - 0.16),
            angle: 0,
        };
        return [
            shade,
            ...leaves.map(({ x, y, light }): Dab => {
                const length = leafLength * (0.7 + random() * 0.5);
                return {
                    x: centerX + x * clumpX * clump.size,
                    y: centerY + y * clumpY * clump.size,
                    radiusX: length,
                    radiusY: length * 0.62,
                    color: tones(light),
                    angle: random() * Math.PI,
                };
            }),
        ];
    });
}
