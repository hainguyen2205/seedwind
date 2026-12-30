import type { AreaId } from "../core/types";
import type { PropDef } from "./props";

export const TILE_SIZE = 16;

export type TileKind = "grass" | "path" | "soil" | "water";
export type CropKind =
    | "sprout"
    | "mustard_greens"
    | "strawberry"
    | "water_spinach"
    | "watermelon"
    | "sweet_potato"
    | "pumpkin"
    | "daikon"
    | "cabbage";
export type CropPlot = "quick" | "slow" | "sprout";

export interface TileRect {
    column: number;
    row: number;
    columns: number;
    rows: number;
}

export interface CropRow extends TileRect {
    plot: CropPlot;
}

export interface AreaDef {
    id: AreaId;
    name: string;
    columns: number;
    rows: number;
    start: { column: number; row: number };
    exit: { column: number; row: number };
    paths: TileRect[];
    field: TileRect;
    pond: TileRect;
    house: TileRect;
    props: PropDef[];
    crops: CropRow[];
}

export const farm: AreaDef = {
    id: "farm",
    name: "Nông trại",
    columns: 40,
    rows: 30,
    start: { column: 6, row: 8 },
    exit: { column: 39, row: 14 },
    paths: [
        { column: 6, row: 7, columns: 1, rows: 8 },
        { column: 6, row: 14, columns: 34, rows: 1 },
        { column: 17, row: 15, columns: 2, rows: 1 },
        { column: 23, row: 13, columns: 1, rows: 1 },
    ],
    field: { column: 10, row: 16, columns: 16, rows: 10 },
    pond: { column: 29, row: 18, columns: 7, rows: 5 },
    house: { column: 4, row: 3, columns: 6, rows: 4 },
    props: [
        { kind: "cherry_tree", column: 14, row: 6 },
        { kind: "oak_tree", column: 20, row: 4 },
        { kind: "cherry_tree", column: 27, row: 8 },
        { kind: "oak_tree", column: 33, row: 6 },
        { kind: "cherry_tree", column: 36, row: 10 },
        { kind: "oak_tree", column: 3, row: 18 },
        { kind: "cherry_tree", column: 5, row: 23 },
        { kind: "oak_tree", column: 28, row: 26 },
        { kind: "cherry_tree", column: 37, row: 25 },
        { kind: "bush", column: 2, row: 7 },
        { kind: "bush", column: 11, row: 7 },
        { kind: "bush", column: 24, row: 5 },
        { kind: "bush", column: 7, row: 27 },
        { kind: "bush", column: 33, row: 26 },
        { kind: "bush", column: 30, row: 11 },
        { kind: "rock", column: 20, row: 11 },
        { kind: "rock", column: 27, row: 21 },
        { kind: "rock", column: 3, row: 12 },
        { kind: "stump", column: 17, row: 9 },
        { kind: "mailbox", column: 8, row: 8 },
        { kind: "barrel", column: 10, row: 6 },
        { kind: "sign", column: 37, row: 13 },
        { kind: "scarecrow", column: 18, row: 21 },
        { kind: "windmill", column: 23, row: 12 },
    ],
    crops: [
        { plot: "quick", column: 11, row: 17, columns: 6, rows: 2 },
        { plot: "slow", column: 11, row: 20, columns: 6, rows: 2 },
        { plot: "sprout", column: 11, row: 23, columns: 6, rows: 2 },
        { plot: "slow", column: 19, row: 17, columns: 6, rows: 2 },
        { plot: "sprout", column: 19, row: 20, columns: 6, rows: 2 },
        { plot: "quick", column: 19, row: 23, columns: 6, rows: 2 },
    ],
};

export function isInside(rect: TileRect, column: number, row: number): boolean {
    return (
        column >= rect.column &&
        column < rect.column + rect.columns &&
        row >= rect.row &&
        row < rect.row + rect.rows
    );
}

export function tileKindAt(area: AreaDef, column: number, row: number): TileKind {
    if (isInside(area.pond, column, row)) return "water";
    if (isInside(area.field, column, row)) return "soil";
    if (area.paths.some((path) => isInside(path, column, row))) return "path";
    return "grass";
}
