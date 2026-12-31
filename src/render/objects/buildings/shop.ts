import type { Season } from "../../../core/types";
import type { Brush, Point } from "../../art/brush";
import { dab, line, shape } from "../../art/brush";
import { hash } from "../../art/random";
import { HEIGHT } from "../../tokens/scale";
import { AWNING, BRASS, DARK_ROOM, DOOR_PAINT, PINWHEELS, PRODUCE, STONE, villageRoof, WALL, WOOD } from "../../tokens/materials";
import { cottage } from "../shared/cottage";
import {
    block, gableWall, paintChimney, paintDoor, paintFlowerBox, paintFooting, paintGableRoof, paintPlaster, paintRidge, paintRoof, paintShade, paintSteps, paintTimber, paintWindow,
} from "../shared/facade";

const SIZE = { width: 136, height: HEIGHT.villageHouse + 7 };
const CENTER = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const WALLS = { left: 14, right: 122, top: 64, floor: 97 };
const ROOF = { ridge: 27, eave: 68 };
const DORMER = { center: CENTER, apex: 44, reach: 25, slope: 0.98, ridgeDepth: 16, eaveDepth: 1 };
const CHIMNEY = { x: 101, top: 10 };
const CANOPY = { left: 13, right: 123, top: 98, bottom: 110, stripes: 14 };
const GOODS = Object.values(PRODUCE);

export const shop = cottage({
    size: SIZE,
    footprint: WALLS,
    chimney: { x: CHIMNEY.x, y: CHIMNEY.top },
    paint: (brush, season) => {
        const roof = villageRoof("shop", season);
        const { left, right, top, floor } = WALLS;
        paintPlaster(brush, block(left, top, right, GROUND));
        paintFooting(brush, left, right, GROUND - 8, GROUND);
        paintShade(brush, block(left, top, right, ROOF.eave + 6));
        for (const x of [left + 2, right - 2]) paintTimber(brush, [[x, top], [x, GROUND - 9]]);
        for (const x of [31, 105]) {
            paintWindow(brush, { kind: "square", x, y: 82, halfWidth: 5.5, halfHeight: 6.5 }, { shutters: DOOR_PAINT.blue });
            paintFlowerBox(brush, season, x, 91, 8);
        }
        paintRoof(brush, [[22, ROOF.ridge], [114, ROOF.ridge], [128, ROOF.eave], [8, ROOF.eave]], roof, 0.68);
        paintRidge(brush, [22, ROOF.ridge], [114, ROOF.ridge], roof);
        paintChimney(brush, CHIMNEY.x, CHIMNEY.top, 44);
        paintDormer(brush, season);
        paintTimber(brush, [[left, floor], [right, floor]], 3);
        for (const x of [36, 100]) paintDisplay(brush, x);
        paintDoor(brush, { x: CENTER, foot: GROUND - 5, halfWidth: 8.5, height: HEIGHT.door - 4, paint: DOOR_PAINT.blue });
        paintSteps(brush, CENTER, GROUND - 5, GROUND, 11, 2, STONE);
        paintCanopy(brush);
        paintSign(brush);
        paintCrate(brush, 27, 0);
        paintCrate(brush, 42, 5);
        paintCrate(brush, 107, 9);
    },
});

function paintDormer(brush: Brush, season: Season): void {
    paintPlaster(brush, gableWall(DORMER, 20, WALLS.floor));
    for (const side of [-1, 1]) paintTimber(brush, [[CENTER + side * 18.6, 66], [CENTER + side * 18.6, WALLS.floor]], 2.6);
    paintWindow(brush, { kind: "arched", x: CENTER, y: 69, halfWidth: 6.5, halfHeight: 8 });
    paintGableRoof(brush, DORMER, villageRoof("shop", season));
}

function paintDisplay(brush: Brush, x: number): void {
    shape(brush, block(x - 16, 106, x + 16, GROUND - 9), WOOD.light, WOOD.outline);
    shape(brush, block(x - 14, 107, x + 14, GROUND - 11), DARK_ROOM, WOOD.outline);
    for (const shelf of [GROUND - 11.6]) {
        for (let item = 0; item < 7; item++) {
            const goodsX = x - 11.4 + item * 3.8;
            const height = 3 + hash(item, Math.round(x)) * 3;
            dab(brush, goodsX, shelf - height * 0.5, 1.6, height * 0.56, GOODS[(item + Math.round(x)) % GOODS.length]);
            dab(brush, goodsX - 0.5, shelf - height * 0.7, 0.5, 0.7, WALL.light);
        }
    }
    line(brush, [[x, 107], [x, GROUND - 11]], 1.4, WOOD.base);
}

function paintCanopy(brush: Brush): void {
    const { left, right, top, bottom, stripes } = CANOPY;
    paintShade(brush, block(left + 2, bottom, right - 2, bottom + 6));
    const topAt = (index: number) => left + 5 + ((right - left - 10) * index) / stripes;
    const bottomAt = (index: number) => left + ((right - left) * index) / stripes;
    for (let index = 0; index < stripes; index++) {
        const isColored = index % 2 === 0;
        const from = bottomAt(index);
        const to = bottomAt(index + 1);
        const middle = (from + to) / 2;
        const flap = Array.from({ length: 7 }, (_, step): Point => {
            const angle = (step / 6) * Math.PI;
            return [middle + (Math.cos(angle) * (to - from)) / 2, bottom + Math.sin(angle) * 3.4];
        });
        shape(brush, [[to, bottom], ...flap, [from, bottom]], isColored ? AWNING.stripeShade : AWNING.creamShade, AWNING.outline);
        shape(brush, [[topAt(index), top], [topAt(index + 1), top], [to, bottom], [from, bottom]], isColored ? AWNING.stripe : AWNING.cream);
    }
    line(brush, [[left + 5, top], [right - 5, top]], 1.8, AWNING.outline);
    line(brush, [[left + 5, top], [left, bottom]], 0.7, AWNING.outline);
    line(brush, [[right - 5, top], [right, bottom]], 0.7, AWNING.outline);
}

function paintSign(brush: Brush): void {
    const y = 90;
    shape(brush, block(CENTER - 16, y - 6, CENTER + 16, y + 6), WOOD.base, WOOD.outline);
    line(brush, [[CENTER - 15, y - 5], [CENTER + 15, y - 5]], 0.8, WOOD.light);
    PINWHEELS.forEach(({ light, dark }, index) => {
        const x = CENTER + (index - 1) * 9.6;
        for (let blade = 0; blade < 4; blade++) {
            const angle = (blade * Math.PI) / 2 + 0.3;
            const at = (turn: number, reach: number): Point => [x + Math.cos(angle + turn) * reach, y + Math.sin(angle + turn) * reach];
            shape(brush, [[x, y], at(0, 4.2), at(0.8, 3)], light, dark, 0.4);
        }
        dab(brush, x, y, 0.9, 0.9, BRASS);
    });
}

function paintCrate(brush: Brush, x: number, seed: number): void {
    const top = GROUND - 8;
    for (let item = 0; item < 5; item++) {
        const color = GOODS[(seed + (item % 2)) % GOODS.length];
        dab(brush, x - 4.6 + item * 2.3, top - 0.6 - (item % 2), 2, 2, WOOD.outline);
        dab(brush, x - 4.6 + item * 2.3, top - 0.6 - (item % 2), 1.6, 1.6, color);
        dab(brush, x - 5.1 + item * 2.3, top - 1.2 - (item % 2), 0.5, 0.4, WALL.light);
    }
    shape(brush, block(x - 6.6, top, x + 6.6, GROUND), WOOD.base, WOOD.outline);
    line(brush, [[x - 6, top + 1], [x + 6, top + 1]], 0.8, WOOD.light);
    line(brush, [[x - 6.4, top + 4], [x + 6.4, top + 4]], 0.6, WOOD.outline);
}
