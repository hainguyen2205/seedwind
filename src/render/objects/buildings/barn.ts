import { TILE_SIZE } from "../../../core/grid";
import type { Season, TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { grain, hash } from "../../art/random";
import { BARN_PAINT, BARN_ROOF_COLORS, GLASS, HAY, SOOT, WALL, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintStones, shingleColor } from "../shared/masonry";
import type { Stage } from "../shared/stage";

const SIZE = { width: 140, height: 124 };
const CENTER = SIZE.width / 2;
const FRONT = { left: 14, right: 126, bottom: 122, footing: 7 };
const ROOF = { apex: 38, depth: 32, knee: 34, end: 63, gentle: 0.42, steep: 1.05 };
const DOOR = { half: 24, top: FRONT.bottom - HEIGHT.barnDoor };
const LOFT = { half: 9, top: 47, height: 17 };

export function addBarn(stage: Stage, plot: TileRect): Record<string, never> {
    const x = (plot.column + plot.columns / 2) * TILE_SIZE;
    const baseY = (plot.row + plot.rows) * TILE_SIZE;
    const texture = stage.withSnow(barnTexture(stage.season), 2);
    stage.castSilhouette(texture, x, baseY - 4);
    stage.castBoxShadow(x - 57, baseY - 5, 118, 9);
    const sprite = stage.place(texture, x, baseY, 1);
    fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY, ...SIZE });
    return {};
}

function barnTexture(season: Season) {
    return paintTexture(SIZE.width, SIZE.height, (painter) => {
        paintFront(painter);
        paintStones(painter, FRONT.left, FRONT.bottom - FRONT.footing, FRONT.right - FRONT.left, FRONT.footing);
        paintLoft(painter);
        for (const x of [21, 105]) paintWindow(painter, x, 86);
        paintDoors(painter);
        paintRoof(painter, BARN_ROOF_COLORS[season]);
        painter.glaze();
    });
}

function roofEdge(x: number): number {
    const fromCenter = Math.abs(x - CENTER);
    const gentle = Math.min(fromCenter, ROOF.knee) * ROOF.gentle;
    return ROOF.apex + gentle + Math.max(0, fromCenter - ROOF.knee) * ROOF.steep;
}

function paintFront(painter: PixelPainter): void {
    painter.shade(FRONT.left, ROOF.apex, FRONT.right, FRONT.bottom, (x, y) => {
        const underRoof = y - roofEdge(x);
        if (underRoof < 0) return null;
        if (Math.min(x - FRONT.left, FRONT.right - x) < 1) return BARN_PAINT.outline;
        const plank = Math.floor(x / 6);
        const across = x - plank * 6;
        if (across < 0.6) return BARN_PAINT.outline;
        const isShaded = underRoof < 9;
        if (isShaded) return BARN_PAINT.dark;
        if (across < 1.2) return BARN_PAINT.light;
        if (grain(x, y / 7) > 0.9) return BARN_PAINT.dark;
        return hash(plank, 3) > 0.7 ? BARN_PAINT.light : BARN_PAINT.base;
    });
    for (const x of [FRONT.left, FRONT.right - 5]) paintTrim(painter, x, roofEdge(x) + 5, 5, FRONT.bottom - FRONT.footing - roofEdge(x) - 5);
    paintTrim(painter, FRONT.left + 5, 78, FRONT.right - FRONT.left - 10, 4);
}

function paintTrim(painter: PixelPainter, x: number, y: number, width: number, height: number): void {
    painter.box(x, y, width, height, WALL.outline, WALL.base, 0.6);
    if (width > height) painter.rect(x + 0.6, y + 0.6, width - 1.2, 0.8, WALL.light);
    else painter.rect(x + 0.6, y + 0.6, 1, height - 1.2, WALL.light);
}

function paintLoft(painter: PixelPainter): void {
    const { half, top, height } = LOFT;
    painter.box(CENTER - half - 2, top - 2, half * 2 + 4, height + 4, WALL.outline, WALL.light, 0.6);
    painter.rect(CENTER - half, top, half * 2, height, SOOT);
    painter.shade(CENTER - half, top + 6, CENTER + half, top + height, (x, y) => {
        const pile = top + 8 + Math.abs(x - CENTER) * 0.35 + hash(x * 1.2, 4) * 1.6;
        if (y < pile) return null;
        const straw = grain(x / 3, y);
        if (straw > 0.75) return HAY.light;
        return straw < 0.3 ? HAY.dark : HAY.base;
    });
    painter.box(CENTER - 1.5, top - 9, 3, 7, WOOD.outline, WOOD.base, 0.6);
}

function paintWindow(painter: PixelPainter, x: number, y: number): void {
    painter.box(x, y, 14, 16, WALL.outline, WALL.light, 0.6);
    painter.rect(x + 2, y + 2, 10, 12, GLASS.dark);
    painter.shade(x + 2, y + 2, x + 12, y + 14, (glassX, glassY) => {
        const slant = glassX - x + glassY - y;
        return slant > 11 && slant < 14 ? GLASS.light : slant > 8 ? GLASS.base : null;
    });
    painter.rect(x + 6.5, y + 2, 1, 12, WALL.light);
    painter.rect(x + 2, y + 7.5, 10, 1, WALL.light);
}

function paintDoors(painter: PixelPainter): void {
    const { half, top } = DOOR;
    const height = FRONT.bottom - top;
    painter.box(CENTER - half - 3, top - 3, half * 2 + 6, height + 3, WALL.outline, WALL.light, 0.6);
    for (const left of [CENTER - half, CENTER]) paintDoorLeaf(painter, left, top, half, height);
    painter.rect(CENTER - 0.4, top, 0.8, height, BARN_PAINT.outline);
    for (const x of [CENTER - 3.4, CENTER + 2]) painter.box(x, top + height * 0.52, 1.4, 6, WOOD.outline, WOOD.light, 0.4);
}

function paintDoorLeaf(painter: PixelPainter, left: number, top: number, width: number, height: number): void {
    const middle = height / 2;
    painter.shade(left, top, left + width, top + height, (x, y) => {
        const across = x - left;
        const down = y - top;
        const toEdge = Math.min(across, width - across, down, height - down);
        const inHalf = (down % middle) / middle;
        const toBrace = Math.abs(across / width - (across < 0 ? 0 : down < middle ? inHalf : 1 - inHalf)) * width;
        const isFrame = toEdge < 3 || Math.abs(down - middle) < 1.7 || toBrace < 2;
        const isFrameEdge = toEdge < 0.5 || (toEdge < 3.6 && toEdge > 3) || (toBrace < 2.6 && toBrace > 2);
        if (isFrameEdge) return WALL.outline;
        if (isFrame) return down < 6 ? WALL.dark : WALL.base;
        if (across % 5 < 0.6) return BARN_PAINT.outline;
        return down < 7 ? BARN_PAINT.dark : BARN_PAINT.base;
    });
}

function paintRoof(painter: PixelPainter, roof: RoofShades): void {
    const { apex, depth, end } = ROOF;
    painter.shade(CENTER - end, apex - depth, CENTER + end, SIZE.height, (x, y) => {
        const fromEdge = y - roofEdge(x);
        if (fromEdge < -depth || fromEdge > 5) return null;
        const isEnd = end - Math.abs(x - CENTER) < 0.9;
        const isSunny = x < CENTER;
        const isSteep = Math.abs(x - CENTER) > ROOF.knee;
        if (fromEdge < 0) {
            if (isEnd || fromEdge < 0.9 - depth) return roof.outline;
            if (Math.abs(x - CENTER) < 1.8) return Math.abs(x - CENTER) < 1 ? roof.shine : roof.outline;
            if (Math.abs(Math.abs(x - CENTER) - ROOF.knee) < 0.6) return roof.outline;
            const brightness = (isSunny ? 3 : 2) - (isSteep ? 0.9 : 0);
            return shingleColor(roof, fromEdge + depth, Math.abs(x - CENTER) * (isSteep ? 1.5 : 1.1), brightness);
        }
        if (isEnd || fromEdge < 0.7 || fromEdge > 4.3) return WALL.outline;
        if (fromEdge > 3.2) return WALL.dark;
        return isSunny ? WALL.light : WALL.base;
    });
}
