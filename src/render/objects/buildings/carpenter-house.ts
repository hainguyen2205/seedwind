import type { Brush } from "../../art/brush";
import { dab, line, ring, shape } from "../../art/brush";
import { HEIGHT } from "../../tokens/scale";
import { DARK_ROOM, DOOR_PAINT, STONE, villageRoof, WOOD } from "../../tokens/materials";
import { cottage } from "../shared/cottage";
import {
    block, gableWall, paintBoards, paintChimney, paintDoor, paintFlowerBox, paintFooting, paintGableRoof, paintLantern, paintRoof, paintShade, paintSteps, paintTimber, paintWindow,
} from "../shared/facade";

const SIZE = { width: 140, height: HEIGHT.villageHouse - 5 };
const DOOR_X = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const GABLE = { center: 55, apex: 36, reach: 43, slope: 0.98, ridgeDepth: 24, eaveDepth: 24 };
const HALF = 36;
const WALL_LEFT = GABLE.center - HALF;
const WALL_RIGHT = GABLE.center + HALF;
const LOFT_FLOOR = 81;
const WORKSHOP = { right: 129, eave: 93 };
const CHIMNEY = { x: 31, top: 11 };

export const carpenterHouse = cottage({
    size: SIZE,
    footprint: { left: WALL_LEFT, right: WORKSHOP.right },
    chimney: { x: CHIMNEY.x, y: CHIMNEY.top },
    paint: (brush, season) => {
        const roof = villageRoof("carpenter", season);
        paintWorkshop(brush);
        paintRoof(brush, [[WALL_RIGHT - 6, 72], [124, 72], [136, WORKSHOP.eave], [WALL_RIGHT - 6, WORKSHOP.eave]], roof, 0.58);
        paintChimney(brush, CHIMNEY.x, CHIMNEY.top, 62);
        paintBoards(brush, block(WALL_LEFT, LOFT_FLOOR, WALL_RIGHT, GROUND), WOOD, { spacing: 5.6, isUpright: false });
        paintBoards(brush, gableWall(GABLE, HALF, LOFT_FLOOR), WOOD, { spacing: 5, isUpright: true });
        paintFooting(brush, WALL_LEFT, WALL_RIGHT, GROUND - 7, GROUND);
        paintTimber(brush, [[WALL_LEFT, LOFT_FLOOR], [WALL_RIGHT, LOFT_FLOOR]], 3.6);
        for (const x of [WALL_LEFT + 2, WALL_RIGHT - 2]) paintTimber(brush, [[x, LOFT_FLOOR + 2], [x, GROUND - 8]], 3.6);
        paintLoft(brush);
        paintWindow(brush, { kind: "square", x: 40, y: 99, halfWidth: 7, halfHeight: 7 }, { shutters: DOOR_PAINT.green });
        paintFlowerBox(brush, season, 40, 109.6, 10);
        paintDoor(brush, { x: DOOR_X, foot: GROUND - 4, halfWidth: 8.5, height: HEIGHT.door, paint: DOOR_PAINT.green });
        paintSteps(brush, DOOR_X, GROUND - 4, GROUND, 11, 1, STONE);
        paintGableRoof(brush, GABLE, roof);
        paintLantern(brush, 84, 93);
    },
});

function paintLoft(brush: Brush): void {
    const x = GABLE.center;
    paintWindow(brush, { kind: "round", x, y: 65, halfWidth: 7, halfHeight: 7 });
    for (let tooth = 0; tooth < 12; tooth++) {
        const angle = (tooth / 12) * Math.PI * 2;
        const at = (turn: number, reach: number): [number, number] => [x + Math.cos(angle + turn) * reach, 65 + Math.sin(angle + turn) * reach];
        shape(brush, [at(-0.2, 9), at(0.2, 9), at(0.2, 12)], STONE.light, STONE.outline, 0.4);
    }
    ring(brush, x, 65, 8.4, 8.4, 1.6, STONE.base);
}

function paintWorkshop(brush: Brush): void {
    const { right, eave } = WORKSHOP;
    paintBoards(brush, block(WALL_RIGHT - 2, 84, right, GROUND), { ...WOOD, light: WOOD.base, base: WOOD.dark }, { spacing: 6, isUpright: true });
    paintShade(brush, block(WALL_RIGHT - 2, 84, right, GROUND), 2.2);
    line(brush, [[98, eave + 7], [108, eave + 11]], 2.4, STONE.light);
    line(brush, [[98, eave + 9.4], [108, eave + 12.2]], 0.6, STONE.outline);
    ring(brush, 110.4, eave + 12, 1.8, 1.8, 1.4, WOOD.light);
    for (const [index, x] of [115, 119, 123].entries()) {
        shape(brush, [[x, eave + 3 + index], [x + 3, eave + 3 + index], [x + 4.6, GROUND], [x + 1, GROUND]], index % 2 === 0 ? WOOD.light : WOOD.base, WOOD.outline);
    }
    for (const [row, count] of [4, 3, 2].entries()) {
        for (let log = 0; log < count; log++) {
            const x = WALL_RIGHT + 6 + row * 3.3 + log * 6.6;
            const y = GROUND - 3.6 - row * 5.8;
            dab(brush, x, y, 3.7, 3.7, WOOD.outline);
            dab(brush, x, y, 3, 3, WOOD.light);
            ring(brush, x, y, 1.7, 1.7, 0.5, WOOD.base);
            dab(brush, x, y, 0.6, 0.6, DARK_ROOM);
        }
    }
    paintTimber(brush, [[right, eave], [right, GROUND - 1]], 3.4);
    paintTimber(brush, [[right - 8, eave + 1], [right, eave + 9]], 2);
}
