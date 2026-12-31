import { Graphics } from "pixi.js";
import type { Texture } from "pixi.js";
import { toBox } from "../../../core/grid";
import type { Season, TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { grain, hash } from "../../art/random";
import { OBJECT_SHADE } from "../../tokens/light";
import { AGED_CLOTH, AGED_WOOD, BRASS, CLOTH, GLASS, IRON, ROOF_COLORS, STONE, WALL, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { SAILS } from "../../tokens/motion";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { shingleColor } from "../shared/masonry";
import type { Stage } from "../shared/stage";
import { STOREHOUSE_WALL_LEFT, storehouseTexture } from "./mill-storehouse";

const UNIT_SIZE = 1.5;
const TOWER_SIZE = { width: 72, height: 112 };
const TOWER_CENTER = TOWER_SIZE.width / 2;
const BODY = { top: 34, bottom: 92, topHalf: 14, bottomHalf: 20 };
const STONE_BASE = { top: 88, bottom: 105, half: 23 };
const BALCONY = { y: 68, half: 27, curve: 7 };
const CAP = { top: 6, bottom: 34, half: 20, curve: 5 };

const STOREHOUSE_SETBACK = 4;

const SAIL_REACH = 40;
const SAILS_SIZE = SAIL_REACH * 2 + 4;

const SAILS_HEIGHT = TOWER_SIZE.height - 32;

export function addWindmill(stage: Stage, plot: TileRect): Record<string, never> {
    const { x, y, width, height } = toBox(plot);
    const baseY = y + height;
    addStorehouse(stage, x, baseY);
    addTower(stage, x + width - STONE_BASE.half * UNIT_SIZE, baseY);
    return {};
}

function addStorehouse(stage: Stage, wallLeft: number, baseY: number): void {
    const texture = stage.withSnow(storehouseTexture(stage.season), 2);
    const x = wallLeft - STOREHOUSE_WALL_LEFT + texture.width / 2;
    stage.castBoxShadow(wallLeft - 1, baseY - 8, texture.width - STOREHOUSE_WALL_LEFT, 10);
    const storehouse = stage.place(texture, x, baseY - STOREHOUSE_SETBACK, 1);
    fadeWhenHidingPlayer(stage, { sprites: [storehouse], x, baseY, width: texture.width, height: texture.height });
}

function addTower(stage: Stage, x: number, baseY: number): void {
    const towerTexture = stage.withSnow(paintTower(stage.season), 2);
    const sailsTexture = paintSails();
    stage.castSilhouette(towerTexture, x, baseY - 5);
    const sailsShadow = stage.castSilhouette(sailsTexture, x, baseY - 5, SAILS_HEIGHT * UNIT_SIZE);
    stage.castRoundShadow(x + 3, baseY - 6, 40, 12);
    const tower = stage.place(towerTexture, x, baseY, 1);

    const sailsShade = stage.place(sailsTexture, x + 6, baseY);
    const towerShape = new Graphics()
        .poly([-17, -78, 17, -78, 20, -20, -20, -20])
        .fill();
    towerShape.scale.set(UNIT_SIZE);
    towerShape.position.set(x, baseY);
    stage.objects.addChild(towerShape);
    sailsShade.anchor.set(0.5);
    sailsShade.y = baseY - (SAILS_HEIGHT - 6) * UNIT_SIZE;
    sailsShade.zIndex = baseY + 0.1;
    sailsShade.tint = OBJECT_SHADE.color;
    sailsShade.alpha = OBJECT_SHADE.alpha;
    sailsShade.mask = towerShape;

    const sails = stage.place(sailsTexture, x, baseY);
    sails.anchor.set(0.5);
    sails.y = baseY - SAILS_HEIGHT * UNIT_SIZE;
    sails.zIndex = baseY + 0.2;
    stage.animate(({ wind: { travel } }) => {
        const windTurn = travel * SAILS.speed + Math.sin(travel * SAILS.driftSpeed) * SAILS.drift;
        sails.rotation = windTurn;
        sailsShade.rotation = windTurn;
        sailsShadow.rotation = windTurn;
    });
    fadeWhenHidingPlayer(stage, { sprites: [tower, sails], x, baseY, width: towerTexture.width, height: towerTexture.height });
}

function paintTower(season: Season): Texture {
    return paintTexture(TOWER_SIZE.width, TOWER_SIZE.height, (painter) => {
        paintBody(painter);
        paintStoneBase(painter);
        paintDoor(painter);
        paintBalcony(painter);
        paintWindow(painter, 29, 47);
        paintCap(painter, ROOF_COLORS[season]);
        paintSacks(painter);
        painter.glaze();
    }, UNIT_SIZE);
}

function bulge(x: number, half: number): number {
    return Math.sqrt(Math.max(0, 1 - ((x - TOWER_CENTER) / half) ** 2));
}

function roundShade(x: number, y: number, half: number): number {
    const side = (x - TOWER_CENTER) / half;
    const dither = grain(x, y) * 0.12;
    const position = side + dither;
    if (position < -0.82) return 1;
    if (position < -0.15) return 0;
    if (position < 0.3) return 1;
    return position < 0.72 ? 2 : 3;
}

function paintBody(painter: PixelPainter): void {
    const plaster = [WALL.light, WALL.base, WALL.dark, WALL.deep];
    painter.shade(0, BODY.top, TOWER_SIZE.width, BODY.bottom + 4, (x, y) => {
        const half = BODY.topHalf + ((y - BODY.top) / (BODY.bottom - BODY.top)) * (BODY.bottomHalf - BODY.topHalf);
        const side = (x - TOWER_CENTER) / half;
        if (Math.abs(side) > 1) return null;
        if (Math.abs(side) > 1 - 0.8 / half) return WALL.outline;
        const curved = y - bulge(x, half) * 4;
        const course = Math.floor(curved / 5);
        const along = Math.asin(side) * 6 + (course % 2) * 0.5;
        const isBareBrick = hash(Math.floor(along), course) > 0.8;
        const isSeam = curved - course * 5 < 0.6 || along - Math.floor(along) < 0.1;
        const isUnderEave = curved < CAP.bottom + 7 || (curved > BALCONY.y + 1 && curved < BALCONY.y + 9);
        const shade = roundShade(x, y, half) + (isUnderEave ? 2 : 0) + (isBareBrick ? 1 : 0) + (isSeam && isBareBrick ? 1 : 0);
        return plaster[Math.min(3, shade)];
    });
}

function paintStoneBase(painter: PixelPainter): void {
    const stones = [STONE.light, STONE.base, STONE.dark, STONE.deep];
    const { top, bottom, half } = STONE_BASE;
    painter.shade(TOWER_CENTER - half, top, TOWER_CENTER + half, bottom + 6.5, (x, y) => {
        const drop = bulge(x, half) * 6;
        const ledge = top + 3 + bulge(x, half) * 3;
        if (y < ledge || y > bottom + drop) return null;
        const isEdge = y < ledge + 0.7 || y > bottom + drop - 0.7 || half - Math.abs(x - TOWER_CENTER) < 0.8;
        if (isEdge) return STONE.outline;
        if (y < ledge + 2.6) return STONE.light;
        const down = y - drop - top;
        const row = Math.floor(down / 5);
        const line = down - row * 5;
        const along = Math.asin((x - TOWER_CENTER) / half) * 7.5 + (((row % 2) + 2) % 2) * 0.5;
        if (line > 4.4 || along - Math.floor(along) < 0.09) return STONE.outline;
        const shade = roundShade(x, y, half) + (hash(Math.floor(along), row) > 0.65 ? 1 : 0) - (line < 0.7 ? 1 : 0) + (line > 3.7 ? 1 : 0);
        return stones[Math.min(3, Math.max(0, shade))];
    });
}

function paintWindow(painter: PixelPainter, x: number, y: number): void {
    painter.disc(x + 7, y + 4, 6, 6, STONE.outline);
    painter.rect(x + 1, y + 4, 12, 11, STONE.outline);
    painter.disc(x + 7, y + 4, 5, 5, STONE.light);
    painter.rect(x + 2, y + 4, 10, 10, STONE.light);
    painter.disc(x + 7, y + 5, 3, 4, GLASS.dark);
    painter.rect(x + 4, y + 5, 6, 8, GLASS.base);
    painter.rect(x + 5, y + 6, 1, 3, GLASS.shine);
    painter.rect(x + 7, y + 2, 1, 11, WOOD.base);
    painter.rect(x + 4, y + 8, 6, 1, WOOD.base);
    painter.rect(x, y + 14, 14, 3, STONE.outline);
    painter.rect(x + 1, y + 14, 12, 1, STONE.light);
}

function paintBalcony(painter: PixelPainter): void {
    const { y, half, curve } = BALCONY;
    painter.shade(TOWER_CENTER - half, y - 1, TOWER_CENTER + half, y + curve + 5, (x, pixelY) => {
        const front = y + bulge(x, half) * curve;
        const isTowerInFront = Math.abs(x - TOWER_CENTER) < 17;
        const back = isTowerInFront ? y + bulge(x, 19) * 4 : y;
        if (pixelY < back - 0.8 || pixelY > front + 4) return null;
        const isEnd = half - Math.abs(x - TOWER_CENTER) < 0.8;
        if (isEnd || pixelY < back || pixelY > front + 3.2) return WOOD.outline;
        if (pixelY < front) return x % 4 < 0.6 ? WOOD.dark : WOOD.light;
        if (pixelY < front + 0.8) return WOOD.light;
        return x > TOWER_CENTER + 9 ? WOOD.dark : WOOD.base;
    });
    painter.shade(TOWER_CENTER - half, y - 11, TOWER_CENTER + half, y + curve - 7, (x, pixelY) => {
        const underRail = pixelY - (y + bulge(x, half) * curve - 11);
        if (underRail < 0 || underRail > 2.6) return null;
        if (underRail < 0.6 || underRail > 2) return WOOD.outline;
        return x > TOWER_CENTER + 9 ? WOOD.base : WOOD.light;
    });
    for (let post = 0; post <= 8; post++) {
        const x = TOWER_CENTER - Math.cos((post / 8) * Math.PI) * (half - 1.5) - 1.2;
        const front = y + bulge(x + 1.2, half) * curve;
        painter.box(x, front - 12, 2.4, 13, WOOD.outline, WOOD.base, 0.6);
        painter.rect(x + 0.6, front - 11.4, 0.6, 11.8, WOOD.light);
    }
}

function paintDoor(painter: PixelPainter): void {
    const x = TOWER_CENTER - 8;
    painter.disc(TOWER_CENTER, 89, 8, 8, STONE.outline);
    painter.rect(x, 89, 16, 21, STONE.outline);
    painter.disc(TOWER_CENTER, 89, 7, 7, STONE.light);
    painter.rect(x + 1, 89, 14, 20, STONE.base);
    painter.disc(TOWER_CENTER, 90, 5, 6, WOOD.outline);
    painter.rect(x + 3, 90, 10, 19, WOOD.outline);
    painter.disc(TOWER_CENTER, 91, 4, 5, WOOD.dark);
    painter.rect(x + 4, 91, 8, 18, WOOD.dark);
    for (const plank of [x + 4, x + 7, x + 10]) painter.rect(plank, 90, 1, 19, WOOD.base);
    for (const y of [94, 103]) painter.rect(x + 4, y, 6, 1, IRON);
    painter.rect(x + 10, 99, 1, 2, BRASS);
    painter.rect(x - 2, 108, 20, 4, STONE.outline);
    painter.rect(x - 1, 108, 18, 2, STONE.light);
}

function paintCap(painter: PixelPainter, roof: RoofShades): void {
    const { top, bottom, half, curve } = CAP;
    painter.shade(0, top, TOWER_SIZE.width, bottom + curve + 1, (x, y) => {
        const progress = Math.min(1, (y - top) / (bottom - top));
        const reach = half * Math.sqrt(progress) * (0.82 + progress * 0.18) + 1;
        const side = (x - TOWER_CENTER) / reach;
        if (Math.abs(side) > 1) return null;
        const curved = y - bulge(x, reach) * curve * progress;
        if (curved > bottom) return null;
        if (Math.abs(side) > 1 - 0.8 / reach || y < top + 0.7) return roof.outline;
        return shingleColor(roof, Math.asin(side) * 14 + 40, curved, 3.3 - roundShade(x, y, reach) * 0.75);
    });
    painter.shade(TOWER_CENTER - half - 1, bottom - 1, TOWER_CENTER + half + 1, bottom + curve + 4, (x, y) => {
        const underRim = y - (bottom + bulge(x, half + 1) * curve - 1);
        if (underRim < 0 || underRim > 3.6) return null;
        if (underRim < 0.7 || underRim > 2.9) return WOOD.outline;
        if (x > TOWER_CENTER + 6) return WOOD.dark;
        return underRim < 1.5 ? WOOD.light : WOOD.base;
    });
    painter.rect(TOWER_CENTER - 2, 1, 4, 8, WOOD.outline);
    painter.rect(TOWER_CENTER - 1, 2, 2, 6, BRASS);
}

function paintSacks(painter: PixelPainter): void {
    for (const [x, y] of [[53, 104], [46, 107]]) {
        painter.disc(x, y, 5, 5, WALL.outline);
        painter.disc(x, y, 4, 4, WALL.dark);
        painter.disc(x - 1, y - 1, 2, 2, WALL.light);
        painter.rect(x - 2, y - 7, 4, 3, WALL.outline);
        painter.rect(x - 1, y - 6, 2, 1, WALL.base);
    }
}

function paintSails(): Texture {
    const center = SAILS_SIZE / 2;
    const reach = SAIL_REACH + 1;
    return paintTexture(SAILS_SIZE, SAILS_SIZE, (painter) => {
        painter.shade(0, 0, SAILS_SIZE, SAILS_SIZE, (pixelX, pixelY) => {
            const along = pixelX - center;
            const across = pixelY - center;
            if (Math.abs(along) > reach && Math.abs(across) > reach) return null;
            return (
                sailColor(along, across, AGED_WOOD, AGED_CLOTH) ?? sailColor(across, -along) ?? sailColor(-along, -across) ?? sailColor(-across, along)
            );
        });
        painter.disc(center, center, 4.8, 4.8, WOOD.outline);
        painter.disc(center, center, 4.1, 4.1, WOOD.base);
        painter.disc(center - 0.6, center - 0.6, 1.6, 1.6, BRASS);
    }, UNIT_SIZE);
}

function sailColor(along: number, across: number, wood = WOOD, cloth = CLOTH): string | null {
    const line = 0.6;
    if (along < 0 || along > SAIL_REACH + line) return null;
    if (Math.abs(across) <= 1) return along < SAIL_REACH ? wood.base : wood.outline;
    const isOnCloth = along > 10 && along < SAIL_REACH && across > 0 && across < 10;
    if (!isOnCloth) {
        const isOutline = Math.abs(across) <= 1 + line || (along > 10 - line && across > 0 && across < 10 + line);
        return isOutline ? wood.outline : null;
    }
    const rung = (along - 10) % 6;
    const isFrame = across > 9.2 || along < 10.9 || along > SAIL_REACH - 0.9 || rung < 0.7 || Math.abs(across - 5) < 0.35;
    if (isFrame) return wood.light;
    if (across < 2.6) return cloth.dark;
    return rung > 4.8 ? cloth.fold : cloth.light;
}
