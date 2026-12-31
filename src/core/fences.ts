import type { FenceDef, TilePoint } from "./types";

export interface FenceTile extends TilePoint {
    isRail: boolean;
    isGatePost: boolean;
    joinsLeft: boolean;
    joinsRight: boolean;
}

export function fenceTiles(fence: FenceDef): FenceTile[] {
    const right = fence.column + fence.columns - 1;
    const bottom = fence.row + fence.rows - 1;
    const isGate = (column: number, row: number) => fence.gates.some((gate) => gate.column === column && gate.row === row);
    const tiles: FenceTile[] = [];
    for (let row = fence.row; row <= bottom; row++) {
        const isRail = row === fence.row || row === bottom;
        for (let column = fence.column; column <= right; column += isRail ? 1 : fence.columns - 1) {
            if (isGate(column, row)) continue;
            const isGatePost = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => isGate(column + dx, row + dy));
            tiles.push({
                column,
                row,
                isRail,
                isGatePost,
                joinsLeft: column > fence.column && !isGate(column - 1, row),
                joinsRight: column < right && !isGate(column + 1, row),
            });
        }
    }
    return tiles;
}
