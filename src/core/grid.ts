import { blendAll, distanceBelowLine, distanceToBox, distanceToCurve, distanceToEllipse } from "./shapes";
import type { Box, Distance } from "./shapes";
import type { AreaDef, CurveDef, DeckDef, PixelPoint, PondDef, RiseKind, SeaDef, TileKind, TilePoint, TileRect, UplandDef, ZoneDef } from "./types";

export const TILE_SIZE = 16;
export const RISE_HEIGHT: Record<RiseKind, number> = { cliff: 30, terrace: 13, ledge: 16 };
const POND_ROUNDNESS = 0.875;
const RISE_ROUNDING: Record<RiseKind, number> = { cliff: 40, terrace: 6, ledge: 40 };
const UPLAND_BLEND = 32;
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

export function plazaDistance(zone: ZoneDef): Distance {
    return distanceToBox(toBox(zone), (Math.min(zone.columns, zone.rows) / 2) * TILE_SIZE);
}

export function seaDistance({ shore }: SeaDef): Distance {
    return distanceBelowLine(shore.map(([column, row]) => ({ x: column * TILE_SIZE, y: row * TILE_SIZE })));
}

function deckDistance(deck: DeckDef): Distance {
    return deck.look === "round_quay" ? distanceToEllipse(toBox(deck)) : distanceToBox(toBox(deck), 0);
}

function isInZone(zone: ZoneDef, column: number, row: number): boolean {
    if (!isInside(zone, column, row)) return false;
    return zone.ground !== "plaza" || plazaDistance(zone)((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE) < 0;
}

export interface Elevation {
    rise: RiseKind;
    level: number;
    height: number;
    distance: Distance;
}

function createElevations(area: AreaDef): Elevation[] {
    const tiers = new Map<string, UplandDef[]>();
    for (const upland of area.uplands) {
        const tier = `${upland.level} ${upland.rise}`;
        tiers.set(tier, [...(tiers.get(tier) ?? []), upland]);
    }
    return [...tiers.values()]
        .map((uplands) => {
            const [{ rise, level }] = uplands;
            const boxes = uplands.map((upland) => distanceToBox(toBox(upland), RISE_ROUNDING[rise]));
            return { rise, level, height: RISE_HEIGHT[rise], distance: blendAll(boxes, UPLAND_BLEND) };
        })
        .sort((a, b) => b.level - a.level);
}

interface AreaShapes {
    water: Distance[];
    elevations: Elevation[];
    paths: Distance[];
    decks: Distance[];
}

const shapesByArea = new WeakMap<AreaDef, AreaShapes>();

function shapesOf(area: AreaDef): AreaShapes {
    const known = shapesByArea.get(area);
    if (known) return known;
    const shapes = {
        water: [...area.ponds.map(pondDistance), ...area.streams.map(curveDistance), ...(area.sea ? [seaDistance(area.sea)] : [])],
        elevations: createElevations(area),
        paths: area.paths.map(curveDistance),
        decks: (area.sea?.decks ?? []).map(deckDistance),
    };
    shapesByArea.set(area, shapes);
    return shapes;
}

export function isWaterAt(area: AreaDef, x: number, y: number, margin = 0): boolean {
    const isOnBridge = area.bridges.some((bridge) => isInside(bridge, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)));
    return !isOnBridge && !isOnDeck(area, x, y) && shapesOf(area).water.some((distance) => distance(x, y) < margin);
}

function isOnDeck(area: AreaDef, x: number, y: number): boolean {
    return shapesOf(area).decks.some((distance) => distance(x, y) < 0);
}

export function elevationsOf(area: AreaDef): Elevation[] {
    return shapesOf(area).elevations;
}

function slopeAt(area: AreaDef, x: number, y: number): "wall" | "edge" | "flat" {
    for (const { distance, height } of elevationsOf(area)) {
        const toEdge = distance(x, y);
        if (toEdge >= 0 && distance(x, y - height) < 0) return "wall";
        if (Math.abs(toEdge) < CLIFF_EDGE_THICKNESS) return "edge";
        if (toEdge < 0) return "flat";
    }
    return "flat";
}

export function isCliffInTheWay(area: AreaDef, x: number, y: number): boolean {
    const isOnStairs = area.stairs.some((stairs) => distanceToBox(toBox(stairs), 0)(x, y) < TILE_SIZE / 2);
    return !isOnStairs && slopeAt(area, x, y) !== "flat";
}

export function tileKindAt(area: AreaDef, column: number, row: number): TileKind {
    const x = (column + 0.5) * TILE_SIZE;
    const y = (row + 0.5) * TILE_SIZE;
    if (area.bridges.some((bridge) => isInside(bridge, column, row))) return "bridge";
    if (area.stairs.some((stairs) => isInside(stairs, column, row))) return "stairs";
    if (isOnDeck(area, x, y)) return "deck";
    if (isWaterAt(area, x, y)) return "water";
    if (slopeAt(area, x, y) === "wall") return "cliff";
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
