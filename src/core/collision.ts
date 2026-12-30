import { TILE_SIZE } from "../data/areas";
import type { AreaDef, TileRect } from "../data/areas";
import { PROP_FOOTPRINT } from "../data/props";
import type { PropDef } from "../data/props";

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

const FENCE_THICKNESS = 12;

export function overlaps(a: Box, b: Box): boolean {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function buildObstacles(area: AreaDef): Box[] {
    return [
        ...mapEdges(area),
        ...fences(area),
        ...pondBoxes(area.pond),
        toBox(area.house),
        ...area.props.map(propBox),
    ];
}

function toBox(rect: TileRect): Box {
    return {
        x: rect.column * TILE_SIZE,
        y: rect.row * TILE_SIZE,
        width: rect.columns * TILE_SIZE,
        height: rect.rows * TILE_SIZE,
    };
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

function fences(area: AreaDef): Box[] {
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const exitTop = area.exit.row * TILE_SIZE;
    const exitBottom = exitTop + TILE_SIZE;
    const rightFenceX = width - FENCE_THICKNESS;
    return [
        { x: 0, y: 0, width, height: FENCE_THICKNESS },
        { x: 0, y: height - FENCE_THICKNESS, width, height: FENCE_THICKNESS },
        { x: 0, y: 0, width: FENCE_THICKNESS, height },
        { x: rightFenceX, y: 0, width: FENCE_THICKNESS, height: exitTop },
        { x: rightFenceX, y: exitBottom, width: FENCE_THICKNESS, height: height - exitBottom },
    ];
}

function pondBoxes(pond: TileRect): Box[] {
    const { x, y, width, height } = toBox(pond);
    return [
        { x: x + TILE_SIZE, y, width: width - 2 * TILE_SIZE, height },
        { x, y: y + TILE_SIZE, width, height: height - 2 * TILE_SIZE },
    ];
}

function propBox(prop: PropDef): Box {
    const { width, height } = PROP_FOOTPRINT[prop.kind];
    return {
        x: (prop.column + 0.5) * TILE_SIZE - width / 2,
        y: (prop.row + 1) * TILE_SIZE - height,
        width,
        height,
    };
}
