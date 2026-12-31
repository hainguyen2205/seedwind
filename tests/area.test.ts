import { describe, expect, test } from "vitest";
import { buildObstacles } from "../src/core/collision";
import { tileKindAt } from "../src/core/grid";
import type { AreaDef, PondDef } from "../src/core/types";
import { farm } from "../src/data/areas/farm";

const emptyArea: AreaDef = {
    id: farm.id,
    columns: 20,
    rows: 12,
    start: { column: 2, row: 2 },
    exits: [],
    paths: [],
    streams: [],
    waterfalls: [],
    bridges: [],
    uplands: [],
    stairs: [],
    fences: [],
    woods: [],
    zones: [],
    ponds: [],
    buildings: [],
    props: [],
    crops: [],
    buntings: [],
    tallGrass: [],
    flowerFields: [],
    butterflies: [],
};

function pondAt(column: number): PondDef {
    return { column, row: 3, columns: 6, rows: 6, lilyPads: [], reeds: [] };
}

describe("any area", () => {
    test("can have no buildings, zones or ponds", () => {
        expect(tileKindAt(emptyArea, 5, 5)).toBe("grass");
        expect(() => buildObstacles(emptyArea)).not.toThrow();
    });

    test("can have several ponds and zones", () => {
        const area: AreaDef = {
            ...emptyArea,
            ponds: [pondAt(1), pondAt(12)],
            zones: [{ ground: "stone", column: 8, row: 0, columns: 2, rows: 2 }, { ground: "yard", column: 8, row: 9, columns: 2, rows: 2 }],
        };

        expect(tileKindAt(area, 4, 6)).toBe("water");
        expect(tileKindAt(area, 15, 6)).toBe("water");
        expect(tileKindAt(area, 8, 0)).toBe("stone");
        expect(tileKindAt(area, 8, 9)).toBe("yard");
    });
});
