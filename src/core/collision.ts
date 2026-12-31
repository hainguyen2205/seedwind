import { PROP_FOOTPRINT } from "../data/props";
import { fenceTiles } from "./fences";
import { bottomCenterOf, isCliffInTheWay, isWaterAt, TILE_SIZE, toBox } from "./grid";
import type { Box } from "./shapes";
import type { AreaDef, FenceDef, PropDef } from "./types";
import { propsIn } from "./woods";

const FENCE_THICKNESS = 6;
const TERRAIN_CELL = TILE_SIZE / 2;
// The drawn shoreline wanders a few pixels around the exact shape, so feet stop slightly before it.
const SHORE_MARGIN = 3;

export function overlaps(a: Box, b: Box): boolean {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function buildObstacles(area: AreaDef): Box[] {
    return [
        ...mapEdges(area),
        ...area.fences.flatMap(fenceBoxes),
        ...terrainRows(area),
        ...area.buildings.map(toBox),
        ...propsIn(area).map(propBox),
    ];
}

function mapEdges(area: AreaDef): Box[] {
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    return [
        { x: -TILE_SIZE, y: 0, width: TILE_SIZE, height },
        { x: width, y: 0, width: TILE_SIZE, height },
        { x: 0, y: -TILE_SIZE, width, height: TILE_SIZE },
        { x: 0, y: height, width, height: TILE_SIZE },
    ];
}

function fenceBoxes(fence: FenceDef): Box[] {
    return fenceTiles(fence).map(({ column, row, isRail }) => {
        const x = column * TILE_SIZE;
        const y = row * TILE_SIZE;
        const inset = (TILE_SIZE - FENCE_THICKNESS) / 2;
        return isRail
            ? { x, y: y + TILE_SIZE - 3 - FENCE_THICKNESS, width: TILE_SIZE, height: FENCE_THICKNESS }
            : { x: x + inset, y, width: FENCE_THICKNESS, height: TILE_SIZE };
    });
}

function terrainRows(area: AreaDef): Box[] {
    const boxes: Box[] = [];
    const isBlocked = (cellX: number, cellY: number) => {
        const x = (cellX + 0.5) * TERRAIN_CELL;
        const y = (cellY + 0.5) * TERRAIN_CELL;
        return isWaterAt(area, x, y, SHORE_MARGIN) || isCliffInTheWay(area, x, y);
    };
    const cellsAcross = (area.columns * TILE_SIZE) / TERRAIN_CELL;
    const cellsDown = (area.rows * TILE_SIZE) / TERRAIN_CELL;
    for (let cellY = 0; cellY < cellsDown; cellY++) {
        for (let cellX = 0; cellX < cellsAcross; cellX++) {
            if (!isBlocked(cellX, cellY)) continue;
            const first = cellX;
            while (cellX + 1 < cellsAcross && isBlocked(cellX + 1, cellY)) cellX++;
            boxes.push({ x: first * TERRAIN_CELL, y: cellY * TERRAIN_CELL, width: (cellX - first + 1) * TERRAIN_CELL, height: TERRAIN_CELL });
        }
    }
    return boxes;
}

function propBox(prop: PropDef): Box {
    const { width, height } = PROP_FOOTPRINT[prop.kind];
    const foot = bottomCenterOf(prop);
    return { x: foot.x - width / 2, y: foot.y - height, width, height };
}
