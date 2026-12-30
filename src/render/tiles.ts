import { Sprite } from "pixi.js";
import { createRandom } from "../core/rng";
import { TILE_SIZE, tileKindAt } from "../data/areas";
import type { AreaDef, TileRect } from "../data/areas";
import type { GroundShades, SeasonLook } from "../data/seasons";
import { hash, paintTexture, smoothNoise } from "./art/pixels";
import type { PixelPainter } from "./art/pixels";

const GRASS_MARK_COUNT = 1500;
const POND_WALL_HEIGHT = 5;

const BANK_WALL = { base: "#8A6A43", dark: "#6B4F31" };

export function createGround(area: AreaDef, look: SeasonLook): Sprite {
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const texture = paintTexture(width, height, (painter) => {
        painter.pixels(paintTerrain(area, look, width, height));
        paintGrassMarks(painter, area, look.grass);
        paintFallenLeaves(painter, area, look);
    });
    return new Sprite(texture);
}

function paintTerrain(area: AreaDef, look: SeasonLook, width: number, height: number): ImageData {
    const image = new ImageData(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const color = Number.parseInt(terrainColor(area, look, x, y).slice(1), 16);
            image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], (y * width + x) * 4);
        }
    }
    return image;
}

function terrainColor(area: AreaDef, look: SeasonLook, x: number, y: number): string {
    const wobble = (smoothNoise(x / 7, y / 7) - 0.5) * 5;

    const pondDistance = roundedDistance(area.pond, x, y, 26) + wobble;
    if (pondDistance < 6) return pondColor(look, area.pond, x, y, wobble, pondDistance);

    const fieldDistance = roundedDistance(area.field, x, y, 5) + wobble * 0.4;
    if (fieldDistance < 0) return soilColor(look.soil, area.field, x, y, fieldDistance);

    const pathDistance = Math.min(...area.paths.map((path) => roundedDistance(path, x, y, 4))) + wobble;
    if (pathDistance < 0) return pathColor(look.path, x, y, pathDistance);

    if (fieldDistance < 1.5 || pathDistance < 1.5) return look.grass.edge;
    return grassColor(look.grass, x, y);
}

function roundedDistance(rect: TileRect, x: number, y: number, radius: number): number {
    const halfWidth = (rect.columns * TILE_SIZE) / 2;
    const halfHeight = (rect.rows * TILE_SIZE) / 2;
    const offsetX = Math.abs(x + 0.5 - rect.column * TILE_SIZE - halfWidth) - halfWidth + radius;
    const offsetY = Math.abs(y + 0.5 - rect.row * TILE_SIZE - halfHeight) - halfHeight + radius;
    const outside = Math.hypot(Math.max(offsetX, 0), Math.max(offsetY, 0));
    return outside + Math.min(Math.max(offsetX, offsetY), 0) - radius;
}

function pondColor(
    { grass, path, water, bankSand }: SeasonLook,
    pond: TileRect,
    x: number,
    y: number,
    wobble: number,
    distance: number,
): string {
    if (distance > 4.5) return grass.edge;
    if (distance > 0) return hash(x, y) > 0.85 ? path.dark : bankSand;

    const distanceAbove = roundedDistance(pond, x, y - POND_WALL_HEIGHT, 26) + wobble;
    if (distanceAbove > 0) return distanceAbove < 1.5 ? BANK_WALL.dark : BANK_WALL.base;
    const distanceBelowWall = roundedDistance(pond, x, y - POND_WALL_HEIGHT - 2, 26) + wobble;
    if (distanceBelowWall > 0 || distance > -1.6) return water.foam;
    if (distance > -9) return water.shallow;
    const depthX = (x / TILE_SIZE - pond.column) / pond.columns - 0.5;
    const depthY = (y / TILE_SIZE - pond.row) / pond.rows - 0.55;
    return Math.hypot(depthX, depthY) + wobble * 0.015 < 0.24 ? water.deep : water.base;
}

function soilColor(soil: GroundShades, field: TileRect, x: number, y: number, distance: number): string {
    if (distance > -2) return soil.edge;
    const wave = Math.round((smoothNoise(x / 4, Math.floor(y / 8)) - 0.5) * 4);
    const furrow = (y + wave - field.row * TILE_SIZE + TILE_SIZE) % TILE_SIZE;
    const clump = smoothNoise(x / 3, y / 2) + (hash(x, y) - 0.5) * 0.25;
    if (furrow < 2) return clump > 0.3 ? soil.dark : soil.base;
    if (furrow >= 3 && furrow < 5 && clump > 0.45) return soil.light;
    if (clump > 0.86) return soil.light;
    return clump < 0.16 ? soil.dark : soil.base;
}

function pathColor(path: GroundShades, x: number, y: number, distance: number): string {
    if (distance > -1.5) return path.edge;
    const pebble = hash(x >> 1, y >> 1);
    if (pebble > 0.975) return path.dark;
    const shade = smoothNoise(x / 6, y / 4) + (hash(x, y) - 0.5) * 0.12;
    if (shade > 0.68) return path.light;
    return shade < 0.25 ? path.dark : path.base;
}

function grassColor(grass: GroundShades, x: number, y: number): string {
    const patches = smoothNoise(x / 40, y / 40) * 0.6 + smoothNoise(x / 13, y / 13) * 0.4;
    const shade = patches + (hash(x, y) - 0.5) * 0.05;
    if (shade > 0.61) return grass.light;
    return shade < 0.39 ? grass.dark : grass.base;
}

function paintGrassMarks(painter: PixelPainter, area: AreaDef, grass: GroundShades): void {
    const random = createRandom(7);
    for (let i = 0; i < GRASS_MARK_COUNT; i++) {
        const x = Math.floor(random() * area.columns * TILE_SIZE);
        const y = Math.floor(random() * area.rows * TILE_SIZE);
        if (!isGrassAround(area, x, y)) continue;
        painter.rect(x, y, 1, 3, grass.edge);
        painter.rect(x + 2, y + 1, 1, 2, grass.edge);
        painter.rect(x + 1, y, 1, 2, grass.light);
    }
}

function paintFallenLeaves(painter: PixelPainter, area: AreaDef, { fallenLeaves }: SeasonLook): void {
    const random = createRandom(43);
    for (const prop of area.props) {
        if (prop.kind !== "cherry_tree" && prop.kind !== "oak_tree") continue;
        const colors = prop.kind === "cherry_tree" ? fallenLeaves.cherry : fallenLeaves.oak;
        if (colors.length === 0) continue;
        for (let i = 0; i < fallenLeaves.countPerTree; i++) {
            const angle = random() * Math.PI * 2;
            const reach = random() * 38;
            const x = (prop.column + 0.5) * TILE_SIZE + Math.cos(angle) * reach;
            const y = (prop.row + 1) * TILE_SIZE + Math.sin(angle) * reach * 0.6;
            const ground = tileKindAt(area, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
            if (ground !== "grass" && ground !== "path") continue;
            painter.rect(x, y, 2, 1, colors[Math.floor(random() * colors.length)]);
        }
    }
}

export function isGrassAround(area: AreaDef, x: number, y: number): boolean {
    const reach = 8;
    return [[-reach, 0], [reach, 0], [0, -reach], [0, reach]].every(
        ([dx, dy]) => tileKindAt(area, Math.floor((x + dx) / TILE_SIZE), Math.floor((y + dy) / TILE_SIZE)) === "grass",
    );
}
