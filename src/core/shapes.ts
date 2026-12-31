import type { PixelPoint } from "./types";

export type Distance = (x: number, y: number) => number;

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

const CURVE_STEPS = 8;

export function distanceToBox(box: Box, rounding: number): Distance {
    const halfWidth = box.width / 2;
    const halfHeight = box.height / 2;
    const centerX = box.x + halfWidth;
    const centerY = box.y + halfHeight;
    return (x, y) => {
        const offsetX = Math.abs(x - centerX) - halfWidth + rounding;
        const offsetY = Math.abs(y - centerY) - halfHeight + rounding;
        const outside = Math.hypot(Math.max(offsetX, 0), Math.max(offsetY, 0));
        return outside + Math.min(Math.max(offsetX, offsetY), 0) - rounding;
    };
}

export function blendAll(distances: Distance[], reach: number): Distance {
    return (x, y) => distances.reduce((nearest, distance) => blend(nearest, distance(x, y), reach), Infinity);
}

function blend(a: number, b: number, reach: number): number {
    if (a === Infinity) return b;
    const closeness = Math.max(reach - Math.abs(a - b), 0) / reach;
    return Math.min(a, b) - (closeness * closeness * reach) / 4;
}

export function distanceToCurve(points: PixelPoint[], width: number): Distance {
    const curve = curveThrough(points);
    return (x, y) => {
        let nearest = Infinity;
        for (let i = 1; i < curve.length; i++) nearest = Math.min(nearest, distanceToSegment(x, y, curve[i - 1], curve[i]));
        return nearest - width / 2;
    };
}

export function curveThrough(points: PixelPoint[]): PixelPoint[] {
    const curve = [points[0]];
    for (let i = 1; i < points.length; i++) {
        const before = points[Math.max(0, i - 2)];
        const from = points[i - 1];
        const to = points[i];
        const after = points[Math.min(points.length - 1, i + 1)];
        for (let step = 1; step <= CURVE_STEPS; step++) {
            const t = step / CURVE_STEPS;
            curve.push({ x: catmullRom(before.x, from.x, to.x, after.x, t), y: catmullRom(before.y, from.y, to.y, after.y, t) });
        }
    }
    return curve;
}

export function distanceToEllipse(box: Box): Distance {
    const radiusX = box.width / 2;
    const radiusY = box.height / 2;
    return (x, y) => (Math.hypot((x - box.x - radiusX) / radiusX, (y - box.y - radiusY) / radiusY) - 1) * Math.min(radiusX, radiusY);
}

export function distanceBelowLine(points: PixelPoint[]): Distance {
    return (x, y) => {
        const reached = points.findIndex((point) => point.x >= x);
        const next = reached === -1 ? points.length - 1 : Math.max(1, reached);
        const from = points[next - 1];
        const to = points[next];
        const along = Math.min(1, Math.max(0, (x - from.x) / (to.x - from.x)));
        const ease = along * 0.45 + along * along * (3 - 2 * along) * 0.55;
        const rise = to.y - from.y;
        const steepness = (rise * (0.45 + along * (1 - along) * 3.3)) / (to.x - from.x);
        return (from.y + rise * ease - y) / Math.hypot(1, steepness);
    };
}

function catmullRom(before: number, from: number, to: number, after: number, t: number): number {
    const bend = 2 * before - 5 * from + 4 * to - after;
    const twist = 3 * from - before - 3 * to + after;
    return (2 * from + (to - before) * t + bend * t * t + twist * t * t * t) / 2;
}

function distanceToSegment(x: number, y: number, from: PixelPoint, to: PixelPoint): number {
    const spanX = to.x - from.x;
    const spanY = to.y - from.y;
    const length = spanX * spanX + spanY * spanY || 1;
    const along = Math.min(1, Math.max(0, ((x - from.x) * spanX + (y - from.y) * spanY) / length));
    return Math.hypot(x - from.x - along * spanX, y - from.y - along * spanY);
}
