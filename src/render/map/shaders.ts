import { TILE_SIZE } from "../../core/grid";
import type { PixelPoint, ZoneDef, ZoneGround } from "../../core/types";
import { createRamp } from "../art/ramp";
import { hash, smoothNoise } from "../art/random";
import { EDGE, OLD_PAVING, PLAZA, SCATTER, WASH } from "../tokens/detail";
import { BANK_WALL, CLIFF_WALL, COMPASS, CUT_STONE_WALL } from "../tokens/ground";
import type { GroundColors, GroundShades, MeadowShades } from "../tokens/ground";

export type Shader = (x: number, y: number, distance: number, turfShade: number) => string;
export type WallPainter = (x: number, y: number, down: number) => string;

export const ZONE_SHADERS: Record<ZoneGround, (colors: GroundColors, zone: ZoneDef) => Shader> = {
    soil: ({ soil }) => soilShader(soil),
    stone: ({ paving, grass }) => pavingShader(paving, grass),
    plaza: ({ paving, grass }, zone) => plazaShader(paving, grass, middleOf(zone)),
    yard: ({ yard }) => yardShader(yard),
    pasture: ({ pasture }) => pastureShader(pasture),
    sand: ({ sand }) => sandShader(sand),
    old_paving: ({ paving, grass }) => pavingShader(paving, grass, OLD_PAVING.missingStones),
};

const TONES = 40;
const STONE_SIZE = { width: 14, height: 9.5, corner: 3 };
const CLIFF_COURSE = 7.3;
const CUT_STONE = { width: 13, course: 5.5, coping: 2.2, seam: 0.6 };

export function meadowPainter(grass: MeadowShades): (x: number, y: number, toEdge: number, glow?: number) => string {
    const tones = createRamp([grass.edge, grass.cool, grass.dark, grass.base, grass.light, grass.sun], TONES);
    return (x, y, toEdge, glow = 0) => tones(0.1 + brushStrokes(x, y, WASH.grass) * 0.9 - nearness(toEdge) * 0.22 + glow);
}

export function pathShader(path: GroundShades): Shader {
    const tones = createRamp([path.edge, path.dark, path.base, path.light], TONES);
    return (x, y, distance, turfShade) => {
        const level = 0.36 + brushStrokes(x, y, WASH.dirt) * 0.6;
        return tones(level - nearness(-distance) * 0.42 - turfShade * 0.16 + pebbleLight(x, y));
    };
}

export function bankPainter({ grass, bankSand }: GroundColors) {
    return slopingBank([bankSand, grass.edge, grass.cool], [BANK_WALL.dark, BANK_WALL.base, bankSand]);
}

export function sandBankPainter({ sand, water }: GroundColors) {
    return slopingBank([sand.edge, sand.dark, sand.base], [water.shallow, water.foam, sand.edge]);
}

function slopingBank(slopeShades: string[], wallShades: string[]) {
    const slope = createRamp(slopeShades, TONES);
    const wall = createRamp(wallShades, TONES);
    return (x: number, y: number, distance: number, distanceAbove: number): string => {
        if (distance > 0) return slope(distance / 5.6);
        return wall(distanceAbove / EDGE.bankHeight + (smoothNoise(x / 2.2, y / 7) - 0.5) * 0.5);
    };
}

export function cuttingPainter({ path, bankSand }: GroundColors) {
    const sunny = createRamp([BANK_WALL.base, path.edge, path.dark, bankSand], TONES);
    const shady = createRamp([BANK_WALL.dark, BANK_WALL.base, path.edge], TONES);
    return (x: number, y: number, up: number, isFacingSun: boolean): string => {
        const crumble = (smoothNoise(x / 2.4, y / 4) - 0.5) * 0.5;
        return isFacingSun ? sunny(0.2 + up * 0.6 + crumble) : shady(0.75 - up * 0.6 + crumble);
    };
}

export function cliffPainter({ grass }: GroundColors, height: number): WallPainter {
    const courses = Math.round(height / CLIFF_COURSE);
    const tones = createRamp([CLIFF_WALL.deep, CLIFF_WALL.dark, CLIFF_WALL.base, CLIFF_WALL.light], TONES);
    const moss = createRamp([CLIFF_WALL.dark, grass.edge, grass.cool], TONES);
    return (x: number, y: number, down: number): string => {
        const course = Math.floor((down + (smoothNoise(x / 12, 5) - 0.5) * 0.3) * courses);
        const shifted = x / 13 + hash(course, 11) + (smoothNoise(x / 9, y / 9) - 0.5) * 0.4;
        const block = Math.floor(shifted);
        const fromSeam = Math.min(shifted - block, block + 1 - shifted);
        const isMossy = smoothNoise(x / 10, y / 5 + 30) > 0.66 + down * 0.2;
        const level = 0.78 - down * 0.5 + (hash(block, course) - 0.5) * 0.3 + (smoothNoise(x / 3, y / 3) - 0.5) * 0.14;
        const seam = fromSeam < 0.07 ? 0.28 : 0;
        return isMossy ? moss(0.9 - down * 0.5 - seam) : tones(level - seam);
    };
}

export function cutStonePainter(height: number): WallPainter {
    const tones = createRamp([CUT_STONE_WALL.deep, CUT_STONE_WALL.dark, CUT_STONE_WALL.base, CUT_STONE_WALL.light], TONES);
    return (x, y, down) => {
        const depth = down * height;
        if (depth < CUT_STONE.coping) return tones(0.98 - (smoothNoise(x / 4, 3) - 0.5) * 0.2);
        const course = Math.floor((depth - CUT_STONE.coping) / CUT_STONE.course);
        const shifted = x / CUT_STONE.width + (course % 2) / 2;
        const block = Math.floor(shifted);
        const toSide = Math.min(shifted - block, block + 1 - shifted) * CUT_STONE.width;
        const isUnderCoping = depth < CUT_STONE.coping + CUT_STONE.seam * 1.6;
        const toCourse = (depth - CUT_STONE.coping) % CUT_STONE.course;
        if (isUnderCoping || toSide < CUT_STONE.seam || (course > 0 && toCourse < CUT_STONE.seam)) return tones(0.04);
        return tones(0.6 - down * 0.24 + (hash(block, course) - 0.5) * 0.24 + (smoothNoise(x / 3, y / 3) - 0.5) * 0.12);
    };
}

export function waterPainter(water: GroundColors["water"], reach: number) {
    const depths = createRamp([water.deep, water.base, water.shallow, water.foam], TONES);
    return (x: number, y: number, distance: number, distanceAbove: number): string => {
        const toShore = Math.min(-distance, -distanceAbove);
        const depth = Math.min(1, -distance / reach);
        const streak = (smoothNoise(x / 26, y / 2.4) - 0.5) * 0.14 + (smoothNoise(x / 48, y / 20) - 0.5) * 0.16;
        const isWave = smoothNoise(x / 12, y / 1.6) > 1 - SCATTER.waves;
        const rim = Math.max(0, 1 - toShore / 3.2);
        return depths(0.48 - depth * 0.42 + streak + rim * 0.5 + (isWave ? 0.16 : 0));
    };
}

function soilShader(soil: GroundShades): Shader {
    const tones = createRamp([soil.edge, soil.dark, soil.base, soil.light], TONES);
    return (x, y, distance, turfShade) => {
        const wave = (smoothNoise(x / 11, y / 30) - 0.5) * 2.6;
        const ridge = 0.5 - 0.5 * Math.cos(((y + wave) / TILE_SIZE) * Math.PI * 2);
        const fromSeam = Math.abs((((x + wave) % TILE_SIZE) + TILE_SIZE) % TILE_SIZE - TILE_SIZE / 2) / (TILE_SIZE / 2);
        const clod = (smoothNoise(x / 3.4, y / 2.2) - 0.5) * 0.24;
        const level = 0.14 + ridge * 0.62 + clod - fromSeam ** 6 * 0.2;
        return tones(level - nearness(-distance) * 0.4 - turfShade * 0.2);
    };
}

function pavingShader(paving: GroundShades, grass: MeadowShades, missingStones = 0): Shader {
    const turfAt = meadowPainter(grass);
    const tones = createRamp([paving.edge, paving.dark, paving.base, paving.light], TONES);
    const joints = createRamp([paving.edge, grass.edge, grass.dark], TONES);
    return (x, y, distance, turfShade) => {
        const bentX = x + (smoothNoise(x / 9, y / 9) - 0.5) * 2.4;
        const bentY = y + (smoothNoise(x / 9 + 40, y / 9) - 0.5) * 2.4;
        const row = Math.floor(bentY / STONE_SIZE.height);
        const shifted = bentX + hash(row, 3) * STONE_SIZE.width;
        const column = Math.floor(shifted / STONE_SIZE.width);
        if (hash(column + 3, row + 9) < missingStones) return turfAt(x, y, EDGE.softness);
        const fromX = shifted - (column + 0.5) * STONE_SIZE.width;
        const fromY = bentY - (row + 0.5) * STONE_SIZE.height;
        const cornerX = Math.max(0, Math.abs(fromX) - STONE_SIZE.width / 2 + STONE_SIZE.corner);
        const cornerY = Math.max(0, Math.abs(fromY) - STONE_SIZE.height / 2 + STONE_SIZE.corner);
        const toEdge = STONE_SIZE.corner - 0.5 - Math.hypot(cornerX, cornerY);
        if (toEdge < 0) return joints(smoothNoise(x / 5, y / 5));
        const bevel = Math.max(0, 1 - toEdge / 1.6) * (fromX + fromY * 1.6 < 0 ? 0.18 : -0.26);
        const level = 0.58 + (hash(column + 5, row) - 0.5) * 0.3 + (smoothNoise(x / 4, y / 3) - 0.5) * 0.16;
        return tones(level + bevel - nearness(-distance) * 0.2 - turfShade * 0.2);
    };
}

function plazaShader(paving: GroundShades, grass: MeadowShades, middle: PixelPoint): Shader {
    const tones = createRamp([paving.edge, paving.dark, paving.base, paving.light], TONES);
    const joints = createRamp([paving.edge, paving.edge, grass.edge], TONES);
    const compassAt = compassPainter();
    return (x, y, distance, turfShade) => {
        const bent = (smoothNoise(x / 9, y / 9) - 0.5) * 1.6;
        const fromX = x - middle.x + bent;
        const fromY = y - middle.y + bent;
        const reach = Math.hypot(fromX, fromY);
        const straightReach = Math.hypot(x - middle.x, y - middle.y);
        if (straightReach < PLAZA.compass) return compassAt(x - middle.x, y - middle.y, straightReach, smoothNoise(x / 9, y / 7));
        const outward = Math.max(0, reach - PLAZA.compass) / PLAZA.ring;
        const ring = Math.floor(outward);
        const stones = Math.round((Math.PI * 2 * (PLAZA.compass + (ring + 0.5) * PLAZA.ring)) / PLAZA.stone);
        const around = (Math.atan2(fromY, fromX) / (Math.PI * 2) + 0.5) * stones + (ring % 2) / 2;
        const stone = Math.floor(around) % stones;
        const toSide = Math.min(around % 1, 1 - (around % 1)) * PLAZA.stone;
        const toRing = Math.min(outward - ring, ring + 1 - outward) * PLAZA.ring;
        if (Math.min(toSide, toRing) < 0.7) return joints(smoothNoise(x / 5, y / 5));
        const isBand = ring % 4 === 0;
        const isSunlit = outward - ring > 0.5 === fromX + fromY * 1.6 > 0;
        const bevel = Math.max(0, 1 - toRing / 2.2) * (isSunlit ? -0.2 : 0.16);
        const level = (isBand ? 0.34 : 0.68) + (hash(stone, ring) - 0.5) * 0.24 + (smoothNoise(x / 4, y / 3) - 0.5) * 0.14;
        return tones(level + bevel - nearness(-distance) * 0.2 - turfShade * 0.2);
    };
}

function compassPainter() {
    const disc = createRamp([COMPASS.disc.dark, COMPASS.disc.light], TONES);
    const wind = createRamp([COMPASS.wind.dark, COMPASS.wind.light], TONES);
    const sun = createRamp([COMPASS.sun.dark, COMPASS.sun.light], TONES);
    const radius = PLAZA.compass;
    return (x: number, y: number, reach: number, wear: number): string => {
        const isRim = reach > radius - 2 || Math.abs(reach - radius * 0.86) < 0.8;
        if (isRim) return COMPASS.groove;
        const main = starPoint(x, y, radius * 0.84, radius * 0.24);
        const diagonal = starPoint((x + y) * Math.SQRT1_2, (y - x) * Math.SQRT1_2, radius * 0.6, radius * 0.26);
        const shade = (side: number) => (side > 0 ? 0.24 : 0.82) + (wear - 0.5) * 0.24;
        if (reach < radius * 0.09) return sun(0.9);
        if (main.depth > 0) return main.depth < 0.035 ? COMPASS.groove : wind(shade(main.side));
        if (diagonal.depth > 0) return diagonal.depth < 0.05 ? COMPASS.groove : sun(shade(diagonal.side));
        return disc(0.66 + (wear - 0.5) * 0.4 + (reach > radius * 0.86 ? -0.3 : 0));
    };
}

function starPoint(x: number, y: number, tip: number, notch: number): { depth: number; side: number } {
    const isSideways = Math.abs(x) > Math.abs(y);
    const along = isSideways ? Math.abs(x) : Math.abs(y);
    const side = isSideways ? y * Math.sign(x) : -x * Math.sign(y);
    const corner = notch * Math.SQRT1_2;
    return { depth: 1 - along / tip - (Math.abs(side) * (1 - corner / tip)) / corner, side };
}

export function middleOf(zone: ZoneDef): PixelPoint {
    return { x: (zone.column + zone.columns / 2) * TILE_SIZE, y: (zone.row + zone.rows / 2) * TILE_SIZE };
}

function yardShader(yard: GroundShades): Shader {
    const tones = createRamp([yard.edge, yard.dark, yard.base, yard.light], TONES);
    return (x, y, distance, turfShade) => {
        const level = 0.4 + brushStrokes(x, y, WASH.dirt) * 0.55 + strawLight(x, y);
        return tones(level - nearness(-distance) * 0.4 - turfShade * 0.16);
    };
}

function pastureShader(pasture: GroundShades): Shader {
    const tones = createRamp([pasture.edge, pasture.dark, pasture.base, pasture.light], TONES);
    return (x, y, distance) => tones(0.18 + brushStrokes(x, y, WASH.pasture) * 0.8 - nearness(-distance) * 0.2);
}

function sandShader(sand: GroundShades): Shader {
    const tones = createRamp([sand.edge, sand.dark, sand.base, sand.light], TONES);
    return (x, y, distance, turfShade) => {
        const bend = (smoothNoise(x / 26, y / 18) - 0.5) * 16;
        const ripple = Math.sin((y + bend) / 2.6) * 0.05 * smoothNoise(x / 30 + 9, y / 24);
        const level = 0.44 + brushStrokes(x, y, WASH.dirt) * 0.5 + ripple;
        return tones(level - nearness(-distance) * 0.3 - turfShade * 0.1);
    };
}

function nearness(distance: number): number {
    return Math.min(1, Math.max(0, 1 - distance / EDGE.softness)) ** 2;
}

function strawLight(x: number, y: number): number {
    const cellX = Math.floor(x / 6);
    const cellY = Math.floor(y / 6);
    const straw = hash(cellX, cellY);
    if (straw < 1 - SCATTER.straw) return 0;
    const alongX = x - cellX * 6;
    const alongY = y - cellY * 6;
    const slope = straw > 1 - SCATTER.straw / 2 ? alongX - alongY : alongX + alongY - 5;
    if (Math.abs(slope) > 0.6 || alongX < 0.7 || alongX > 5) return 0;
    return hash(cellY, cellX) > 0.4 ? 0.25 : -0.25;
}

function pebbleLight(x: number, y: number): number {
    const cellX = Math.floor(x / 8);
    const cellY = Math.floor(y / 8);
    if (hash(cellX + 31, cellY) < 1 - SCATTER.pebbles) return 0;
    const fromX = (x - cellX * 8 - 2.5 - hash(cellX, cellY) * 3) / 1.7;
    const fromY = (y - cellY * 8 - 2.5 - hash(cellX, cellY + 9) * 3) / 1.2;
    return Math.hypot(fromX, fromY) > 1 ? 0 : -fromY * 0.3;
}

function brushStrokes(x: number, y: number, washSize: number): number {
    const wash = smoothNoise(x / washSize, y / (washSize * 0.75));
    const patch = smoothNoise((x + y * 0.6) / 34 + 50, (y - x * 0.25) / 20);
    const stroke = smoothNoise((x + y * 0.3) / 6, (y - x * 0.2) / 2.4 + 90);
    return 0.5 + ((wash - 0.5) * 0.62 + (patch - 0.5) * 0.3 + (stroke - 0.5) * WASH.stroke) * WASH.contrast;
}
