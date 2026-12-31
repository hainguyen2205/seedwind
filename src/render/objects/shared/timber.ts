import type { Brush, Point } from "../../art/brush";
import { line } from "../../art/brush";
import { AGED_WOOD, WOOD } from "../../tokens/materials";

export function paintBeam(brush: Brush, points: Point[], width: number): void {
    line(brush, points, width + 1.6, AGED_WOOD.outline);
    line(brush, points, width, WOOD.base);
    line(brush, points.map(([x, y]): Point => [x - width * 0.2, y - width * 0.2]), width * 0.25, WOOD.light);
}
