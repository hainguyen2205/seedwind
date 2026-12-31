import type { Texture } from "pixi.js";
import { SEASONS } from "../../../data/seasons";
import type { Season } from "../../../core/types";
import { brushTexture, curve, curvedShape, dab, line, ring } from "../../art/brush";
import type { Brush, CurveStep, Point } from "../../art/brush";
import { hash } from "../../art/random";
import { DEEP_SHADOW, WET_ROCK } from "../../tokens/coast";
import { GROUND_COLORS } from "../../tokens/ground";
import { FISHING, MOSS, SANDSTONE, WALL, WOOD } from "../../tokens/materials";
import { STONE_WINGS } from "../../tokens/scale";
import type { PropBuilder } from "../shared/prop";
import { addSunFish } from "./sun-fish";

const ROOT: Point = [104, 212];
const FRONT_EDGE: CurveStep[] = [[124, 214], [116, 96, 22, 4]];
const RIBS: { tip: Point; bend: Point; bulge: Point }[] = [
    { tip: [22, 4], bend: [98, 96], bulge: [2, 24] },
    { tip: [12, 52], bend: [80, 102], bulge: [-4, 78] },
    { tip: [10, 100], bend: [70, 130], bulge: [4, 128] },
    { tip: [23, 146], bend: [72, 162], bulge: [18, 170] },
    { tip: [42, 182], bend: [78, 188], bulge: [42, 202] },
    { tip: [60, 214], bend: [84, 206], bulge: [60, 214] },
];
const OUTLINE_STEPS: CurveStep[] = [...FRONT_EDGE, ...RIBS.slice(1).map(({ tip }, index): CurveStep => [...RIBS[index].bulge, ...tip])];
const WIND_HOLES = [
    { x: 48, y: 52, radiusX: 3.2, radiusY: 11, tilt: -0.62 },
    { x: 42, y: 92, radiusX: 3, radiusY: 10, tilt: -1 },
    { x: 52, y: 130, radiusX: 2.6, radiusY: 8, tilt: -1.1 },
];
const TORN_ROPES = [{ x: 62, length: 34, sway: -5 }, { x: 90, length: 24, sway: 4 }, { x: 104, length: 40, sway: -3 }];

export const stoneWings: PropBuilder = (stage) => {
    const wing = stage.withSnow(wingTexture(stage.season), 1);
    const pool = poolTexture(stage.season);
    return ({ x, y }) => {
        for (const side of [-1, 1]) {
            const wingX = x + (side * STONE_WINGS.gap) / 2;
            stage.place(pool, wingX - side * 26, y + 12).zIndex = 0;
            stage.place(wing, wingX, y, 6).scale.x = -side;
        }
        if (!SEASONS[stage.season].isSnowy) addSunFish(stage, { x, y });
    };
};

const poolTexture = (season: Season) =>
    brushTexture(150, 34, (brush) => {
        brush.globalAlpha = 0.3;
        dab(brush, 75, 14, 72, 13, DEEP_SHADOW);
        brush.globalAlpha = 0.9;
        for (const [radiusX, radiusY] of [[42, 7], [56, 11]]) ring(brush, 75, 19, radiusX, radiusY, 1.3, GROUND_COLORS[season].water.foam);
    });

function wingTexture(season: Season): Texture {
    const { width, height } = STONE_WINGS;
    return brushTexture(width, height, (brush) => {
        brush.translate(6, 2);
        brush.save();
        brush.translate(8, 2);
        curvedShape(brush, OUTLINE_STEPS, SANDSTONE.outline);
        brush.restore();
        const stone = brush.createLinearGradient(10, 40, 130, 120);
        stone.addColorStop(0, WALL.light);
        stone.addColorStop(0.5, SANDSTONE.base);
        stone.addColorStop(1, SANDSTONE.dark);
        curvedShape(brush, OUTLINE_STEPS, stone);
        brush.save();
        brush.clip();
        paintMembrane(brush);
        paintFrontEdge(brush);
        paintWetFoot(brush);
        brush.restore();
        curvedShape(brush, OUTLINE_STEPS, "transparent", SANDSTONE.outline, 1.5);
        cutWindHoles(brush);
        paintRopes(brush);
        for (let index = 0; index < 11; index++) dab(brush, 62 + index * 6.4, 214 + Math.sin(index * 2) * 1.2, 5.4, 2.6, GROUND_COLORS[season].water.foam);
    });
}

function paintMembrane(brush: Brush): void {
    for (let index = 1; index < RIBS.length; index++) {
        const [above, below] = [RIBS[index - 1], RIBS[index]];
        const fold = brush.createLinearGradient(...above.tip, ...below.tip);
        fold.addColorStop(0, `${SANDSTONE.deep}8C`);
        fold.addColorStop(0.45, `${WALL.light}59`);
        fold.addColorStop(1, `${SANDSTONE.dark}40`);
        curvedShape(brush, [ROOT, [...below.bend, ...below.tip], [...above.bulge, ...above.tip], [...above.bend, ...ROOT]], fold);
        const creaseBend: Point = [(above.bend[0] + below.bend[0]) / 2, (above.bend[1] + below.bend[1]) / 2];
        const creaseTip: Point = [(above.tip[0] + below.tip[0]) / 2 - 6, (above.tip[1] + below.tip[1]) / 2];
        curve(brush, [[ROOT[0] - 8, ROOT[1] - 6], [...creaseBend, ...creaseTip]], 1, `${SANDSTONE.outline}66`);
    }
    for (const { tip, bend } of RIBS.slice(1, -1)) {
        curve(brush, [ROOT, [...bend, ...tip]], 4, SANDSTONE.deep);
        curve(brush, [[ROOT[0] - 1.3, ROOT[1]], [bend[0] - 1.3, bend[1] - 1.3, tip[0] - 1.3, tip[1] - 1.3]], 1.9, WALL.light);
    }
}

function paintFrontEdge(brush: Brush): void {
    curve(brush, FRONT_EDGE, 16, SANDSTONE.dark);
    curve(brush, FRONT_EDGE, 10, SANDSTONE.base);
    curve(brush, [[118, 212], [109, 97, 22, 8]], 2.6, WALL.light);
    for (let index = 0; index < 34; index++) {
        const along = 0.12 + hash(index, 11) * 0.75;
        const x = (1 - along) ** 2 * 124 + 2 * along * (1 - along) * 116 + along ** 2 * 22;
        const y = (1 - along) ** 2 * 214 + 2 * along * (1 - along) * 96 + along ** 2 * 4;
        const shade = [MOSS.dark, MOSS.base, MOSS.light][index % 3];
        dab(brush, x - 5 + hash(index, 12) * 8, y + 3 + hash(index, 13) * 4, 3 + hash(index, 14) * 4, 2 + hash(index, 15) * 2, shade);
    }
}

function paintWetFoot(brush: Brush): void {
    const damp = brush.createLinearGradient(0, 176, 0, 216);
    damp.addColorStop(0, `${WET_ROCK}00`);
    damp.addColorStop(1, `${WET_ROCK}BF`);
    brush.fillStyle = damp;
    brush.fillRect(-6, 170, 146, 50);
}

function cutWindHoles(brush: Brush): void {
    brush.globalCompositeOperation = "destination-out";
    for (const { x, y, radiusX, radiusY, tilt } of WIND_HOLES) dab(brush, x, y, radiusX, radiusY, SANDSTONE.outline, tilt);
    brush.globalCompositeOperation = "source-over";
    brush.strokeStyle = SANDSTONE.outline;
    brush.lineWidth = 1.4;
    for (const { x, y, radiusX, radiusY, tilt } of WIND_HOLES) {
        brush.beginPath();
        brush.ellipse(x, y, radiusX, radiusY, tilt, 0, Math.PI * 2);
        brush.stroke();
    }
}

function paintRopes(brush: Brush): void {
    for (const y of [158, 163.5, 169]) {
        const turn: CurveStep[] = [[28 + (y - 158) * 0.7, y + 3], [84, y + 13, 121, y - 3]];
        curve(brush, turn, 4.6, WOOD.outline);
        curve(brush, turn, 3.2, FISHING.rope);
        curve(brush, turn, 1, FISHING.net);
    }
    for (const { x, length, sway } of TORN_ROPES) {
        const endX = x + sway * 0.4;
        const endY = 178 + length * 0.9;
        const strand: CurveStep[] = [[x, 178], [x + sway, 178 + length * 0.5, endX, endY]];
        curve(brush, strand, 3.4, WOOD.outline);
        curve(brush, strand, 2.2, FISHING.rope);
        for (const fray of [-2, 0, 2]) line(brush, [[endX, endY - 2], [endX + fray, endY + 4]], 0.8, FISHING.net);
    }
}
