import type { Brush } from "../../art/brush";
import { dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { HEIGHT } from "../../tokens/scale";
import { DARK_ROOM, DOOR_PAINT, HAY, STONE, villageRoof, WOOD } from "../../tokens/materials";
import { cottage } from "../shared/cottage";
import {
    block, gableWall, paintChimney, paintDoor, paintFlowerBox, paintFooting, paintGableRoof, paintLantern, paintPlaster, paintRoof, paintShade, paintSteps, paintTimber, paintWindow,
} from "../shared/facade";

const SIZE = { width: 124, height: HEIGHT.villageHouse + 4 };
const CENTER = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const GABLE = { center: CENTER, apex: 29, reach: 37, slope: 1.42, ridgeDepth: 20, eaveDepth: 20 };
const HALF = 29;
const LEFT = CENTER - HALF;
const RIGHT = CENTER + HALF;
const CELL = 7;
const HONEYCOMB = [[0, -1.5], [-0.866, 0], [0.866, 0]];
const PANTRY = { right: 111, eave: 101 };
const CHIMNEY = { x: 39, top: 24 };

export const beekeeperHouse = cottage({
    size: SIZE,
    footprint: { left: 14, right: PANTRY.right },
    chimney: { x: CHIMNEY.x, y: CHIMNEY.top },
    paint: (brush, season) => {
        const roof = villageRoof("beekeeper", season);
        paintPlaster(brush, block(RIGHT - 2, 92, PANTRY.right, GROUND));
        paintFooting(brush, RIGHT - 2, PANTRY.right, GROUND - 7, GROUND);
        paintTimber(brush, [[PANTRY.right - 1.6, 98], [PANTRY.right - 1.6, GROUND - 8]], 2.6);
        paintWindow(brush, { kind: "square", x: 100.6, y: 113, halfWidth: 4.6, halfHeight: 5 });
        paintRoof(brush, [[RIGHT - 4, 78], [106, 78], [118, PANTRY.eave], [RIGHT - 4, PANTRY.eave]], roof, 0.56);
        paintChimney(brush, CHIMNEY.x, CHIMNEY.top, 70, 5);
        const front = gableWall(GABLE, HALF, GROUND);
        paintPlaster(brush, front);
        paintFooting(brush, LEFT, RIGHT, GROUND - 8, GROUND);
        paintTimber(brush, [[LEFT, 88], [RIGHT, 88]], 3.2);
        for (const x of [LEFT + 1.8, RIGHT - 1.8]) paintTimber(brush, [[x, 73], [x, GROUND - 9]], 3);
        paintHoneycomb(brush);
        for (const x of [CENTER - 18.6, CENTER + 18.6]) {
            paintWindow(brush, { kind: "hexagon", x, y: 103, halfWidth: 6, halfHeight: 6.6 }, { frame: DOOR_PAINT.honey });
            paintFlowerBox(brush, season, x, 114, 7);
        }
        paintDoor(brush, { x: CENTER, foot: GROUND - 4, halfWidth: 8, height: HEIGHT.door, paint: DOOR_PAINT.honey, isArched: true });
        paintSteps(brush, CENTER, GROUND - 4, GROUND, 11, 1, STONE);
        paintGableRoof(brush, GABLE, roof);
        paintLantern(brush, CENTER, 92);
        paintHives(brush);
    },
});

function paintHoneycomb(brush: Brush): void {
    const middleY = 71;
    for (const [across, down] of HONEYCOMB) {
        const x = CENTER + across * CELL * 2;
        const y = middleY + down * CELL;
        paintWindow(brush, { kind: "hexagon", x, y: y + 1, halfWidth: CELL - 1.4, halfHeight: CELL - 1.4 }, { frame: DOOR_PAINT.honey });
    }
}

function paintHives(brush: Brush): void {
    const bench = GROUND - 7;
    for (const x of [6, 25]) shape(brush, block(x, bench, x + 2.4, GROUND), WOOD.dark, WOOD.outline);
    for (const x of [10.6, 23.4]) paintHive(brush, x, bench - 1);
    shape(brush, block(3, bench - 1.4, 31, bench + 1.4), WOOD.light, WOOD.outline);
}

function paintHive(brush: Brush, x: number, foot: number): void {
    const coils = [6, 6, 5.4, 4.4, 2.8];
    const straw = sideLight(brush, x - 6, x + 6, [HAY.light, HAY.base, HAY.dark]);
    for (const [coil, reach] of coils.entries()) {
        const y = foot - 1.8 - coil * 3.1;
        dab(brush, x, y, reach + OUTLINE.object, 2.3, HAY.outline);
        dab(brush, x, y, reach, 1.75, straw);
        line(brush, [[x - reach * 0.7, y - 0.6], [x + reach * 0.1, y - 0.6]], 0.5, HAY.light);
    }
    dab(brush, x, foot - 3.4, 1.6, 1.7, DARK_ROOM);
    paintShade(brush, block(x - 5, foot - 0.6, x + 5, foot));
}
