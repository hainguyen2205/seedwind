import { describe, expect, test } from "vitest";
import { overlaps } from "../src/core/collision";
import { tileKindAt, toBox } from "../src/core/grid";
import { propsIn } from "../src/core/woods";
import { village } from "../src/data/areas/village";
import { reachableTiles } from "./walking";

describe("village map", () => {
    test("leads a walkable path to every exit", () => {
        const reached = reachableTiles(village);

        for (const { leadsTo, column, row } of village.exits) {
            expect(tileKindAt(village, column, row)).toBe(leadsTo === "beach" ? "sand" : "path");
            expect(reached).toContain(`${column},${row}`);
        }
    });

    test("lets the player reach the front of every building", () => {
        const reached = reachableTiles(village);

        for (const { column, row, columns, rows } of village.buildings) {
            expect(reached).toContain(`${Math.floor(column + columns / 2)},${Math.ceil(row + rows)}`);
        }
    });

    test("keeps trees and props off the paths, the bridge, the water and the buildings", () => {
        const misplaced = propsIn(village).filter(({ column, row }) => {
            const tile = { column: Math.floor(column), row: Math.floor(row) };
            const isOnBuilding = village.buildings.some((building) => overlaps(toBox(building), toBox({ ...tile, columns: 1, rows: 1 })));
            return isOnBuilding || ["path", "water", "bridge"].includes(tileKindAt(village, tile.column, tile.row));
        });

        expect(misplaced).toEqual([]);
    });

    test("climbs to Wind Hill only by the stairs", () => {
        const withoutStairs = { ...village, stairs: [] };
        const windHill = village.exits.find(({ leadsTo }) => leadsTo === "wind_hill")!;

        expect(reachableTiles(withoutStairs)).not.toContain(`${windHill.column},${windHill.row}`);
    });

    test("stands each wind pillar on the side its spirit blows from", () => {
        const plaza = village.zones.find(({ ground }) => ground === "plaza")!;
        const middle = { column: plaza.column + plaza.columns / 2, row: plaza.row + plaza.rows / 2 };
        const sideOf = (kind: string) => {
            const { column, row } = village.props.find((prop) => prop.kind === kind)!;
            expect(tileKindAt(village, column, Math.floor(row))).toBe("plaza");
            return [Math.round((column + 0.5 - middle.column) / 6), Math.round((row + 1 - middle.row) / 6)];
        };

        expect(sideOf("owl_pillar")).toEqual([0, -1]);
        expect(sideOf("fox_pillar")).toEqual([1, 0]);
        expect(sideOf("fish_pillar")).toEqual([0, 1]);
        expect(sideOf("deer_pillar")).toEqual([-1, 0]);
    });

    test("keeps the great windmill on its own terrace, off the round square", () => {
        const { column, row, columns, rows } = village.buildings.find(({ kind }) => kind === "great_windmill")!;

        expect(tileKindAt(village, column, row)).toBe("stone");
        expect(tileKindAt(village, column + columns - 1, row + rows - 1)).toBe("stone");
    });
});
