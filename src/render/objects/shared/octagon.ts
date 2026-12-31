import type { Brush, Point } from "../../art/brush";
import { shape } from "../../art/brush";
import { hash } from "../../art/random";
import type { Ramp } from "../../art/ramp";

export interface Storey {
    center: number;
    top: number;
    bottom: number;
    topHalf: number;
    bottomHalf: number;
    flare?: number;
}

export const FACES = [0, 1, 2];
export const FACE_LIGHT = [0.86, 0.68, 0.4];

const CORNERS = [-1, -0.414, 0.414, 1];
const SIDE_RISE = 0.2;

export function octagonCorners(center: number, y: number, half: number): Point[] {
    return CORNERS.map((corner) => [center + corner * half, y - (Math.abs(corner) === 1 ? half * SIDE_RISE : 0)]);
}

export function onFace(storey: Storey, face: number, across: number, down: number): Point {
    const half = storey.topHalf + (storey.bottomHalf - storey.topHalf) * down ** (storey.flare ?? 1);
    const corners = octagonCorners(storey.center, storey.top + (storey.bottom - storey.top) * down, half);
    const [fromX, fromY] = corners[face];
    const [toX, toY] = corners[face + 1];
    return [fromX + (toX - fromX) * across, fromY + (toY - fromY) * across];
}

export function facePatch(storey: Storey, face: number, left: number, right: number, top: number, bottom: number): Point[] {
    return [onFace(storey, face, left, top), onFace(storey, face, right, top), onFace(storey, face, right, bottom), onFace(storey, face, left, bottom)];
}

export function paintFaceStones(brush: Brush, storey: Storey, tones: Ramp, mortar: string, rows: number): void {
    for (const face of FACES) {
        shape(brush, facePatch(storey, face, 0, 1, 0, 1), mortar, mortar);
        const columns = face === 1 ? 5 : 3.5;
        for (let row = 0; row < rows; row++) {
            for (let column = -1; column < columns; column++) {
                const shift = (row % 2) * 0.5 + (hash(row, face + 3) - 0.5) * 0.3;
                const left = Math.max(0, (column + shift) / columns + 0.012);
                const right = Math.min(1, (column + 1 + shift) / columns - 0.012);
                if (right - left < 0.03) continue;
                const tone = tones(FACE_LIGHT[face] + (hash(column + face * 9, row) - 0.5) * 0.26);
                shape(brush, facePatch(storey, face, left, right, (row + 0.07) / rows, (row + 0.93) / rows), tone);
            }
        }
    }
}
