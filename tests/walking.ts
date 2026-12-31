import { buildObstacles, overlaps } from "../src/core/collision";
import { TILE_SIZE } from "../src/core/grid";
import type { Box } from "../src/core/shapes";
import type { AreaDef, TilePoint } from "../src/core/types";

export function reachableTiles(area: AreaDef, obstacles = buildObstacles(area)): Set<string> {
    const reached = new Set<string>();
    const waiting = [area.start];
    while (waiting.length > 0) {
        const { column, row } = waiting.pop()!;
        const key = `${column},${row}`;
        if (reached.has(key) || !isWalkable(area, { column, row }, obstacles)) continue;
        reached.add(key);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) waiting.push({ column: column + dx, row: row + dy });
    }
    return reached;
}

function isWalkable(area: AreaDef, { column, row }: TilePoint, obstacles: Box[]): boolean {
    if (column < 0 || column >= area.columns || row < 0 || row >= area.rows) return false;
    const middle = { x: column * TILE_SIZE + 3, y: row * TILE_SIZE + 5, width: 10, height: 6 };
    return !obstacles.some((obstacle) => overlaps(middle, obstacle));
}
