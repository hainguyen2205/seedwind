import { Graphics } from "pixi.js";
import { TILE_SIZE, tileKindAt } from "../../core/grid";
import type { AreaDef } from "../../core/types";
import { TILE_COLORS } from "./tiles";

const GRID_LINE = { width: 0.5, color: "#1D3B1A", alpha: 0.2 };

export function drawMap(area: AreaDef): Graphics {
    const map = new Graphics();
    for (let row = 0; row < area.rows; row++) {
        for (let column = 0; column < area.columns; column++) {
            map.rect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE)
                .fill(TILE_COLORS[tileKindAt(area, column, row)])
                .stroke(GRID_LINE);
        }
    }
    return map;
}
