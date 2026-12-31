import { Graphics } from "pixi.js";
import { bottomCenterOf } from "../../../core/grid";
import type { MooredBoatDef, PixelPoint, Season } from "../../../core/types";
import { brushTexture, curve, curvedShape, dab, line, shape } from "../../art/brush";
import type { Brush, CurveStep, Point } from "../../art/brush";
import { DEEP_SHADOW } from "../../tokens/coast";
import { GROUND_COLORS } from "../../tokens/ground";
import { AGED_WOOD, AWNING, BRASS, CLOTH, DOOR_PAINT, FISHING, KITE, WALL, WOOD } from "../../tokens/materials";
import { BOAT_SWAY } from "../../tokens/motion";
import { BOAT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintSpirit } from "../shared/spirit";
import type { Stage } from "../shared/stage";
import { POST_ROPE_HEIGHT } from "./mooring-post";

const WATERLINE = 128;
const HULL: CurveStep[] = [[18, 86], [70, 106, 152, 72], [147, 108, 128, WATERLINE], [74, WATERLINE + 8, 34, WATERLINE], [24, 112, 18, 86]];
const RIM: CurveStep[] = [[16, 85], [70, 106, 154, 71]];
const STERN: Point = [22, 92];
const BOW: Point = [146, 82];
const PATCHES = [
    { x: 66, y: 42, width: 13, height: 12, color: KITE.sky, tilt: 0.12 },
    { x: 96, y: 56, width: 12, height: 10, color: AWNING.stripe, tilt: -0.1 },
    { x: 52, y: 62, width: 9, height: 8, color: KITE.rose, tilt: 0.05 },
];

export function addMooredBoat(stage: Stage, boat: MooredBoatDef): void {
    const { x, y } = bottomCenterOf(boat);
    const wake = stage.place(wakeTexture(stage.season), x, y + 8);
    wake.zIndex = 0;
    const sprite = stage.place(stage.withSnow(boatTexture(), 1), x, y);
    sprite.anchor.set(0.5, WATERLINE / BOAT.height);
    stage.objects.addChild(ropesTo(boat.posts.map(bottomCenterOf), { x, y }));
    fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY: y, width: BOAT.width * 0.75, height: WATERLINE });
    stage.animate(({ seconds }) => {
        sprite.y = y + Math.sin(seconds * BOAT_SWAY.speed) * BOAT_SWAY.lift;
        sprite.rotation = Math.sin(seconds * BOAT_SWAY.speed * 0.7) * BOAT_SWAY.roll;
        wake.scale.x = 1 + Math.sin(seconds * BOAT_SWAY.speed) * 0.02;
    });
}

function ropesTo(posts: PixelPoint[], boat: PixelPoint): Graphics {
    const ropes = new Graphics();
    for (const post of posts) {
        const [cleatX, cleatY] = post.x < boat.x ? STERN : BOW;
        const from = { x: boat.x + cleatX - BOAT.width / 2, y: boat.y + cleatY - WATERLINE };
        const to = { x: post.x, y: post.y - POST_ROPE_HEIGHT };
        const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + 5 };
        for (const [color, width] of [[WOOD.outline, 2.2], [FISHING.net, 1.2]] as const) {
            ropes.moveTo(from.x, from.y).quadraticCurveTo(middle.x, middle.y, to.x, to.y).stroke({ color, width });
        }
    }
    ropes.zIndex = Math.max(boat.y, ...posts.map(({ y }) => y)) + 1;
    return ropes;
}

const wakeTexture = (season: Season) =>
    brushTexture(170, 34, (brush) => {
        const { foam } = GROUND_COLORS[season].water;
        brush.globalAlpha = 0.34;
        dab(brush, 85, 19, 76, 13, DEEP_SHADOW);
        brush.globalAlpha = 0.85;
        for (let index = 0; index < 17; index++) {
            const along = index / 16;
            dab(brush, 26 + along * 104, 17 + Math.sin(along * Math.PI) * 6, 6, 2.2, foam);
        }
    });

const boatTexture = () =>
    brushTexture(BOAT.width, BOAT.height, (brush) => {
        curvedShape(brush, [[18, 86], [80, 70, 152, 72], [70, 108, 18, 86]], AGED_WOOD.dark, AGED_WOOD.outline, 1.4);
        for (const [x, y] of [[46, 83], [98, 79]]) {
            line(brush, [[x - 8, y + 9], [x + 16, y - 4]], 5, AGED_WOOD.outline);
            line(brush, [[x - 8, y + 9], [x + 16, y - 4]], 3.6, WOOD.base);
        }
        line(brush, [[74, 92], [77, 8]], 6.4, WOOD.outline);
        line(brush, [[74, 92], [77, 8]], 4.8, WOOD.base);
        line(brush, [[73.4, 90], [76.2, 9]], 1.2, WOOD.light);
        paintSail(brush);
        paintHull(brush);
        paintFigurehead(brush);
    });

function paintSail(brush: Brush): void {
    const cloth = brush.createLinearGradient(40, 20, 122, 76);
    cloth.addColorStop(0, CLOTH.light);
    cloth.addColorStop(0.6, CLOTH.fold);
    cloth.addColorStop(1, CLOTH.dark);
    curvedShape(brush, [[40, 28], [80, 34, 118, 18], [138, 46, 116, 72], [84, 84, 46, 74], [54, 50, 40, 28]], cloth, WALL.outline, 0.9);
    curve(brush, [[58, 31], [70, 52, 62, 77]], 0.9, CLOTH.dark);
    curve(brush, [[80, 31], [96, 54, 84, 79]], 0.9, CLOTH.dark);
    curve(brush, [[100, 26], [118, 50, 102, 76]], 0.9, CLOTH.dark);
    for (const { x, y, width, height, color, tilt } of PATCHES) {
        brush.save();
        brush.translate(x, y);
        brush.rotate(tilt);
        shape(brush, [[0, 0], [width, 0], [width, height], [0, height]], color, WALL.outline, 0.5);
        brush.setLineDash([1.4, 1.2]);
        brush.strokeStyle = CLOTH.light;
        brush.strokeRect(1.2, 1.2, width - 2.4, height - 2.4);
        brush.restore();
    }
    line(brush, [[34, 31], [124, 15]], 4.2, WOOD.outline);
    line(brush, [[34, 31], [124, 15]], 2.9, WOOD.base);
    line(brush, [[34, 30.4], [124, 14.4]], 0.8, WOOD.light);
    line(brush, [[20, 86], [77, 8], [150, 72]], 0.8, FISHING.rope);
}

function paintHull(brush: Brush): void {
    const boards = brush.createLinearGradient(0, 84, 0, WATERLINE + 6);
    boards.addColorStop(0, WOOD.light);
    boards.addColorStop(0.35, WOOD.base);
    boards.addColorStop(1, AGED_WOOD.dark);
    curvedShape(brush, HULL, boards);
    brush.save();
    brush.clip();
    for (let board = 0; board < 5; board++) curve(brush, [[16, 90 + board * 9], [72, 111 + board * 8, 156, 74 + board * 11]], 0.8, WOOD.outline);
    curve(brush, [[17, 91], [72, 111, 154, 77]], 7, DOOR_PAINT.blue.base);
    curve(brush, [[17, 95], [72, 115, 154, 81]], 1.4, CLOTH.light);
    shape(brush, [[56, 116], [70, 118], [69, 126], [55, 124]], AGED_WOOD.light, WOOD.outline, 0.7);
    brush.restore();
    curvedShape(brush, HULL, "transparent", AGED_WOOD.outline, 1.5);
    curve(brush, RIM, 5, AGED_WOOD.outline);
    curve(brush, RIM, 3, WOOD.light);
}

function paintFigurehead(brush: Brush): void {
    brush.save();
    brush.translate(172, 48);
    brush.scale(-1, 1);
    paintSpirit(brush, "fish", 0, 0, { width: 30, height: 28 }, { fill: BRASS, outline: AGED_WOOD.outline, outlineWidth: 1.6 });
    brush.restore();
}
