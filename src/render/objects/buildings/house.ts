import type { Texture } from "pixi.js";
import { TILE_SIZE } from "../../../core/grid";
import type { PixelPoint, Season, TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { hash, smoothNoise } from "../../art/random";
import { BRASS, GLASS, IRON, LAMP, PAINTED_WOOD, ROOF_COLORS, SOOT, STONE, WALL, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { FOLIAGE } from "../../tokens/plants";
import type { FoliageShades } from "../../tokens/plants";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintBeam, paintIvy, paintStones, shingleColor } from "../shared/masonry";
import type { Stage } from "../shared/stage";

const HOUSE_SIZE = { width: 124, height: 116 };
const UNIT_SIZE = 1.25;
const CHIMNEY = { x: 84, y: 5, width: 12, depth: 4, height: 34 };
const MAIN_ROOF = { left: 19, right: 114, ridge: 18, eave: 68 };
const MAIN_WALL = { left: 18, right: 108, bottom: 108 };
const PORCH = { left: 50, right: 112, roofTop: 63, eave: 79, deck: 104 };
const WING = { left: 16, right: 48, center: 32, apex: 32, depth: 14, slope: 1.3, overhang: 6, bottom: 115 };

export function addHouse(stage: Stage, house: TileRect): { chimney: PixelPoint } {
    const x = (house.column + house.columns / 2) * TILE_SIZE;
    const baseY = (house.row + house.rows) * TILE_SIZE;
    const texture = stage.withSnow(houseTexture(stage.season), 2);
    const { width, height } = texture;
    stage.castSilhouette(texture, x, baseY - 5);
    stage.castBoxShadow(x - width * 0.38, baseY - 6, width * 0.79, 11);
    const sprite = stage.place(texture, x, baseY, 1);
    fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY, width, height });
    return {
        chimney: {
            x: x - width / 2 + (CHIMNEY.x + CHIMNEY.width / 2) * UNIT_SIZE,
            y: baseY - height + CHIMNEY.y * UNIT_SIZE,
        },
    };
}

function houseTexture(season: Season): Texture {
    const roof = ROOF_COLORS[season];
    const plants = FOLIAGE[season];
    return paintTexture(HOUSE_SIZE.width, HOUSE_SIZE.height, (painter) => {
        paintMainWall(painter);
        paintDoor(painter);
        paintWindow(painter, plants, 84, 85);
        paintMainRoof(painter, roof, plants);
        paintChimney(painter);
        paintPorch(painter, roof, plants);
        paintWing(painter, roof, plants);
        paintIvy(painter, plants, [[17, 108, 3], [16, 101, 3], [18, 94, 3], [16, 88, 2], [19, 82, 2], [21, 111, 3]]);
        painter.glaze();
    }, UNIT_SIZE);
}

type Tone = "light" | "base" | "dark" | "deep";

function plasterColor(x: number, y: number, tone: Tone): string {
    const darker = { light: "base", base: "dark", dark: "deep", deep: "deep" } as const;
    return WALL[hash(x * 1.3, y * 2) > 0.95 ? darker[tone] : tone];
}

function paintMainWall(painter: PixelPainter): void {
    const { left, right, bottom } = MAIN_WALL;
    painter.rect(left, PORCH.roofTop, right - left, bottom - PORCH.roofTop, WALL.outline);
    painter.shade(left + 0.7, PORCH.roofTop, right - 0.7, bottom, (x, y) => {
        const isShaded = y < PORCH.eave + 9 || x < WING.right + 6;
        return plasterColor(x, y, isShaded ? "deep" : y < PORCH.eave + 12 ? "dark" : "base");
    });
    paintStones(painter, left, bottom - 8, right - left, 8);
    paintBeam(painter, right - 5, PORCH.roofTop, 5, bottom - 8 - PORCH.roofTop);
    paintBeam(painter, 75, PORCH.roofTop, 4, bottom - 8 - PORCH.roofTop);
}

function mossColor(plants: FoliageShades, x: number, y: number): string | null {
    const growth = smoothNoise(x / 11, y / 5) + (y - MAIN_ROOF.eave) * 0.006;
    if (growth < 0.72) return null;
    return hash(x * 1.6, y * 1.6) > 0.55 ? plants.light : plants.base;
}

function paintMainRoof(painter: PixelPainter, roof: RoofShades, plants: FoliageShades): void {
    const { left, right, ridge, eave } = MAIN_ROOF;
    painter.shade(left, ridge, right, eave + 1, (x, y) => {
        const inset = Math.max(0, (eave - y) / (eave - ridge)) * 7;
        const fromEnd = Math.min(x - left - inset, right - inset - x);
        if (fromEnd < 0) return null;
        if (fromEnd < 0.8) return roof.outline;
        const toRightEnd = right - inset - x;
        if (toRightEnd < 4) return toRightEnd > 3.3 ? roof.light : roof.dark;
        const fromWing = x - WING.center - (y + WING.depth - WING.apex) / WING.slope;
        const isInWingShade = y > ridge + 3 && fromWing > 0 && fromWing < 7;
        const isInChimneyShade = x > 96 && x < 104 && y > 27 && y < 41;
        const sunlight = 2.7 - ((y - ridge) / (eave - ridge)) * 0.8 - (x > 92 ? 0.35 : 0);
        return mossColor(plants, x, y) ?? shingleColor(roof, x, y - ridge, isInWingShade || isInChimneyShade ? 1 : sunlight);
    });
    painter.rect(left + 4, ridge - 3, right - left - 10, 5, roof.outline);
    for (let x = left + 5; x < right - 7; x++) {
        const isJoint = x % 7 === 0;
        painter.rect(x, ridge - 2, 1, 1, isJoint ? roof.dark : roof.shine);
        painter.rect(x, ridge - 1, 1, 2, isJoint ? roof.outline : roof.base);
    }
}

function paintChimney(painter: PixelPainter): void {
    const { x, y, width, depth, height } = CHIMNEY;
    paintStones(painter, x, y + 4, width, height);
    painter.rect(x + width - 1, y + 4, depth + 1, height - 3, STONE.outline);
    painter.rect(x + width, y + 5, depth - 1, height - 5, STONE.deep);
    for (let row = y + 9; row < y + height; row += 5) painter.rect(x + width, row, depth - 1, 1, STONE.outline);
    painter.rect(x - 2, y, width + depth + 3, 7, STONE.outline);
    painter.rect(x - 1, y + 1, width + depth + 1, 3, STONE.light);
    painter.rect(x - 1, y + 4, width + 1, 2, STONE.base);
    painter.rect(x + width, y + 4, depth, 2, STONE.dark);
    painter.rect(x + 2, y + 1, width - 1, 2, SOOT);
}

function paintPorch(painter: PixelPainter, roof: RoofShades, plants: FoliageShades): void {
    const { left, right, roofTop, eave, deck } = PORCH;
    painter.rect(left, deck - 1, right - left, 12, WOOD.outline);
    painter.shade(left + 0.8, deck, right - 0.8, deck + 6, (x, y) => {
        const isGap = (x + (y - deck) / 2) % 6 < 0.5;
        if (isGap) return WOOD.dark;
        return y < deck + 2 ? WOOD.base : WOOD.light;
    });
    painter.shade(left + 0.8, deck + 6.8, right - 0.8, deck + 10.3, (x) => (x % 7 < 0.6 ? WOOD.outline : WOOD.dark));

    for (const post of [51, 76, 106]) {
        painter.rect(post - 1, deck + 4, 7, 4, WOOD.outline);
        painter.rect(post, deck + 5, 5, 2, WOOD.base);
        paintBeam(painter, post, eave - 1, 5, deck + 6 - eave);
        painter.rect(post + 3, eave, 1, deck + 4 - eave, WOOD.dark);
    }
    paintBeam(painter, 80, deck - 7, 27, 3);
    for (let x = 83; x < 107; x += 5) paintBeam(painter, x, deck - 5, 3, 10);
    paintFlowers(painter, plants, 82, deck - 9, 23);
    paintSteps(painter);

    painter.shade(left, roofTop, right + 2, eave + 1, (x, y) => {
        const inset = Math.max(0, (eave - y) / (eave - roofTop)) * 4;
        const fromEnd = Math.min(x - left - inset, right + 2 - inset - x);
        if (fromEnd < 0) return null;
        return fromEnd < 0.8 ? roof.outline : shingleColor(roof, x, y - roofTop, x < WING.right + 11 ? 1.2 : 3.1);
    });
    painter.rect(left, roofTop - 1, right - left, 1, roof.outline);
    painter.rect(left - 1, eave, right + 4 - left, 4, WOOD.outline);
    painter.rect(left, eave + 1, right + 2 - left, 2, WOOD.base);
    painter.rect(left, eave + 1, right + 2 - left, 1, WOOD.light);
    paintLamp(painter, 72, eave + 4);
}

function paintSteps(painter: PixelPainter): void {
    for (const [inset, y] of [[1, 107], [0, 111]]) {
        painter.rect(54 + inset, y, 18 - inset * 2, 5, STONE.outline);
        painter.rect(55 + inset, y, 16 - inset * 2, 2, STONE.light);
        painter.rect(55 + inset, y + 2, 16 - inset * 2, 2, STONE.dark);
        painter.rect(60 + inset * 3, y + 2, 1, 2, STONE.outline);
    }
}

function paintLamp(painter: PixelPainter, x: number, y: number): void {
    painter.rect(x + 1, y - 1, 1, 2, WOOD.outline);
    painter.rect(x - 1, y + 1, 5, 6, WOOD.outline);
    painter.rect(x, y + 2, 3, 4, LAMP.core);
    painter.rect(x + 1, y + 3, 1, 2, LAMP.glow);
}

function paintDoor(painter: PixelPainter): void {
    painter.rect(54, 80, 18, 25, WOOD.outline);
    painter.rect(55, 80, 16, 24, WOOD.dark);
    painter.rect(57, 80, 12, 24, WOOD.outline);
    painter.rect(58, 80, 10, 24, PAINTED_WOOD.base);
    for (const x of [58, 62, 66]) painter.rect(x, 80, 1, 24, x === 58 ? PAINTED_WOOD.light : PAINTED_WOOD.dark);
    painter.rect(58, 80, 10, 6, PAINTED_WOOD.deep);
    for (const y of [89, 99]) painter.rect(58, y, 7, 1, IRON);
    painter.rect(60, 86, 6, 6, WOOD.outline);
    painter.rect(61, 87, 4, 4, LAMP.core);
    painter.rect(61, 87, 2, 2, LAMP.glow);
    painter.rect(66, 95, 1, 2, BRASS);
}

function paintWindow(painter: PixelPainter, plants: FoliageShades, x: number, y: number): void {
    for (const shutter of [x - 5, x + 14]) {
        painter.rect(shutter, y, 5, 15, WOOD.outline);
        painter.rect(shutter + 1, y + 1, 3, 13, PAINTED_WOOD.base);
        for (let slat = y + 2; slat < y + 13; slat += 2) painter.rect(shutter + 1, slat, 3, 1, PAINTED_WOOD.light);
    }
    painter.rect(x, y - 1, 14, 17, WOOD.outline);
    painter.rect(x + 1, y, 12, 15, WOOD.light);
    painter.rect(x + 2, y + 1, 10, 13, GLASS.dark);
    painter.rect(x + 2, y + 4, 10, 10, GLASS.base);
    painter.shade(x + 2, y + 4, x + 12, y + 14, (glassX, glassY) => {
        const slant = glassX - x + glassY - y;
        return (slant > 14 && slant < 16.5) || (slant > 17.5 && slant < 18.3) ? GLASS.light : null;
    });
    painter.rect(x + 3, y + 5, 2, 2, GLASS.shine);
    painter.rect(x + 6, y + 1, 2, 13, WOOD.base);
    painter.rect(x + 2, y + 7, 10, 1, WOOD.base);
    painter.rect(x - 1, y + 15, 16, 2, WOOD.outline);
    painter.rect(x, y + 15, 14, 1, WOOD.light);
    paintFlowers(painter, plants, x, y + 13, 14);
}

function paintFlowers(painter: PixelPainter, plants: FoliageShades, x: number, y: number, width: number): void {
    painter.shade(x, y, x + width, y + 4.5, (leafX, leafY) => {
        const height = 2 + smoothNoise(leafX / 1.6, y) * 2.4;
        if (y + 4 - leafY > height) return null;
        const tone = hash(leafX * 1.8, leafY * 1.8);
        if (y + 4 - leafY > height - 0.8 || tone > 0.75) return plants.light;
        return tone > 0.35 ? plants.base : plants.dark;
    });
    for (let column = 1.5; column < width - 1; column += 2.7) {
        const color = plants.flowers[Math.floor(hash(column * 3, x) * plants.flowers.length)];
        painter.disc(x + column, y + 1 + hash(column * 5, y) * 1.6, 1.1, 1.1, color);
    }
}

function wingRoofEdge(x: number): number {
    return WING.apex + Math.abs(x - WING.center) * WING.slope;
}

function paintWing(painter: PixelPainter, roof: RoofShades, plants: FoliageShades): void {
    const { left, right, center, bottom } = WING;
    painter.shade(left, WING.apex, right, bottom, (x, y) => {
        const underRoof = y - wingRoofEdge(x);
        if (underRoof < 0) return null;
        if (Math.min(x - left, right - x) < 0.8) return WALL.outline;
        return plasterColor(x, y, underRoof < 7 ? "deep" : underRoof < 10 ? "dark" : x > right - 7 ? "base" : "light");
    });
    paintStones(painter, left, bottom - 11, right - left, 11);
    paintBeam(painter, left, 63, right - left, 4);
    paintBeam(painter, left, 66, 4, 39);
    paintBeam(painter, right - 4, 66, 4, 39);
    painter.rect(left + 4, 67, right - left - 8, 2, WALL.dark);
    paintBeam(painter, center - 2, 40, 4, 24);
    painter.disc(center, 53, 6, 6, WOOD.outline);
    painter.disc(center, 53, 5, 5, WOOD.light);
    painter.disc(center, 53, 4, 4, GLASS.base);
    painter.rect(center - 3, 51, 2, 2, GLASS.shine);
    painter.rect(center - 1, 49, 2, 8, WOOD.base);
    painter.rect(center - 4, 53, 8, 1, WOOD.base);
    paintWindow(painter, plants, center - 7, 76);
    paintWingRoof(painter, roof);
}

function paintWingRoof(painter: PixelPainter, roof: RoofShades): void {
    const { center, depth, overhang } = WING;
    const left = WING.left - overhang;
    const right = WING.right + overhang;
    painter.shade(left, WING.apex - depth, right, WING.bottom, (x, y) => {
        const fromEdge = y - wingRoofEdge(x);
        if (fromEdge < -depth || fromEdge > 5) return null;
        const isSunny = x < center;
        const isEnd = Math.min(x - left, right - x) < 0.8;
        if (fromEdge < 0) {
            if (isEnd || fromEdge < 0.9 - depth) return roof.outline;
            return shingleColor(roof, fromEdge + depth, Math.abs(x - center) * 1.4, isSunny ? 3.2 : 1.5);
        }
        if (isEnd || fromEdge < 0.8 || fromEdge > 4.2) return WOOD.outline;
        if (fromEdge > 3) return isSunny ? WOOD.base : WOOD.dark;
        return isSunny ? WOOD.light : WOOD.base;
    });
    painter.rect(center - 2, WING.apex - depth - 1, 4, depth + 1, roof.outline);
    painter.rect(center - 1, WING.apex - depth, 2, depth, roof.shine);
    painter.rect(center - 2, WING.apex - 1, 4, 7, WOOD.outline);
    painter.rect(center - 1, WING.apex, 2, 5, WOOD.light);
}
