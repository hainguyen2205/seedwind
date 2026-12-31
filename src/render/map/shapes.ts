import { RISE_HEIGHT } from "../../core/grid";
import type { Distance } from "../../core/shapes";
import type { AreaDef, TileRect } from "../../core/types";

const FIELD_CELL = 4;
const FIELD_MARGIN = Math.ceil((RISE_HEIGHT.cliff * 2) / FIELD_CELL) + 1;

export function reachingMapEdge(rect: TileRect, area: AreaDef): TileRect {
    const left = rect.column === 0 ? rect.column - 1 : rect.column;
    const top = rect.row === 0 ? rect.row - 1 : rect.row;
    const right = rect.column + rect.columns + (rect.column + rect.columns === area.columns ? 1 : 0);
    const bottom = rect.row + rect.rows + (rect.row + rect.rows === area.rows ? 1 : 0);
    return { column: left, row: top, columns: right - left, rows: bottom - top };
}

// Measuring every curve for each of the ground's millions of pixels takes seconds, so distances are read off a coarse grid.
export function sampled(distance: Distance, width: number, height: number): Distance {
    const columns = Math.ceil(width / FIELD_CELL) + FIELD_MARGIN * 2;
    const rows = Math.ceil(height / FIELD_CELL) + FIELD_MARGIN * 2;
    const values = new Float32Array(columns * rows);
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            values[row * columns + column] = Math.min(1e4, distance((column - FIELD_MARGIN) * FIELD_CELL, (row - FIELD_MARGIN) * FIELD_CELL));
        }
    }
    return (x, y) => {
        const gridX = x / FIELD_CELL + FIELD_MARGIN;
        const gridY = y / FIELD_CELL + FIELD_MARGIN;
        const column = Math.floor(gridX);
        const row = Math.floor(gridY);
        const alongX = gridX - column;
        const alongY = gridY - row;
        const corner = row * columns + column;
        const upper = values[corner] * (1 - alongX) + values[corner + 1] * alongX;
        const lower = values[corner + columns] * (1 - alongX) + values[corner + columns + 1] * alongX;
        return upper * (1 - alongY) + lower * alongY;
    };
}
