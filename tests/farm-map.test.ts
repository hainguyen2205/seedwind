import { describe, expect, test } from "vitest";
import { buildObstacles } from "../src/core/collision";
import { isInside, tileKindAt } from "../src/core/grid";
import { propsIn } from "../src/core/woods";
import { farm } from "../src/data/areas/farm";
import { reachableTiles } from "./walking";

describe("farm map", () => {
    test("lets the player walk from home to every exit", () => {
        const reached = reachableTiles(farm);

        for (const { column, row } of farm.exits) expect(reached).toContain(`${column},${row}`);
    });

    test("lets the player walk into every zone", () => {
        const reached = [...reachableTiles(farm)].map((key) => key.split(",").map(Number));

        for (const zone of farm.zones) {
            expect(reached.some(([column, row]) => isInside(zone, column, row))).toBe(true);
        }
    });

    test.each([["coop", "yard"], ["barn", "pasture"]])("keeps the %s inside the %s", (kind, ground) => {
        const { column, row, columns, rows } = farm.buildings.find((building) => building.kind === kind)!;

        expect(tileKindAt(farm, column, row)).toBe(ground);
        expect(tileKindAt(farm, column + columns - 1, row + rows - 1)).toBe(ground);
    });

    test("stands the windmill in its yard", () => {
        const windmills = farm.buildings.filter(({ kind }) => kind === "windmill");

        expect(windmills).toHaveLength(1);
        expect(tileKindAt(farm, windmills[0].column, windmills[0].row + windmills[0].rows)).toBe("stone");
    });

    test("leads a path to every exit", () => {
        for (const { leadsTo, column, row } of farm.exits) expect(tileKindAt(farm, column, row)).toBe(leadsTo === "beach" ? "sand" : "path");
    });

    test("keeps trees and props off the paths, the bridge and the water", () => {
        const misplaced = propsIn(farm).filter(({ column, row }) =>
            ["path", "water", "bridge"].includes(tileKindAt(farm, Math.floor(column), Math.floor(row))),
        );

        expect(misplaced).toEqual([]);
    });

    test("keeps only animals and hay inside the pens", () => {
        const kinds = farm.props.filter(({ column, row }) => ["yard", "pasture"].includes(tileKindAt(farm, column, row))).map(({ kind }) => kind);

        expect(kinds.length).toBeGreaterThan(0);
        expect(kinds.every((kind) => ["cow", "chicken", "hay"].includes(kind))).toBe(true);
    });

    test("crosses the stream only over the bridge", () => {
        const withoutBridge = { ...farm, bridges: [] };
        const village = farm.exits.find(({ leadsTo }) => leadsTo === "village")!;

        expect(reachableTiles(farm, buildObstacles(withoutBridge))).not.toContain(`${village.column},${village.row}`);
    });

    test("raises the house and the windmill above the fields, reached only by stairs", () => {
        const reached = reachableTiles({ ...farm, stairs: [] });

        expect(reached).toContain(`${farm.start.column},${farm.start.row}`);
        expect(reached).toContain("22,15");
        expect(reached).not.toContain("14,21");
        expect(reached).not.toContain("14,28");
    });

    test("fences in the crops and the animals, not the whole map", () => {
        for (const fence of farm.fences) {
            expect(fence.gates.length).toBeGreaterThan(0);
            expect(fence.columns * fence.rows).toBeLessThan((farm.columns * farm.rows) / 4);
        }
    });
});
