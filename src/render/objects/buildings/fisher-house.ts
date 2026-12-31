import type { Brush, Point } from "../../art/brush";
import { dab, line, ring, shape } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { HEIGHT } from "../../tokens/scale";
import { DARK_ROOM, DOOR_PAINT, DRIFTWOOD, FISHING, PAPER, villageRoof, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { cottage } from "../shared/cottage";
import { block, paintBoards, paintDoor, paintLantern, paintRidge, paintRoof, paintShade, paintSteps, paintTimber, paintWindow } from "../shared/facade";

const SIZE = { width: 136, height: HEIGHT.villageHouse - 3 };
const CENTER = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const WALLS = { left: 23, right: 113, top: 70 };
const DECK = { left: 11, right: 125, back: GROUND - 23, front: GROUND - 15 };
const ROOF = { ridge: 39, eave: 75 };
const LOOKOUT = { x: 92, half: 9.5, top: 24, bottom: 52, apex: 7 };
const RAIL_HEIGHT = 11;

export const fisherHouse = cottage({
    size: SIZE,
    footprint: DECK,
    paint: (brush, season) => {
        const roof = villageRoof("fisher", season);
        const { left, right, top } = WALLS;
        paintStilts(brush);
        paintBoards(brush, block(left, top, right, DECK.back + 3), DRIFTWOOD, { spacing: 6, isUpright: true });
        paintShade(brush, block(left, top, right, ROOF.eave + 5));
        for (const x of [40, 98]) paintWindow(brush, { kind: "square", x, y: 92, halfWidth: 7, halfHeight: 6 }, { frame: WOOD, shutters: DOOR_PAINT.blue });
        paintDeck(brush);
        paintDoor(brush, { x: CENTER, foot: DECK.back + 3.4, halfWidth: 8.5, height: HEIGHT.door - 3, paint: DOOR_PAINT.red });
        paintRoof(brush, [[30, ROOF.ridge], [106, ROOF.ridge], [121, ROOF.eave], [15, ROOF.eave]], roof, 0.66);
        paintRidge(brush, [30, ROOF.ridge], [106, ROOF.ridge], roof);
        paintLookout(brush, roof);
        paintKnottedRope(brush, 81.5);
        paintLantern(brush, 55, 82);
        paintSteps(brush, CENTER, DECK.front, GROUND, 11, 4, WOOD);
        for (const [from, to] of [[DECK.left + 2, CENTER - 13], [CENTER + 13, DECK.right - 2]]) paintRail(brush, from, to);
        paintNet(brush);
        for (const [x, y] of [[20, 0], [26, 2], [32, 0.6]]) paintBuoy(brush, x, DECK.front - RAIL_HEIGHT + 2 + y);
        paintRods(brush);
    },
});

function paintStilts(brush: Brush): void {
    const { left, right, front } = DECK;
    shape(brush, block(left + 5, front, right - 5, GROUND - 3), DARK_ROOM);
    for (let x = left + 4; x <= right - 3; x += 17.6) paintTimber(brush, [[x, front], [x, GROUND - 2]], 3.4);
    for (let x = left + 4; x < right - 12; x += 35.2) paintTimber(brush, [[x, front + 4], [x + 17.6, GROUND - 4]], 1.6);
}

function paintDeck(brush: Brush): void {
    const { left, right, back, front } = DECK;
    shape(brush, [[left + 3, back], [right - 3, back], [right, front], [left, front]], WOOD.light, WOOD.outline);
    for (let x = left + 7; x < right - 3; x += 6) line(brush, [[x + (CENTER - x) * 0.04, back + 0.6], [x, front]], OUTLINE.detail, WOOD.dark);
    paintShade(brush, block(WALLS.left, back, WALLS.right + 3, back + 4));
    shape(brush, block(left, front, right, front + 3.6), WOOD.base, WOOD.outline);
}

function paintRail(brush: Brush, from: number, to: number): void {
    const { front } = DECK;
    const posts = 3;
    for (let post = 0; post <= posts; post++) {
        const x = from + ((to - from) * post) / posts;
        paintTimber(brush, [[x, front - RAIL_HEIGHT - 1], [x, front]], 2);
    }
    for (const lift of [RAIL_HEIGHT * 0.45, RAIL_HEIGHT]) paintTimber(brush, [[from, front - lift], [to, front - lift]], 1.8);
}

function paintNet(brush: Brush): void {
    const top = DECK.front - RAIL_HEIGHT;
    const left = 88;
    const columns = 10;
    const at = (column: number, row: number): Point => [left + column * 3 + Math.sin(row + column) * 0.3, top - 1 + row * 3.1 + Math.sin((column / columns) * Math.PI) * row * 0.9];
    for (let column = 0; column < columns; column++) {
        for (let row = 0; row < 4; row++) {
            line(brush, [at(column, row), at(column + 1, row + 1)], 0.55, FISHING.net);
            line(brush, [at(column + 1, row), at(column, row + 1)], 0.55, FISHING.net);
        }
    }
    for (let column = 0; column <= columns; column += 2) {
        dab(brush, ...at(column, 4), 1.4, 1.2, WOOD.outline);
        dab(brush, ...at(column, 4), 0.9, 0.8, FISHING.rope);
    }
}

function paintBuoy(brush: Brush, x: number, y: number): void {
    line(brush, [[x, y - 3], [x, y]], 0.6, FISHING.rope);
    dab(brush, x, y + 3.6, 2.7, 3.9, WOOD.outline);
    dab(brush, x, y + 3.6, 2.1, 3.3, FISHING.buoy);
    line(brush, [[x - 1.7, y + 3.8], [x + 1.7, y + 3.8]], 1.6, PAPER.light);
}

function paintKnottedRope(brush: Brush, x: number): void {
    line(brush, [[x, 78], [x + 0.6, 97]], 1.6, WOOD.outline);
    line(brush, [[x, 78], [x + 0.6, 97]], 0.9, FISHING.net);
    for (const y of [83, 88, 93]) {
        dab(brush, x + 0.3, y, 2.1, 1.7, WOOD.outline);
        dab(brush, x + 0.3, y, 1.5, 1.1, FISHING.net);
    }
}

function paintRods(brush: Brush): void {
    for (const [foot, tip] of [[112, 121], [116, 128]]) {
        line(brush, [[foot, DECK.front - 1], [tip, 62]], 1.5, WOOD.outline);
        line(brush, [[foot, DECK.front - 1], [tip, 62]], 0.8, WOOD.light);
        line(brush, [[tip, 62], [tip + 2, 84]], 0.35, PAPER.light);
    }
}

function paintLookout(brush: Brush, roof: RoofShades): void {
    const { x, half, top, bottom, apex } = LOOKOUT;
    paintBoards(brush, block(x - half, top, x + half, bottom), DRIFTWOOD, { spacing: 4.75, isUpright: true });
    paintWindow(brush, { kind: "round", x, y: 37, halfWidth: 4.6, halfHeight: 4.6 });
    ring(brush, x, 37, 7.4, 7.4, 1, FISHING.rope);
    paintRoof(brush, [[x - 1, apex], [x + 0.6, apex], [x + half + 5, top + 3], [x - half - 5, top + 3]], roof, 0.74);
    line(brush, [[x, apex + 1], [x, 1]], 1.2, WOOD.outline);
    shape(brush, [[x + 0.6, 1], [x + 11, 3.4], [x + 0.6, 6]], FISHING.buoy, WOOD.outline, OUTLINE.detail);
}
