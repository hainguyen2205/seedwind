import type { Season } from "../../../core/types";
import { createRandom } from "../../../core/rng";
import type { Brush, Point } from "../../art/brush";
import { dab, line, shape } from "../../art/brush";
import { createRamp } from "../../art/ramp";
import type { Ramp } from "../../art/ramp";
import { OUTLINE } from "../../tokens/detail";
import { HEIGHT } from "../../tokens/scale";
import { BRASS, DOOR_PAINT, IRON, PAPER, STONE, villageRoof, WOOD } from "../../tokens/materials";
import { BUSH_LEAVES } from "../../tokens/plants";
import { cottage } from "../shared/cottage";
import { block, paintChimney, paintDoor, paintFooting, paintLantern, paintPlaster, paintShade, paintSteps, paintWindow } from "../shared/facade";
import { paintLeaves } from "../shared/leaves";

const SIZE = { width: 124, height: HEIGHT.villageHouse };
const CENTER = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const THATCH = { top: 19, eave: 88, half: 56, lean: 9 };
const STRANDS = 1500;
const LAYERS = [0.42, 0.7];
const CHIMNEY = { x: 92, top: 26 };

export const storytellerHouse = cottage({
    size: SIZE,
    footprint: { left: 17, right: 107 },
    chimney: { x: CHIMNEY.x, y: CHIMNEY.top },
    paint: (brush, season) => {
        paintPlaster(brush, [[20, 78], [104, 78], [107, 112], [106, GROUND], [18, GROUND], [17, 112]]);
        paintFooting(brush, 17, 107, GROUND - 8, GROUND);
        paintShade(brush, [[20, 78], [104, 78], [106, 96], [CENTER, 88], [18, 96]]);
        for (const x of [35, 89]) paintWindow(brush, { kind: "round", x, y: 109, halfWidth: 7.4, halfHeight: 7.4 });
        paintDoor(brush, { x: CENTER, foot: GROUND - 4, halfWidth: 9.5, height: HEIGHT.door + 3, paint: DOOR_PAINT.red, isArched: true });
        paintSteps(brush, CENTER, GROUND - 4, GROUND, 12, 1, STONE);
        paintLeaves(brush, BUSH_LEAVES[season], 41, { x: 104, y: 112, radiusX: 6, radiusY: 19, clumps: 9 });
        paintChimney(brush, CHIMNEY.x, CHIMNEY.top, 66, 5);
        paintThatch(brush, season);
        paintMoon(brush);
        paintChimes(brush, 47);
        paintChimes(brush, 77);
        paintLantern(brush, 19, 100);
        paintBookBench(brush, 32);
    },
});

function onThatch(across: number, down: number): Point {
    const half = 3 + (THATCH.half - 3) * down ** 0.82;
    const brow = 9 * Math.exp(-((across / 0.34) ** 2)) * down ** 4;
    const droop = (across ** 2) * 6 * down;
    const lean = THATCH.lean * (1 - down) ** 2;
    return [CENTER + lean + across * half, THATCH.top + (THATCH.eave - THATCH.top) * down + droop - brow];
}

function paintThatch(brush: Brush, season: Season): void {
    const roof = villageRoof("storyteller", season);
    const tones = createRamp([roof.outline, roof.dark, roof.base, roof.light, roof.shine], 40);
    const edge = (across: number) => Array.from({ length: 13 }, (_, step) => onThatch(across, step / 12));
    const eave = (down: number) => Array.from({ length: 33 }, (_, step) => onThatch(step / 16 - 1, down));
    shape(brush, [...edge(-1), ...eave(1), ...edge(1).reverse()], roof.base, roof.outline, OUTLINE.building * 2);
    const random = createRandom(23);
    for (let strand = 0; strand < STRANDS; strand++) {
        const across = random() * 2 - 1;
        const down = random() * 0.94;
        const layerShade = LAYERS.some((layer) => down > layer && down < layer + 0.07) ? 0.22 : 0;
        const tone = tones(0.7 - across * 0.2 - layerShade + (random() - 0.5) * 0.26);
        line(brush, [onThatch(across, down), onThatch(across * 1.004, Math.min(1, down + 0.07 + random() * 0.05))], 0.8, tone);
    }
    for (let tuft = 0; tuft < 64; tuft++) {
        const across = (tuft / 63) * 2 - 1;
        const [x, y] = onThatch(across, 1);
        line(brush, [[x, y - 3], [x + across, y + 1 + random() * 2]], 1.3, tones(0.52 - across * 0.18 + random() * 0.14));
    }
    paintBrowWindow(brush, tones, roof.outline);
}

function paintBrowWindow(brush: Brush, tones: Ramp, outline: string): void {
    const y = 60;
    paintWindow(brush, { kind: "arched", x: CENTER, y, halfWidth: 7, halfHeight: 6.5 });
    const onBrow = (along: number, reach: number): Point => {
        const angle = Math.PI * (1 + along);
        return [CENTER + Math.cos(angle) * reach * 1.25, y + 5 + Math.sin(angle) * reach];
    };
    const arch = (reach: number) => Array.from({ length: 17 }, (_, step) => onBrow(step / 16, reach));
    line(brush, arch(10), 1.4, outline);
    const random = createRandom(9);
    for (let strand = 0; strand < 130; strand++) {
        const along = random();
        line(brush, [onBrow(along, 15.5 + random() * 2), onBrow(along, 10.4 + random())], 0.9, tones(0.86 - along * 0.3 + (random() - 0.5) * 0.24));
    }
}

function paintMoon(brush: Brush): void {
    const [x, y] = onThatch(0, 0);
    line(brush, [[x, y + 1], [x, y - 5]], 1.4, IRON);
    const middleY = y - 10;
    brush.beginPath();
    brush.arc(x, middleY, 5, Math.PI * 0.3, Math.PI * 1.7);
    brush.quadraticCurveTo(x - 2.6, middleY, x + 5 * Math.cos(Math.PI * 0.3), middleY + 5 * Math.sin(Math.PI * 0.3));
    brush.fillStyle = BRASS;
    brush.fill();
    brush.strokeStyle = WOOD.outline;
    brush.lineWidth = OUTLINE.object;
    brush.stroke();
}

function paintChimes(brush: Brush, x: number): void {
    const top = 89;
    line(brush, [[x, top - 4], [x, top]], 0.6, IRON);
    line(brush, [[x - 3.4, top], [x + 3.4, top]], 1.4, WOOD.outline);
    for (const [offset, length] of [[-2.8, 6], [0, 9], [2.8, 7]]) {
        line(brush, [[x + offset, top + 1], [x + offset, top + 2 + length]], 1.7, WOOD.outline);
        line(brush, [[x + offset, top + 1.4], [x + offset, top + 1.6 + length]], 0.9, BRASS);
    }
}

function paintBookBench(brush: Brush, x: number): void {
    const seat = GROUND - 7;
    for (const leg of [x - 9, x + 7]) shape(brush, block(leg, seat, leg + 2.4, GROUND), WOOD.dark, WOOD.outline);
    shape(brush, block(x - 12, seat - 1.6, x + 12, seat + 1.4), WOOD.light, WOOD.outline);
    const covers = [DOOR_PAINT.blue.base, DOOR_PAINT.red.base, DOOR_PAINT.honey.base];
    covers.forEach((cover, index) => shape(brush, block(x - 9 + index * 0.6, seat - 4 - index * 2.3, x - 1 - index * 0.4, seat - 1.8 - index * 2.3), cover, WOOD.outline, OUTLINE.detail));
    shape(brush, [[x + 1, seat - 3.4], [x + 5, seat - 2.6], [x + 9, seat - 3.4], [x + 9, seat - 2], [x + 5, seat - 1.4], [x + 1, seat - 2]], PAPER.light, WOOD.outline, OUTLINE.detail);
    dab(brush, x + 5, seat - 2.2, 0.3, 0.8, PAPER.dark);
}
