import type { Texture } from "pixi.js";
import type { RoofShades } from "../../data/seasons";
import { STONE, WALL, WOOD } from "./buildings";
import { paintTexture } from "./pixels";
import type { PixelPainter } from "./pixels";

export const TOWER_SIZE = { width: 58, height: 92 };
const TOWER_CENTER = TOWER_SIZE.width / 2;
const WALL_TOP = 28;
const WALL_BOTTOM = 82;

const SAIL_FRAME_COUNT = 24;
const SAIL_REACH = 37;
const SAILS_SIZE = SAIL_REACH * 2 + 4;
const SAIL_CLOTH = { light: "#FFF8E6", dark: "#E6D6B4" };

export const SAILS_HEIGHT = TOWER_SIZE.height - 27;
export const QUARTER_TURN = Math.PI / 2;

export const windmillTowerTexture = (roof: RoofShades) =>
    paintTexture(TOWER_SIZE.width, TOWER_SIZE.height, (painter) => {
        paintTowerWall(painter);
        paintStoneBase(painter);
        paintWindow(painter, 42);
        paintBalcony(painter);
        paintDoor(painter);
        paintCap(painter, roof);
    });

function wallHalfWidth(y: number): number {
    return Math.round(13 + ((y - WALL_TOP) / (WALL_BOTTOM - WALL_TOP)) * 7);
}

function paintTowerWall(painter: PixelPainter): void {
    for (let y = WALL_TOP; y < WALL_BOTTOM; y++) {
        const half = wallHalfWidth(y);
        const isSeam = y % 6 === 0;
        painter.rect(TOWER_CENTER - half, y, half * 2, 1, WALL.outline);
        painter.rect(TOWER_CENTER - half + 1, y, half * 2 - 2, 1, isSeam ? WALL.dark : WALL.base);
        painter.rect(TOWER_CENTER - half + 1, y, 5, 1, isSeam ? WALL.base : WALL.light);
        painter.rect(TOWER_CENTER + half - 7, y, 6, 1, WALL.dark);
        if (isSeam) painter.rect(TOWER_CENTER + half - 7, y, 6, 1, "#B89C72");
    }
}

function paintStoneBase(painter: PixelPainter): void {
    painter.rect(TOWER_CENTER - 22, WALL_BOTTOM - 2, 44, 12, STONE.outline);
    for (let row = 0; row < 2; row++) {
        const y = WALL_BOTTOM - 1 + row * 5;
        for (let x = TOWER_CENTER - 21; x < TOWER_CENTER + 21; x += 7) {
            const width = Math.min(6, TOWER_CENTER + 21 - x);
            painter.rect(x, y, width, 4, row === 0 ? STONE.base : STONE.dark);
            painter.rect(x, y, width - 1, 1, row === 0 ? STONE.light : STONE.base);
        }
    }
}

function paintWindow(painter: PixelPainter, y: number): void {
    const x = TOWER_CENTER - 5;
    painter.rect(x, y, 10, 11, WOOD.outline);
    painter.rect(x + 1, y + 1, 8, 9, WOOD.light);
    painter.rect(x + 2, y + 2, 6, 7, "#5FA3C7");
    painter.rect(x + 2, y + 2, 6, 3, "#9AD3EA");
    painter.rect(x + 4, y + 2, 1, 7, WOOD.light);
}

function paintBalcony(painter: PixelPainter): void {
    const left = TOWER_CENTER - 23;
    painter.rect(left, 59, 46, 4, WOOD.outline);
    painter.rect(left + 1, 60, 44, 2, WOOD.base);
    painter.rect(left + 1, 60, 44, 1, WOOD.light);
    painter.rect(left, 53, 46, 3, WOOD.outline);
    painter.rect(left + 1, 54, 44, 1, WOOD.light);
    for (let x = left; x <= left + 44; x += 11) {
        painter.rect(x, 53, 3, 9, WOOD.outline);
        painter.rect(x + 1, 54, 1, 7, WOOD.base);
    }
}

function paintDoor(painter: PixelPainter): void {
    const x = TOWER_CENTER - 7;
    painter.rect(x, 67, 14, 25, WOOD.outline);
    painter.rect(x + 1, 68, 12, 23, WOOD.light);
    painter.rect(x + 2, 69, 10, 22, WOOD.outline);
    painter.rect(x + 3, 70, 8, 21, WOOD.dark);
    painter.rect(x + 3, 70, 2, 21, WOOD.base);
    painter.rect(x + 7, 70, 2, 21, WOOD.base);
    painter.rect(x + 9, 81, 2, 2, "#FFD86B");
    painter.rect(x - 1, 89, 16, 3, STONE.outline);
    painter.rect(x, 89, 14, 2, STONE.light);
}

function paintCap(painter: PixelPainter, roof: RoofShades): void {
    const top = 6;
    const bottom = 31;
    for (let y = top; y < bottom; y++) {
        const progress = (y - top) / (bottom - top);
        const half = Math.round(17 * Math.sqrt(Math.min(1, progress * 1.15)) + 1);
        const line = (y - top) % 5;
        painter.rect(TOWER_CENTER - half, y, half * 2, 1, roof.outline);
        if (y === top) continue;
        painter.rect(TOWER_CENTER - half + 1, y, half * 2 - 2, 1, line === 4 ? roof.dark : roof.base);
        painter.rect(TOWER_CENTER - half + 1, y, Math.round(half * 0.7), 1, line === 4 ? roof.base : roof.light);
        painter.rect(TOWER_CENTER + half - 5, y, 4, 1, roof.dark);
    }
    painter.rect(TOWER_CENTER - 19, 30, 38, 4, WOOD.outline);
    painter.rect(TOWER_CENTER - 18, 31, 36, 2, WOOD.base);
    painter.rect(TOWER_CENTER - 18, 31, 36, 1, WOOD.light);
    painter.rect(TOWER_CENTER - 2, 1, 4, 7, WOOD.outline);
    painter.rect(TOWER_CENTER - 1, 2, 2, 5, "#FFD86B");
}

export function windmillSailFrames(): Texture[] {
    return Array.from({ length: SAIL_FRAME_COUNT }, (_, index) => paintSails((index / SAIL_FRAME_COUNT) * QUARTER_TURN));
}

function paintSails(angle: number): Texture {
    const colorAt = (x: number, y: number) => sailColor(x + 0.5 - SAILS_SIZE / 2, y + 0.5 - SAILS_SIZE / 2, angle);
    return paintTexture(SAILS_SIZE, SAILS_SIZE, (painter) => {
        for (let y = 0; y < SAILS_SIZE; y++) {
            for (let x = 0; x < SAILS_SIZE; x++) {
                const color = colorAt(x, y);
                const touchesSail = colorAt(x - 1, y) || colorAt(x + 1, y) || colorAt(x, y - 1) || colorAt(x, y + 1);
                if (color) painter.rect(x, y, 1, 1, color);
                else if (touchesSail) painter.rect(x, y, 1, 1, WOOD.outline);
            }
        }
        painter.disc(SAILS_SIZE / 2, SAILS_SIZE / 2, 5, 5, WOOD.outline);
        painter.disc(SAILS_SIZE / 2, SAILS_SIZE / 2, 4, 4, WOOD.base);
        painter.rect(SAILS_SIZE / 2 - 2, SAILS_SIZE / 2 - 2, 2, 2, "#FFD86B");
    });
}

function sailColor(x: number, y: number, angle: number): string | null {
    for (let sail = 0; sail < 4; sail++) {
        const turn = angle + sail * QUARTER_TURN;
        const along = x * Math.cos(turn) + y * Math.sin(turn);
        const across = -x * Math.sin(turn) + y * Math.cos(turn);
        if (along < 0 || along > SAIL_REACH) continue;
        if (Math.abs(across) <= 1.1) return along < SAIL_REACH - 1 ? WOOD.base : WOOD.dark;
        if (along < 10 || across < 0 || across > 10) continue;
        const isFrame = across > 8.8 || along < 11.2 || along > SAIL_REACH - 1.2 || (along - 10) % 9 < 1;
        if (isFrame) return WOOD.light;
        return across < 3 ? SAIL_CLOTH.dark : SAIL_CLOTH.light;
    }
    return null;
}
