import { curvePoints, TILE_SIZE } from "../../core/grid";
import { curveThrough } from "../../core/shapes";
import type { CurveDef, PixelPoint } from "../../core/types";
import { line } from "../art/brush";
import type { Brush, Point } from "../art/brush";
import { hash } from "../art/random";
import { AGED_WOOD, WOOD } from "../tokens/materials";
import { RAIL } from "../tokens/mine";

const SLEEPER_GAP = 7.6;

export function paintRails(brush: Brush, rail: CurveDef): void {
    const track = curveThrough(curvePoints(rail));
    const halfWidth = (rail.width * TILE_SIZE) / 2;
    let sinceSleeper = SLEEPER_GAP;
    track.forEach((point, index) => {
        if (index > 0) sinceSleeper += Math.hypot(point.x - track[index - 1].x, point.y - track[index - 1].y);
        if (sinceSleeper < SLEEPER_GAP) return;
        sinceSleeper = 0;
        const reach = halfWidth + 3 + hash(index, 1) * 1.6;
        const ends = [besideTrack(track, index, -reach), besideTrack(track, index, reach)];
        line(brush, ends, 4, WOOD.outline);
        line(brush, ends, 2.8, AGED_WOOD.light);
    });
    for (const side of [-halfWidth, halfWidth]) {
        const metal = track.map((_, index) => besideTrack(track, index, side));
        line(brush, metal, 2.4, RAIL.outline);
        line(brush, metal, 1.3, RAIL.base);
        line(brush, metal.map(([x, y]): Point => [x - 0.4, y]), 0.5, RAIL.light);
    }
}

function besideTrack(track: PixelPoint[], index: number, offset: number): Point {
    const before = track[Math.max(0, index - 1)];
    const after = track[Math.min(track.length - 1, index + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y);
    return [track[index].x - ((after.y - before.y) / length) * offset, track[index].y + ((after.x - before.x) / length) * offset];
}
