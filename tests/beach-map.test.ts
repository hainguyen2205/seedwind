import { describe, expect, test } from "vitest";
import { isWaterAt, tileKindAt, TILE_SIZE, toBox } from "../src/core/grid";
import { beach } from "../src/data/areas/beach";
import { reachableTiles } from "./walking";

describe("beach map", () => {
    test("leads to the farm, the village and the mine entrance", () => {
        const reached = reachableTiles(beach);

        for (const { column, row } of beach.exits) expect(reached).toContain(`${column},${row}`);
    });

    test("lets the player walk out over the water on every deck", () => {
        const reached = reachableTiles(beach);

        for (const { column, row, columns, rows } of beach.sea!.decks) {
            const middle = { column: Math.floor(column + columns / 2), row: Math.floor(row + rows / 2) };
            expect(tileKindAt(beach, middle.column, middle.row)).toBe("deck");
            expect(reached).toContain(`${middle.column},${middle.row}`);
        }
    });

    test("floats every boat on the sea, tied to posts on dry land", () => {
        for (const boat of beach.sea!.boats) {
            expect(tileKindAt(beach, Math.floor(boat.column), Math.floor(boat.row))).toBe("water");
            for (const post of boat.posts) {
                const { x, y } = toBox({ ...post, columns: 1, rows: 1 });
                expect(isWaterAt(beach, x + TILE_SIZE / 2, y + TILE_SIZE)).toBe(false);
            }
        }
    });
});
