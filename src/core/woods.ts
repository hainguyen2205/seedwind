import { isGrassAround, isInside, TILE_SIZE } from "./grid";
import { createRandom } from "./rng";
import type { AreaDef, PropDef, WoodsDef } from "./types";

const TREE_SPACING = { columns: 3, rows: 2 };
const BUILDING_CLEARANCE = 2;

export function propsIn(area: AreaDef): PropDef[] {
    return [...area.props, ...area.woods.flatMap((woods, index) => plantTrees(area, woods, index + 1))];
}

function plantTrees(area: AreaDef, woods: WoodsDef, seed: number): PropDef[] {
    const random = createRandom(seed);
    const trees: PropDef[] = [];
    for (let row = 0; row < woods.rows; row += TREE_SPACING.rows) {
        const stagger = (row / TREE_SPACING.rows) % 2 === 0 ? 0 : TREE_SPACING.columns / 2;
        for (let column = 0; column < woods.columns; column += TREE_SPACING.columns) {
            const tree = {
                kind: woods.trees[Math.floor(random() * woods.trees.length)],
                column: woods.column + column + stagger + random() * 1.4 - 0.7,
                row: woods.row + row + random() * 1.2 - 0.6,
            };
            if (isClearing(area, tree)) trees.push(tree);
        }
    }
    return trees;
}

function isClearing(area: AreaDef, { column, row }: PropDef): boolean {
    const isNearBuilding = area.buildings.some((building) =>
        isInside(
            {
                column: building.column - BUILDING_CLEARANCE,
                row: building.row,
                columns: building.columns + BUILDING_CLEARANCE * 2,
                rows: building.rows + BUILDING_CLEARANCE,
            },
            column,
            row,
        ),
    );
    return !isNearBuilding && [0, 1].every((side) => isGrassAround(area, (column + side) * TILE_SIZE, (row + 0.7) * TILE_SIZE));
}
