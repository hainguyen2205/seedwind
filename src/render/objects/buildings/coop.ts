import { TILE_SIZE } from "../../../core/grid";
import type { Season, TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { grain, hash } from "../../art/random";
import { BRASS, HAY, ROOF_COLORS, SOOT, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintBeam, shingleColor } from "../shared/masonry";
import type { Stage } from "../shared/stage";

const SIZE = { width: 92, height: 80 };
const ROOF = { left: 3, right: 89, ridge: 5, eave: 38 };
const WALL_AREA = { left: 9, right: 83, bottom: 74 };
const DOOR_WIDTH = 17;

export function addCoop(stage: Stage, plot: TileRect): Record<string, never> {
    const x = (plot.column + plot.columns / 2) * TILE_SIZE;
    const baseY = (plot.row + plot.rows) * TILE_SIZE;
    const texture = stage.withSnow(coopTexture(stage.season), 2);
    stage.castSilhouette(texture, x, baseY - 4);
    stage.castBoxShadow(x - 38, baseY - 6, 80, 8);
    const sprite = stage.place(texture, x, baseY, 1);
    fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY, ...SIZE });
    return {};
}

function coopTexture(season: Season) {
    return paintTexture(SIZE.width, SIZE.height, (painter) => {
        for (const x of [11, 45, 77]) paintBeam(painter, x, WALL_AREA.bottom - 2, 5, 8);
        paintWalls(painter);
        paintMeshWindow(painter, 34, 49);
        paintDoor(painter);
        paintHatch(painter, 20, 72);
        paintRoof(painter, ROOF_COLORS[season]);
        painter.glaze();
    });
}

function paintWalls(painter: PixelPainter): void {
    const { left, right, bottom } = WALL_AREA;
    painter.shade(left, ROOF.eave - 2, right, bottom, (x, y) => {
        const isEdge = Math.min(x - left, right - x, bottom - y) < 0.8;
        const board = Math.floor(y / 5);
        const line = y - board * 5;
        if (isEdge || line < 0.5) return WOOD.outline;
        if (y < ROOF.eave + 8) return WOOD.dark;
        if (line < 1.1) return WOOD.light;
        if (grain(x / 8, y) > 0.88) return WOOD.dark;
        return hash(board, 7) > 0.6 ? WOOD.light : WOOD.base;
    });
    for (const x of [left, right - 4]) paintBeam(painter, x, ROOF.eave, 4, bottom - ROOF.eave);
}

function paintMeshWindow(painter: PixelPainter, x: number, y: number): void {
    painter.box(x, y, 18, 14, WOOD.outline, WOOD.light, 0.6);
    painter.shade(x + 2, y + 2, x + 16, y + 12, (meshX, meshY) => {
        const isWire = (meshX + meshY) % 3 < 0.6 || (meshX - meshY + 60) % 3 < 0.6;
        return isWire ? HAY.dark : SOOT;
    });
}

function paintDoor(painter: PixelPainter): void {
    const x = 60;
    const y = WALL_AREA.bottom - HEIGHT.door;
    painter.box(x - 1.5, y - 1.5, DOOR_WIDTH + 3, HEIGHT.door + 1.5, WOOD.outline, WOOD.light, 0.6);
    painter.shade(x, y, x + DOOR_WIDTH, y + HEIGHT.door, (doorX, doorY) => {
        const across = doorX - x;
        const down = doorY - y;
        const toBrace = Math.abs(across - (HEIGHT.door - down) * (DOOR_WIDTH / HEIGHT.door));
        const isBatten = Math.abs(down - 5) < 1.6 || Math.abs(down - HEIGHT.door + 5) < 1.6 || toBrace < 1.4;
        if (Math.min(across, DOOR_WIDTH - across, down) < 0.6) return WOOD.outline;
        if (isBatten) return WOOD.light;
        return across % 4 < 0.6 ? WOOD.outline : WOOD.dark;
    });
    painter.rect(x + DOOR_WIDTH - 4, y + HEIGHT.door * 0.55, 1.2, 1.8, BRASS);
}

function paintHatch(painter: PixelPainter, centerX: number, floor: number): void {
    painter.disc(centerX, floor - 10, 6.5, 6.5, WOOD.outline);
    painter.rect(centerX - 6.5, floor - 10, 13, 10, WOOD.outline);
    painter.disc(centerX, floor - 10, 5, 5, SOOT);
    painter.rect(centerX - 5, floor - 10, 10, 10, SOOT);
    painter.shade(centerX - 7, floor - 1, centerX + 7, SIZE.height, (x, y) => {
        const progress = (y - floor + 1) / (SIZE.height - floor + 1);
        const half = 4.8 + progress * 2;
        const fromCenter = Math.abs(x - centerX);
        if (fromCenter > half) return null;
        if (half - fromCenter < 0.7 || y > SIZE.height - 0.7) return WOOD.outline;
        return y % 2.6 < 0.8 ? WOOD.dark : WOOD.light;
    });
}

function paintRoof(painter: PixelPainter, roof: RoofShades): void {
    const { left, right, ridge, eave } = ROOF;
    painter.shade(left, ridge, right, eave + 4, (x, y) => {
        const inset = Math.max(0, (eave - y) / (eave - ridge)) * 6;
        const fromEnd = Math.min(x - left - inset, right - inset - x);
        if (fromEnd < 0) return null;
        if (y > eave) return y > eave + 3.2 || y < eave + 0.6 || fromEnd < 0.7 ? WOOD.outline : WOOD.base;
        if (fromEnd < 0.8) return roof.outline;
        return shingleColor(roof, x, y - ridge, 2.9 - ((y - ridge) / (eave - ridge)) * 0.8);
    });
    painter.box(left + 4, ridge - 3, right - left - 8, 4.5, roof.outline, roof.base, 0.7);
    painter.rect(left + 4.7, ridge - 2.3, right - left - 9.4, 1, roof.shine);
}
