import type { Brush } from "../../art/brush";
import { dab } from "../../art/brush";
import type { BloomColors } from "../../tokens/plants";

const PETAL_COUNT = 5;

export function paintBloom(brush: Brush, { petal, center }: BloomColors, x: number, y: number, radius: number): void {
    for (let index = 0; index < PETAL_COUNT; index++) {
        const angle = (index / PETAL_COUNT) * Math.PI * 2 - Math.PI / 2;
        dab(brush, x + Math.cos(angle) * radius * 0.85, y + Math.sin(angle) * radius * 0.8, radius * 0.7, radius * 0.6, petal);
    }
    dab(brush, x, y, radius * 0.5, radius * 0.45, center);
}
