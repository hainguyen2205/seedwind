import type { AreaId } from "../core/types";

export const TILE_SIZE = 16;

export interface AreaDef {
    id: AreaId;
    name: string;
    columns: number;
    rows: number;
    start: { column: number; row: number };
}

export const farm: AreaDef = {
    id: "nong_trai",
    name: "Nông trại",
    columns: 40,
    rows: 30,
    start: { column: 6, row: 8 },
};
