import type { Season } from "../../../core/types";
import type { Brush, Point } from "../../art/brush";
import { dab, line, shape, sideLight } from "../../art/brush";
import { hash } from "../../art/random";
import { createRamp } from "../../art/ramp";
import { OUTLINE } from "../../tokens/detail";
import { OBJECT_SHADE } from "../../tokens/light";
import { BRASS, GLASS, IRON, LAMP, SOOT, STONE, WALL, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { BUSH_LEAVES, WILDFLOWERS } from "../../tokens/plants";
import { paintBloom } from "./bloom";
import { paintLeaves } from "./leaves";

export interface WoodShades {
    outline: string;
    dark: string;
    base: string;
    light: string;
}

type Quad = [topLeft: Point, topRight: Point, bottomRight: Point, bottomLeft: Point];

const STONE_ROW = 5;

function boundsOf(points: Point[]): { left: number; right: number; top: number; bottom: number } {
    const across = points.map(([x]) => x);
    const down = points.map(([, y]) => y);
    return { left: Math.min(...across), right: Math.max(...across), top: Math.min(...down), bottom: Math.max(...down) };
}

function insideOf(brush: Brush, points: Point[], paint: () => void): void {
    brush.save();
    brush.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? brush.moveTo(x, y) : brush.lineTo(x, y)));
    brush.closePath();
    brush.clip();
    paint();
    brush.restore();
}

export function block(left: number, top: number, right: number, bottom: number): Quad {
    return [[left, top], [right, top], [right, bottom], [left, bottom]];
}

export function paintShade(brush: Brush, points: Point[], strength = 1.6): void {
    brush.globalAlpha = OBJECT_SHADE.alpha * strength;
    shape(brush, points, OBJECT_SHADE.color);
    brush.globalAlpha = 1;
}

export function paintPlaster(brush: Brush, points: Point[]): void {
    const { left, right, top, bottom } = boundsOf(points);
    shape(brush, points, sideLight(brush, left, right, [WALL.light, WALL.base, WALL.dark]), WALL.outline, OUTLINE.building);
    insideOf(brush, points, () => {
        for (let spot = 0; spot < ((right - left) * (bottom - top)) / 130; spot++) {
            const x = left + hash(spot, 31) * (right - left);
            const y = top + hash(spot, 57) * (bottom - top);
            const width = 3 + hash(spot, 73) * 3;
            shape(brush, block(x, y, x + width, y + 2), hash(spot, 91) > 0.5 ? WALL.dark : WALL.light);
        }
    });
}

export function paintBoards(brush: Brush, points: Point[], wood: WoodShades, { spacing, isUpright }: { spacing: number; isUpright: boolean }): void {
    const { left, right, top, bottom } = boundsOf(points);
    const tones = createRamp([wood.dark, wood.base, wood.light], 30);
    shape(brush, points, wood.base, wood.outline, OUTLINE.building);
    insideOf(brush, points, () => {
        const [start, end] = isUpright ? [left, right] : [top, bottom];
        for (let from = start, index = 0; from < end; from += spacing, index++) {
            const progress = isUpright ? (from - start) / (end - start) : 0.4;
            const tone = tones(0.78 - progress * 0.45 + (hash(index, 17) - 0.5) * 0.22);
            const board = isUpright ? block(from, top, from + spacing, bottom) : block(left, from, right, from + spacing);
            shape(brush, board, tone);
            const seam: Point[] = isUpright ? [[from, top], [from, bottom]] : [[left, from], [right, from]];
            line(brush, seam, OUTLINE.object, wood.outline);
            const glint = seam.map(([x, y]): Point => (isUpright ? [x + 0.8, y] : [x, y + 0.8]));
            line(brush, glint, OUTLINE.detail, wood.light);
        }
    });
    shape(brush, points, "transparent", wood.outline, OUTLINE.building);
}

export function paintFooting(brush: Brush, left: number, right: number, top: number, bottom: number): void {
    const tones = createRamp([STONE.deep, STONE.dark, STONE.base, STONE.light], 30);
    const rows = Math.max(1, Math.round((bottom - top) / STONE_ROW));
    const rowHeight = (bottom - top) / rows;
    shape(brush, block(left, top, right, bottom), STONE.outline, STONE.outline, OUTLINE.building);
    for (let row = 0; row < rows; row++) {
        const y = top + row * rowHeight;
        for (let x = left, index = 0; x < right - 1; index++) {
            const end = Math.min(right, x + 5 + hash(index, row + 7) * 5);
            const tone = tones(0.82 - ((x - left) / (right - left)) * 0.4 + (hash(row + 3, index) - 0.5) * 0.35);
            brush.fillStyle = tone;
            brush.beginPath();
            brush.roundRect(x + 0.3, y + 0.3, Math.max(0.5, end - x - 0.6), rowHeight - 0.6, 1);
            brush.fill();
            x = end;
        }
    }
}

export function paintTimber(brush: Brush, points: Point[], width = 3.4, wood: WoodShades = WOOD): void {
    line(brush, points, width + OUTLINE.building * 2, wood.outline);
    line(brush, points, width, wood.base);
    const lift = width * 0.28;
    line(brush, points.map(([x, y]) => [x - lift, y - lift]), width * 0.28, wood.light);
}

export function paintRoof(brush: Brush, [topLeft, topRight, bottomRight, bottomLeft]: Quad, roof: RoofShades, light: number): void {
    const at = (across: number, down: number): Point => {
        const mix = (index: 0 | 1) => {
            const upper = topLeft[index] + (topRight[index] - topLeft[index]) * across;
            const lower = bottomLeft[index] + (bottomRight[index] - bottomLeft[index]) * across;
            return upper + (lower - upper) * down;
        };
        return [mix(0), mix(1)];
    };
    const lengthBetween = (from: Point, to: Point) => Math.hypot(to[0] - from[0], to[1] - from[1]);
    const rows = Math.max(2, Math.round(lengthBetween(at(0.5, 0), at(0.5, 1)) / 4.6));
    const tones = createRamp([roof.outline, roof.dark, roof.base, roof.light, roof.shine], 40);
    shape(brush, [topLeft, topRight, bottomRight, bottomLeft], roof.dark, roof.outline, OUTLINE.building * 2);
    for (let row = rows - 1; row >= 0; row--) {
        const count = Math.max(1, Math.round(lengthBetween(at(0, (row + 0.5) / rows), at(1, (row + 0.5) / rows)) / 5.4));
        const shift = row % 2 === 0 ? 0 : 0.5;
        for (let tile = -shift; tile < count; tile++) {
            const left = Math.max(0, tile / count);
            const right = Math.min(1, (tile + 1) / count);
            const tone = tones(light + (hash(Math.ceil(tile) + 5, row) - 0.5) * 0.2 - (row / rows) * 0.1);
            const tip = [0.12, 0.36, 0.64, 0.88].map((along, index) =>
                at(right - (right - left) * along, (row + (index === 0 || index === 3 ? 0.98 : 1.12)) / rows),
            );
            const scale = [at(left, row / rows), at(right, row / rows), at(right, (row + 0.74) / rows), ...tip, at(left, (row + 0.74) / rows)];
            shape(brush, scale, tone, roof.outline, OUTLINE.detail);
        }
    }
}

export function paintRidge(brush: Brush, from: Point, to: Point, roof: RoofShades): void {
    line(brush, [from, to], 4.2, roof.outline);
    line(brush, [from, to], 2.8, roof.base);
    line(brush, [[from[0], from[1] - 0.7], [to[0], to[1] - 0.7]], 1, roof.shine);
}

interface Gable {
    center: number;
    apex: number;
    reach: number;
    slope: number;
    ridgeDepth: number;
    eaveDepth: number;
}

export function paintGableRoof(brush: Brush, { center, apex, reach, slope, ridgeDepth, eaveDepth }: Gable, roof: RoofShades): void {
    const eave = apex + reach * slope;
    for (const side of [-1, 1]) {
        const tip = center + side * reach;
        paintRoof(brush, [[center, apex - ridgeDepth], [center, apex], [tip, eave], [tip, eave - eaveDepth]], roof, side < 0 ? 0.8 : 0.5);
    }
    paintRidge(brush, [center, apex - ridgeDepth], [center, apex], roof);
    paintTimber(brush, [[center - reach, eave + 1], [center, apex + 1.4], [center + reach, eave + 1]], 3.2);
}

export function gableWall({ center, apex, slope }: Gable, half: number, bottom: number): Point[] {
    const shoulder = apex + half * slope;
    return [[center - half, bottom], [center - half, shoulder], [center, apex], [center + half, shoulder], [center + half, bottom]];
}

type OpeningKind = "square" | "arched" | "round" | "hexagon";

interface Opening {
    kind: OpeningKind;
    x: number;
    y: number;
    halfWidth: number;
    halfHeight: number;
}

function outlineOf({ kind, x, y, halfWidth, halfHeight }: Opening, grow: number): Point[] {
    const reachX = halfWidth + grow;
    const reachY = halfHeight + grow;
    const arc = (from: number, to: number, steps: number, middleY: number, height: number) =>
        Array.from({ length: steps + 1 }, (_, step): Point => {
            const angle = from + ((to - from) * step) / steps;
            return [x + Math.cos(angle) * reachX, middleY + Math.sin(angle) * height];
        });
    if (kind === "square") return block(x - reachX, y - reachY, x + reachX, y + reachY);
    if (kind === "round") return arc(0, Math.PI * 2, 28, y, reachY);
    if (kind === "hexagon") return arc(-Math.PI / 2, Math.PI * 1.5, 6, y, reachY);
    const arch = Math.min(reachX, reachY);
    return [[x - reachX, y + reachY], ...arc(Math.PI, Math.PI * 2, 14, y - reachY + arch, arch), [x + reachX, y + reachY]];
}

export function paintWindow(brush: Brush, opening: Opening, { frame = WOOD, shutters }: { frame?: WoodShades; shutters?: WoodShades } = {}): void {
    const { kind, x, y, halfWidth, halfHeight } = opening;
    if (shutters) for (const side of [-1, 1]) paintShutter(brush, x + side * (halfWidth + 5.2), y, halfHeight + 1, shutters);
    shape(brush, outlineOf(opening, 2.2), frame.light, frame.outline, OUTLINE.building);
    const glass = outlineOf(opening, 0);
    const depth = brush.createLinearGradient(0, y - halfHeight, 0, y + halfHeight);
    depth.addColorStop(0, GLASS.dark);
    depth.addColorStop(0.5, GLASS.base);
    shape(brush, glass, depth, frame.outline, OUTLINE.object);
    insideOf(brush, glass, () => {
        for (const [offset, width] of [[-1, 2.4], [2.4, 0.9]]) {
            line(brush, [[x + offset - halfHeight, y + halfHeight], [x + offset + halfHeight, y - halfHeight]], width, GLASS.light);
        }
        line(brush, [[x, y - halfHeight], [x, y + halfHeight]], 1.3, frame.base);
        line(brush, [[x - halfWidth, y], [x + halfWidth, y]], 1.1, frame.base);
    });
    if (kind === "round" || kind === "hexagon") return;
    const sill = y + halfHeight + 2.6;
    shape(brush, block(x - halfWidth - 3.6, sill - 1, x + halfWidth + 3.6, sill + 1.4), frame.light, frame.outline, OUTLINE.object);
}

function paintShutter(brush: Brush, x: number, y: number, halfHeight: number, { outline, base, light, dark }: WoodShades): void {
    shape(brush, block(x - 2.6, y - halfHeight, x + 2.6, y + halfHeight), base, outline);
    for (let slat = y - halfHeight + 2; slat < y + halfHeight - 1; slat += 2.2) {
        line(brush, [[x - 1.5, slat], [x + 1.5, slat]], 0.8, light);
        line(brush, [[x - 1.5, slat + 0.8], [x + 1.5, slat + 0.8]], 0.4, dark);
    }
}

export function paintFlowerBox(brush: Brush, season: Season, x: number, y: number, halfWidth: number): void {
    paintLeaves(brush, BUSH_LEAVES[season], Math.round(x), { x, y: y - 1.4, radiusX: halfWidth, radiusY: 3, clumps: 5 });
    const { blooms } = WILDFLOWERS[season];
    const count = Math.round(halfWidth / 1.7);
    for (let index = 0; index < count && blooms.length > 0; index++) {
        const along = (index + 0.5) / count;
        paintBloom(brush, blooms[index % blooms.length], x + (along * 2 - 1) * (halfWidth - 1), y - 2.6 + hash(index, 5) * 2, 1.2);
    }
    shape(brush, block(x - halfWidth, y, x + halfWidth, y + 3.4), WOOD.base, WOOD.outline);
    line(brush, [[x - halfWidth + 0.8, y + 0.9], [x + halfWidth - 0.8, y + 0.9]], 0.7, WOOD.light);
}

interface Door {
    x: number;
    foot: number;
    halfWidth: number;
    height: number;
    paint: WoodShades;
    isArched?: boolean;
}

export function paintDoor(brush: Brush, { x, foot, halfWidth, height, paint, isArched = false }: Door): void {
    const opening: Opening = { kind: isArched ? "arched" : "square", x, y: foot - height / 2, halfWidth, halfHeight: height / 2 };
    shape(brush, outlineOf({ ...opening, y: opening.y - 1.4 }, 2.4), WOOD.light, WOOD.outline, OUTLINE.building);
    const leaf = outlineOf(opening, 0);
    shape(brush, leaf, sideLight(brush, x - halfWidth, x + halfWidth, [paint.light, paint.base, paint.dark]), paint.outline, OUTLINE.building);
    insideOf(brush, leaf, () => {
        for (let seam = x - halfWidth + 4; seam < x + halfWidth - 1; seam += 4) line(brush, [[seam, foot - height], [seam, foot]], OUTLINE.object, paint.outline);
        paintShade(brush, block(x - halfWidth, foot - height, x + halfWidth, foot - height + 3));
    });
    for (const hinge of [foot - height * 0.68, foot - height * 0.18]) line(brush, [[x - halfWidth + 0.8, hinge], [x + halfWidth * 0.35, hinge]], 1.2, IRON);
    paintWindow(brush, { kind: "round", x, y: foot - height * 0.7, halfWidth: 2.6, halfHeight: 2.6 });
    dab(brush, x + halfWidth - 2.4, foot - height * 0.42, 1, 1, BRASS);
}

export function paintSteps(brush: Brush, x: number, top: number, bottom: number, halfWidth: number, count: number, tread: WoodShades): void {
    const rise = (bottom - top) / count;
    for (let step = 0; step < count; step++) {
        const reach = halfWidth + step * 1.2;
        const y = top + step * rise;
        shape(brush, block(x - reach, y, x + reach, y + rise), tread.dark, tread.outline);
        line(brush, [[x - reach + 0.8, y + 1], [x + reach - 0.8, y + 1]], Math.min(2, rise * 0.5), tread.light);
    }
}

export function paintChimney(brush: Brush, x: number, top: number, bottom: number, halfWidth = 5.5): void {
    paintFooting(brush, x - halfWidth, x + halfWidth, top + 4, bottom);
    paintShade(brush, block(x + halfWidth * 0.35, top + 4, x + halfWidth, bottom));
    shape(brush, block(x - halfWidth - 1.8, top, x + halfWidth + 1.8, top + 5), sideLight(brush, x - halfWidth, x + halfWidth, [STONE.light, STONE.base, STONE.dark]), STONE.outline, OUTLINE.building);
    dab(brush, x, top + 1.3, halfWidth - 0.6, 1.1, SOOT);
}

export function paintLantern(brush: Brush, x: number, y: number): void {
    line(brush, [[x, y - 3], [x, y]], 0.8, IRON);
    shape(brush, [[x - 2, y], [x + 2, y], [x + 1.6, y + 5.4], [x - 1.6, y + 5.4]], LAMP.core, WOOD.outline);
    dab(brush, x, y + 2.8, 0.9, 1.5, LAMP.glow);
    line(brush, [[x - 2.4, y], [x + 2.4, y]], 1.1, WOOD.outline);
}
