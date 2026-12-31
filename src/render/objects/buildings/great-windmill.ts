import { Graphics } from "pixi.js";
import type { Texture } from "pixi.js";
import { TILE_SIZE } from "../../../core/grid";
import type { Season, TileRect } from "../../../core/types";
import type { Brush, Point } from "../../art/brush";
import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { glaze } from "../../art/glaze";
import { hash } from "../../art/random";
import { createRamp } from "../../art/ramp";
import { OUTLINE } from "../../tokens/detail";
import { OBJECT_SHADE } from "../../tokens/light";
import { BRASS, CLOTH, GLASS, IRON, LAMP, SANDSTONE, WALL, WIND_ROOF_COLORS, WOOD } from "../../tokens/materials";
import { GREAT_SAILS, VANE } from "../../tokens/motion";
import { HEIGHT } from "../../tokens/scale";
import { SPIRIT_COLORS, SPIRITS } from "../../tokens/spirits";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { FACE_LIGHT, facePatch, FACES, octagonCorners, onFace, paintFaceStones } from "../shared/octagon";
import type { Storey } from "../shared/octagon";
import { paintSpirit } from "../shared/spirit";
import type { Stage } from "../shared/stage";

const SIZE = { width: 140, height: HEIGHT.greatWindmill };
const CENTER = SIZE.width / 2;
const GROUND = SIZE.height - 1;
const PLINTH: Storey = { center: CENTER, top: GROUND - 11, bottom: GROUND, topHalf: 55, bottomHalf: 57 };
const LOWER: Storey = { center: CENTER, top: GROUND - 92, bottom: GROUND - 11, topHalf: 45, bottomHalf: 51 };
const UPPER: Storey = { center: CENTER, top: 64, bottom: GROUND - 99, topHalf: 30, bottomHalf: 41 };
const CAP: Storey = { center: CENTER, top: 11, bottom: 70, topHalf: 2, bottomHalf: 42, flare: 1.18 };
const GALLERY = { y: GROUND - 93, half: 64, thickness: 5, railing: 14 };
const DOOR = { half: 11, height: 40 };
const AXLE_Y = 73;
const SAIL = { reach: 84, start: 20, width: 18, panels: 6 };
const SAILS_SIZE = SAIL.reach * 2 + 6;
const VANE_SIZE = { width: 36, height: 18 };
const EMBLEM_SPOTS: { face: number; across: number; width: number }[] = [
    { face: 0, across: 0.52, width: 0.68 },
    { face: 1, across: 0.26, width: 1 },
    { face: 1, across: 0.74, width: 1 },
    { face: 2, across: 0.48, width: 0.68 },
];
const EMBLEM_RADIUS = 8;

export function addGreatWindmill(stage: Stage, plot: TileRect): Record<string, never> {
    const x = (plot.column + plot.columns / 2) * TILE_SIZE;
    const baseY = (plot.row + plot.rows) * TILE_SIZE;
    const axleHeight = SIZE.height - AXLE_Y;
    const towerTexture = stage.withSnow(towerTextureFor(stage.season), 2);
    const sailsTexture = paintSails();
    stage.castSilhouette(towerTexture, x, baseY - 9);
    const sailsShadow = stage.castSilhouette(sailsTexture, x, baseY - 9, axleHeight);
    stage.castRoundShadow(x + 6, baseY - 10, 58, 15);
    const tower = stage.place(towerTexture, x, baseY, 1);

    const towerShape = new Graphics()
        .poly([UPPER, LOWER].flatMap(({ top, topHalf }) => [-topHalf, top - SIZE.height]).concat(-LOWER.bottomHalf, -20, LOWER.bottomHalf, -20, LOWER.topHalf, LOWER.top - SIZE.height, UPPER.topHalf, UPPER.top - SIZE.height))
        .fill();
    towerShape.position.set(x, baseY);
    stage.objects.addChild(towerShape);
    const sailsShade = stage.place(sailsTexture, x + 9, baseY);
    sailsShade.anchor.set(0.5);
    sailsShade.y = baseY - axleHeight + 9;
    sailsShade.zIndex = baseY + 0.1;
    sailsShade.tint = OBJECT_SHADE.color;
    sailsShade.alpha = OBJECT_SHADE.alpha;
    sailsShade.mask = towerShape;

    const vane = stage.place(vaneTexture(), x, baseY - SIZE.height + 9);
    vane.zIndex = baseY + 0.1;
    const sails = stage.place(sailsTexture, x, baseY);
    sails.anchor.set(0.5);
    sails.y = baseY - axleHeight;
    sails.zIndex = baseY + 0.2;
    stage.animate(({ wind, seconds }) => {
        const windTurn = wind.travel * GREAT_SAILS.speed + Math.sin(wind.travel * GREAT_SAILS.driftSpeed) * GREAT_SAILS.drift;
        for (const turning of [sails, sailsShade, sailsShadow]) turning.rotation = windTurn;
        vane.scale.x = (wind.x || VANE.seenEndOn) * (1 - VANE.turn * (0.5 + 0.5 * Math.sin(seconds * VANE.speed)));
    });
    fadeWhenHidingPlayer(stage, { sprites: [tower, sails, vane], x, baseY, ...SIZE });
    return {};
}

function towerTextureFor(season: Season): Texture {
    return brushTexture(SIZE.width, SIZE.height, (brush) => {
        const stones = createRamp([SANDSTONE.outline, SANDSTONE.deep, SANDSTONE.dark, SANDSTONE.base, SANDSTONE.light], 40);
        paintFaceStones(brush, PLINTH, stones, SANDSTONE.outline, 1);
        shape(brush, [...octagonCorners(CENTER, PLINTH.top, PLINTH.topHalf), ...octagonCorners(CENTER, PLINTH.top - 4, PLINTH.topHalf).reverse()], SANDSTONE.light, SANDSTONE.outline);
        paintFaceStones(brush, LOWER, stones, SANDSTONE.outline, 9);
        paintCorners(brush, LOWER, SANDSTONE.light, SANDSTONE.outline, 1.6);
        for (const face of [0, 2]) paintWindow(brush, LOWER, face, 0.5, 0.52, { width: 0.42, height: 0.24 });
        paintDoor(brush);
        paintFrieze(brush);
        paintGalleryFloor(brush);
        paintUpperStorey(brush);
        paintRailing(brush);
        paintCap(brush, season);
        paintFlourSacks(brush);
        glaze(brush);
    });
}

function paintCorners(brush: Brush, storey: Storey, light: string, dark: string, width: number): void {
    for (const [face, across] of [[0, 0], [1, 0], [1, 1], [2, 1]]) {
        const ends = [onFace(storey, face, across, 0), onFace(storey, face, across, 1)];
        line(brush, ends, width + OUTLINE.object, dark);
        line(brush, ends, width, light);
    }
}

function paintWindow(brush: Brush, storey: Storey, face: number, across: number, down: number, { width, height }: { width: number; height: number }): void {
    const arch = (grow: number): Point[] => {
        const half = (width / 2) * (1 + grow);
        const sill = down + height * (0.5 + grow * 0.2);
        const shoulder = down - height * 0.2;
        const curve = Array.from({ length: 9 }, (_, step) => {
            const angle = Math.PI - (step / 8) * Math.PI;
            return onFace(storey, face, across + Math.cos(angle) * half, shoulder - Math.sin(angle) * height * (0.3 + grow * 0.2));
        });
        return [onFace(storey, face, across - half, sill), ...curve, onFace(storey, face, across + half, sill)];
    };
    shape(brush, arch(0.34), SANDSTONE.light, SANDSTONE.outline);
    shape(brush, arch(0), face === 2 ? GLASS.dark : GLASS.base, WOOD.outline);
    shape(brush, facePatch(storey, face, across - width * 0.36, across - width * 0.1, down - height * 0.2, down + height * 0.1), GLASS.light);
    line(brush, [onFace(storey, face, across, down - height * 0.48), onFace(storey, face, across, down + height * 0.5)], 1, WOOD.light);
    line(brush, [onFace(storey, face, across - width / 2, down), onFace(storey, face, across + width / 2, down)], 1, WOOD.light);
    shape(brush, facePatch(storey, face, across - width * 0.72, across + width * 0.72, down + height * 0.55, down + height * 0.7), SANDSTONE.light, SANDSTONE.outline);
}

function paintDoor(brush: Brush): void {
    const { half, height } = DOOR;
    const foot = LOWER.bottom + 1;
    const archAt = (reach: number, top: number): Point[] => {
        const curve = Array.from({ length: 13 }, (_, step): Point => {
            const angle = Math.PI - (step / 12) * Math.PI;
            return [CENTER + Math.cos(angle) * reach, top + reach - Math.sin(angle) * reach];
        });
        return [[CENTER - reach, foot], ...curve, [CENTER + reach, foot]];
    };
    shape(brush, archAt(half + 4.5, foot - height - 4.5), SANDSTONE.light, SANDSTONE.outline);
    for (let stone = 1; stone < 8; stone++) {
        const angle = (stone / 8) * Math.PI;
        const reachAt = (reach: number): Point => [CENTER - Math.cos(angle) * reach, foot - height + half - Math.sin(angle) * reach];
        line(brush, [reachAt(half), reachAt(half + 4.4)], OUTLINE.detail, SANDSTONE.outline);
    }
    shape(brush, archAt(half, foot - height), sideLight(brush, CENTER - half, CENTER + half, [WOOD.light, WOOD.base, WOOD.dark]), WOOD.outline);
    for (const x of [-7.4, -3.7, 3.7, 7.4]) line(brush, [[CENTER + x, foot - height + 4 + Math.abs(x) * 0.4], [CENTER + x, foot]], OUTLINE.detail, WOOD.outline);
    line(brush, [[CENTER, foot - height + 0.6], [CENTER, foot]], 1, WOOD.outline);
    for (const y of [foot - height + 13, foot - 7]) {
        line(brush, [[CENTER - half + 1, y], [CENTER - 3.4, y]], 1.3, IRON);
        line(brush, [[CENTER + 3.4, y], [CENTER + half - 1, y]], 1.3, IRON);
    }
    for (const x of [-2.2, 2.2]) dab(brush, CENTER + x, foot - 17, 0.9, 1.2, BRASS);
    for (const [step, reach] of [[0, half + 7], [1, half + 10]]) {
        const y = foot + step * 4.6;
        shape(brush, [[CENTER - reach, y], [CENTER + reach, y], [CENTER + reach, y + 4.6], [CENTER - reach, y + 4.6]], SANDSTONE.dark, SANDSTONE.outline);
        line(brush, [[CENTER - reach + 0.6, y + 0.9], [CENTER + reach - 0.6, y + 0.9]], 1.5, SANDSTONE.light);
    }
    for (const x of [CENTER - half - 7.6, CENTER + half + 7.6]) {
        shape(brush, [[x - 1.8, foot - 30], [x + 1.8, foot - 30], [x + 1.4, foot - 24], [x - 1.4, foot - 24]], LAMP.glow, WOOD.outline);
        dab(brush, x, foot - 26.6, 0.8, 1.3, LAMP.core);
        line(brush, [[x - 2.4, foot - 30.4], [x + 2.4, foot - 30.4]], 1.2, WOOD.outline);
    }
}

function paintFrieze(brush: Brush): void {
    for (const face of FACES) shape(brush, facePatch(LOWER, face, 0, 1, 0.1, 0.36), [SANDSTONE.light, SANDSTONE.base, SANDSTONE.dark][face], SANDSTONE.outline);
    EMBLEM_SPOTS.forEach(({ face, across, width }, index) => {
        const [x, y] = onFace(LOWER, face, across, 0.23);
        const { light, base, dark } = SPIRIT_COLORS[SPIRITS[index]];
        const radiusX = EMBLEM_RADIUS * width;
        dab(brush, x, y, radiusX + 1.3, EMBLEM_RADIUS + 1.3, SANDSTONE.outline);
        dab(brush, x, y, radiusX + 0.7, EMBLEM_RADIUS + 0.7, SANDSTONE.light);
        dab(brush, x, y, radiusX, EMBLEM_RADIUS, face === 2 ? dark : base);
        const size = { width: radiusX * 1.55, height: EMBLEM_RADIUS * 1.55 };
        paintSpirit(brush, SPIRITS[index], x - size.width / 2, y - size.height / 2, size, { fill: face === 2 ? light : CLOTH.light, outline: dark, outlineWidth: 1.6 });
    });
    shadeFaces(brush, LOWER, 0, 0.1);
}

function shadeFaces(brush: Brush, storey: Storey, top: number, bottom: number): void {
    brush.globalAlpha = OBJECT_SHADE.alpha * 1.8;
    for (const face of FACES) shape(brush, facePatch(storey, face, 0, 1, top, bottom), OBJECT_SHADE.color);
    brush.globalAlpha = 1;
}

function paintGalleryFloor(brush: Brush): void {
    const { y, half, thickness } = GALLERY;
    const front = octagonCorners(CENTER, y, half);
    const lowerFront = octagonCorners(CENTER, y + thickness, half);
    for (const [index, corner] of octagonCorners(CENTER, y + thickness, half - 4).entries()) {
        const wall = octagonCorners(CENTER, y + 19, LOWER.topHalf)[index];
        line(brush, [corner, wall], 3.6, WOOD.outline);
        line(brush, [corner, wall], 2.2, index < 2 ? WOOD.light : WOOD.dark);
    }
    const back = front.map(([x, cornerY]): Point => [x, 2 * (y - half * 0.2) - cornerY]).reverse();
    shape(brush, [...front, ...back], WOOD.light, WOOD.outline);
    for (let x = -half + 6; x < half; x += 6) line(brush, [[CENTER + x, y - half * 0.38], [CENTER + x, y - 1]], OUTLINE.detail, WOOD.dark);
    for (const face of FACES) {
        const color = [WOOD.light, WOOD.base, WOOD.dark][face];
        shape(brush, [front[face], front[face + 1], lowerFront[face + 1], lowerFront[face]], color, WOOD.outline);
    }
}

function paintUpperStorey(brush: Brush): void {
    const plaster = createRamp([WALL.deep, WALL.dark, WALL.base, WALL.light], 40);
    for (const face of FACES) {
        shape(brush, facePatch(UPPER, face, 0, 1, 0, 1), plaster(FACE_LIGHT[face]), WALL.outline);
        for (let spot = 0; spot < 9; spot++) {
            const across = 0.08 + hash(spot, face + 20) * 0.7;
            const down = 0.12 + hash(face + 40, spot) * 0.8;
            shape(brush, facePatch(UPPER, face, across, across + 0.17, down, down + 0.035), plaster(FACE_LIGHT[face] - 0.14));
        }
    }
    for (const down of [0.56, 0.97]) {
        const beam = FACES.flatMap((face) => [onFace(UPPER, face, 0, down), onFace(UPPER, face, 1, down)]);
        line(brush, beam, 4, WOOD.outline);
        line(brush, beam, 2.8, WOOD.base);
        line(brush, beam.map(([x, y]) => [x, y - 0.9]), 0.7, WOOD.light);
    }
    for (const face of [0, 2]) {
        for (const [from, to] of [[0, 1], [1, 0]]) {
            const brace = [onFace(UPPER, face, from, 0.58), onFace(UPPER, face, to, 0.95)];
            line(brush, brace, 3, WOOD.outline);
            line(brush, brace, 1.9, face === 0 ? WOOD.light : WOOD.dark);
        }
        paintWindow(brush, UPPER, face, 0.5, 0.33, { width: 0.42, height: 0.2 });
    }
    paintWindow(brush, UPPER, 1, 0.5, 0.76, { width: 0.4, height: 0.26 });
    paintCorners(brush, UPPER, WOOD.light, WOOD.outline, 2.4);
    shadeFaces(brush, UPPER, 0, 0.16);
}

function paintRailing(brush: Brush): void {
    const { y, half, railing } = GALLERY;
    for (const lift of [railing * 0.5, railing]) {
        const rail = octagonCorners(CENTER, y - lift, half - 1);
        line(brush, rail, 2.8, WOOD.outline);
        line(brush, rail, 1.6, WOOD.light);
    }
    const corners = octagonCorners(CENTER, y, half - 1);
    for (const face of FACES) {
        const posts = face === 1 ? 5 : 3;
        for (let post = 0; post <= posts; post++) {
            const [fromX, fromY] = corners[face];
            const [toX, toY] = corners[face + 1];
            const x = fromX + (toX - fromX) * (post / posts);
            const foot = fromY + (toY - fromY) * (post / posts);
            line(brush, [[x, foot], [x, foot - railing - 1.4]], 3, WOOD.outline);
            line(brush, [[x - 0.2, foot - 0.4], [x - 0.2, foot - railing - 1.2]], 1.7, face === 2 ? WOOD.dark : WOOD.light);
        }
    }
}

function paintCap(brush: Brush, season: Season): void {
    const roof = WIND_ROOF_COLORS[season];
    const tones = createRamp([roof.outline, roof.dark, roof.base, roof.light, roof.shine], 40);
    const rows = 12;
    for (const face of FACES) shape(brush, Array.from({ length: 11 }, (_, step) => onFace(CAP, face, 0, step / 10)).concat(Array.from({ length: 11 }, (_, step) => onFace(CAP, face, 1, 1 - step / 10))), roof.dark, roof.outline);
    for (let row = rows - 1; row >= 0; row--) {
        for (const face of FACES) {
            const [leftX] = onFace(CAP, face, 0, (row + 0.5) / rows);
            const [rightX] = onFace(CAP, face, 1, (row + 0.5) / rows);
            const count = Math.max(1, Math.round((rightX - leftX) / (face === 1 ? 6 : 4.6)));
            for (let tile = 0; tile < count; tile++) {
                const left = tile / count;
                const right = (tile + 1) / count;
                const tone = tones(FACE_LIGHT[face] - 0.06 + (hash(tile + face * 13, row) - 0.5) * 0.2 - (row / rows) * 0.08);
                const tip = [0.14, 0.38, 0.62, 0.86].map((along, index) => onFace(CAP, face, right - (right - left) * along, Math.min(1, (row + (index === 0 || index === 3 ? 0.94 : 1.1)) / rows)));
                shape(brush, [onFace(CAP, face, left, row / rows), onFace(CAP, face, right, row / rows), onFace(CAP, face, right, Math.min(1, (row + 0.7) / rows)), ...tip, onFace(CAP, face, left, Math.min(1, (row + 0.7) / rows))], tone, roof.outline, OUTLINE.detail);
            }
        }
    }
    for (const [face, across] of [[1, 0], [1, 1]]) {
        const ridge = Array.from({ length: 11 }, (_, step) => onFace(CAP, face, across, step / 10));
        line(brush, ridge, 2.6, roof.outline);
        line(brush, ridge, 1.5, across === 0 ? roof.shine : roof.light);
    }
    const eave = octagonCorners(CENTER, CAP.bottom + 0.6, CAP.bottomHalf + 0.6);
    line(brush, eave, 4.4, WOOD.outline);
    line(brush, eave, 3, WOOD.base);
    line(brush, eave.map(([x, y]) => [x, y - 0.8]), 0.8, WOOD.light);
    dab(brush, CENTER, CAP.top - 1, 3.4, 3.4, WOOD.outline);
    dab(brush, CENTER, CAP.top - 1, 2.6, 2.6, BRASS);
}

function paintFlourSacks(brush: Brush): void {
    for (const [x, y, size] of [[CENTER + 33, GROUND - 6, 6], [CENTER + 42, GROUND - 7.4, 5.4], [CENTER + 37.4, GROUND - 12, 5.4]]) {
        dab(brush, x, y - size * 0.7, size + 0.6, size * 0.95 + 0.6, WALL.outline);
        dab(brush, x, y - size * 0.7, size, size * 0.95, WALL.dark);
        dab(brush, x - size * 0.2, y - size * 0.85, size * 0.72, size * 0.68, WALL.light);
        line(brush, [[x - 1.6, y - size * 1.75], [x + 1.6, y - size * 1.75]], 1.8, WALL.outline);
        shape(brush, [[x - 2, y - size * 2.1], [x + 2, y - size * 2.1], [x + 1, y - size * 1.7], [x - 1, y - size * 1.7]], WALL.base, WALL.outline, OUTLINE.detail);
    }
}

function paintSails(): Texture {
    return brushTexture(SAILS_SIZE, SAILS_SIZE, (brush) => {
        brush.translate(SAILS_SIZE / 2, SAILS_SIZE / 2);
        for (const spirit of SPIRITS) {
            paintSail(brush, SPIRIT_COLORS[spirit]);
            brush.rotate(Math.PI / 2);
        }
        dab(brush, 0, 0, 8, 8, WOOD.outline);
        dab(brush, 0, 0, 7, 7, WOOD.base);
        dab(brush, -0.6, -0.6, 5, 5, WOOD.light);
        dab(brush, 0, 0, 3.2, 3.2, WOOD.outline);
        dab(brush, -0.2, -0.2, 2.5, 2.5, BRASS);
    });
}

function paintSail(brush: Brush, tip: { light: string; base: string; dark: string }): void {
    const { reach, start, width, panels } = SAIL;
    const panel = (reach - start) / panels;
    const cloth = brush.createLinearGradient(0, 2, 0, width);
    cloth.addColorStop(0, CLOTH.dark);
    cloth.addColorStop(0.3, CLOTH.fold);
    cloth.addColorStop(1, CLOTH.light);
    const dyed = brush.createLinearGradient(0, 2, 0, width);
    dyed.addColorStop(0, tip.dark);
    dyed.addColorStop(0.35, tip.base);
    dyed.addColorStop(1, tip.light);
    for (let index = 0; index < panels; index++) {
        const from = start + index * panel;
        shape(brush, [[from, 2], [from + panel, 2], [from + panel, width], [from, width]], index === panels - 1 ? dyed : cloth);
    }
    const frame: [Point, Point][] = [
        [[start, width], [reach, width]],
        [[start, width * 0.52], [reach, width * 0.52]],
        ...Array.from({ length: panels + 1 }, (_, index): [Point, Point] => [[start + index * panel, 1], [start + index * panel, width]]),
    ];
    for (const bar of frame) line(brush, bar, 2, WOOD.outline);
    for (const bar of frame) line(brush, bar, 1.1, WOOD.light);
    line(brush, [[0, 0], [reach, 0]], 4.4, WOOD.outline);
    line(brush, [[0, 0], [reach - 0.4, 0]], 3.1, WOOD.base);
    line(brush, [[0, -0.8], [reach - 1, -0.8]], 0.8, WOOD.light);
}

function vaneTexture(): Texture {
    const { width, height } = VANE_SIZE;
    const middle = width / 2;
    return brushTexture(width, height, (brush) => {
        line(brush, [[middle, height], [middle, 7]], 1.6, IRON);
        line(brush, [[4, 11], [width - 5, 11]], 1.6, IRON);
        shape(brush, [[0.8, 11], [6, 7.8], [6, 14.2]], BRASS, IRON);
        shape(brush, [[width - 7, 11], [width - 1, 6.8], [width - 3.4, 11], [width - 1, 15.2]], BRASS, IRON);
        shape(brush, [[middle - 8, 6], [middle - 4, 4], [middle + 1, 4.4], [middle + 6, 0.8], [middle + 4.6, 5.6], [middle + 10, 8.6], [middle + 3, 8.2], [middle - 3, 8]], BRASS, IRON);
    });
}
