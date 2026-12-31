import { distanceToBox, distanceToCurve } from "./shapes";
import type { Box, Distance } from "./shapes";
import type { AreaDef, CurveDef, PixelPoint, PondDef, TileKind, TilePoint, TileRect, ZoneDef } from "./types";

export const TILE_SIZE = 16;
export const CLIFF_HEIGHT = 22;
const POND_ROUNDNESS = 0.875;
const UPLAND_ROUNDING = 40;
const CLIFF_EDGE_THICKNESS = 5;

export function bottomCenterOf(tile: TilePoint): PixelPoint {
    return { x: (tile.column + 0.5) * TILE_SIZE, y: (tile.row + 1) * TILE_SIZE };
}

export function isInside(rect: TileRect, column: number, row: number): boolean {
    return (
        column >= rect.column &&
        column < rect.column + rect.columns &&
        row >= rect.row &&
        row < rect.row + rect.rows
    );
}

export function toBox(rect: TileRect): Box {
    return {
        x: rect.column * TILE_SIZE,
        y: rect.row * TILE_SIZE,
        width: rect.columns * TILE_SIZE,
        height: rect.rows * TILE_SIZE,
    };
}

export function curvePoints({ points }: CurveDef): PixelPoint[] {
    return points.map(([column, row]) => ({ x: column * TILE_SIZE, y: row * TILE_SIZE }));
}

export function curveDistance(curve: CurveDef): Distance {
    return distanceToCurve(curvePoints(curve), curve.width * TILE_SIZE);
}

export function pondDistance(pond: PondDef): Distance {
    return distanceToBox(toBox(pond), (Math.min(pond.columns, pond.rows) / 2) * TILE_SIZE * POND_ROUNDNESS);
}

export function uplandDistance(area: AreaDef): Distance {
    const uplands = area.uplands.map((upland) => distanceToBox(toBox(upland), UPLAND_ROUNDING));
    return (x, y) => uplands.reduce((nearest, distance) => Math.min(nearest, distance(x, y)), Infinity);
}

export function plazaDistance(zone: ZoneDef): Distance {
    return distanceToBox(toBox(zone), (Math.min(zone.columns, zone.rows) / 2) * TILE_SIZE);
}

function isInZone(zone: ZoneDef, column: number, row: number): boolean {
    if (!isInside(zone, column, row)) return false;
    return zone.ground !== "plaza" || plazaDistance(zone)((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE) < 0;
}

interface AreaShapes {
    water: Distance[];
    upland: Distance;
    paths: Distance[];
}

const shapesByArea = new WeakMap<AreaDef, AreaShapes>();

function shapesOf(area: AreaDef): AreaShapes {
    const known = shapesByArea.get(area);
    if (known) return known;
    const shapes = {
        water: [...area.ponds.map(pondDistance), ...area.streams.map(curveDistance)],
        upland: uplandDistance(area),
        paths: area.paths.map(curveDistance),
    };
    shapesByArea.set(area, shapes);
    return shapes;
}

export function isWaterAt(area: AreaDef, x: number, y: number, margin = 0): boolean {
    const isOnBridge = area.bridges.some((bridge) => isInside(bridge, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)));
    return !isOnBridge && shapesOf(area).water.some((distance) => distance(x, y) < margin);
}

export function isCliffAt(area: AreaDef, x: number, y: number): boolean {
    const { upland } = shapesOf(area);
    return upland(x, y) >= 0 && upland(x, y - CLIFF_HEIGHT) < 0;
}

export function isCliffInTheWay(area: AreaDef, x: number, y: number): boolean {
    const isOnStairs = area.stairs.some((stairs) => distanceToBox(toBox(stairs), 0)(x, y) < TILE_SIZE / 2);
    return !isOnStairs && (isCliffAt(area, x, y) || Math.abs(shapesOf(area).upland(x, y)) < CLIFF_EDGE_THICKNESS);
}

export function tileKindAt(area: AreaDef, column: number, row: number): TileKind {
    const x = (column + 0.5) * TILE_SIZE;
    const y = (row + 0.5) * TILE_SIZE;
    if (area.bridges.some((bridge) => isInside(bridge, column, row))) return "bridge";
    if (area.stairs.some((stairs) => isInside(stairs, column, row))) return "stairs";
    if (isWaterAt(area, x, y)) return "water";
    if (isCliffAt(area, x, y)) return "cliff";
    const zone = area.zones.find((candidate) => isInZone(candidate, column, row));
    if (zone) return zone.ground;
    if (shapesOf(area).paths.some((distance) => distance(x, y) < 0)) return "path";
    return "grass";
}

export function isGrassAround(area: AreaDef, x: number, y: number): boolean {
    const reach = 8;
    return [[-reach, 0], [reach, 0], [0, -reach], [0, reach]].every(
        ([dx, dy]) => tileKindAt(area, Math.floor((x + dx) / TILE_SIZE), Math.floor((y + dy) / TILE_SIZE)) === "grass",
    );
}
