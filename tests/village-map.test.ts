import { describe, expect, test } from "vitest";
import { overlaps } from "../src/core/collision";
import { tileKindAt, toBox } from "../src/core/grid";
import { propsIn } from "../src/core/woods";
import { village } from "../src/data/areas/village";
import { reachableTiles } from "./walking";

describe("village map", () => {
    test("leads a walkable path to every exit", () => {
        const reached = reachableTiles(village);

        for (const { column, row } of village.exits) {
            expect(tileKindAt(village, column, row)).toBe("path");
            expect(reached).toContain(`${column},${row}`);
        }
    });

    test("lets the player reach the front of every building", () => {
        const reached = reachableTiles(village);

        for (const { column, row, columns, rows } of village.buildings) {
            expect(reached).toContain(`${Math.floor(column + columns / 2)},${row + rows}`);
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

    test("gathers the great windmill and the four wind pillars on the round square", () => {
        const { column, row, columns, rows } = village.buildings.find(({ kind }) => kind === "great_windmill")!;
        const pillars = village.props.filter(({ kind }) => kind.endsWith("_pillar"));

        expect(tileKindAt(village, column, row)).toBe("plaza");
        expect(tileKindAt(village, column + columns - 1, row + rows - 1)).toBe("plaza");
        expect(pillars).toHaveLength(4);
        for (const pillar of pillars) expect(tileKindAt(village, pillar.column, Math.floor(pillar.row))).toBe("plaza");
        expect(tileKindAt(village, 22, 16)).toBe("grass");
    });
});
