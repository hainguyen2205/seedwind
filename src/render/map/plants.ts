import { bottomCenterOf, isGrassAround, TILE_SIZE, toBox } from "../../core/grid";
import { distanceToBox } from "../../core/shapes";
import type { AreaDef, CropRow, PondDef, PropDef, TileRect } from "../../core/types";
import { hash, smoothNoise } from "../art/random";
import { sampleCropTexture } from "../objects/crops/crop";
import { wheatTextures } from "../objects/crops/wheat";
import { flowerTextures, tinyFlowerTextures } from "../objects/plants/flower";
import { reedTexture } from "../objects/plants/reed";
import { tallGrassTextures } from "../objects/plants/tall-grass";
import type { Stage } from "../objects/shared/stage";
import { plantSwaying } from "../objects/shared/swaying";
import { FLOWER_FIELD, TALL_GRASS_PATCH, WHEAT_FIELD } from "../tokens/detail";
import { addMeadow } from "./meadow";

export function addPlants(stage: Stage, area: AreaDef, props: PropDef[]): void {
    addSampleCrops(stage, area.crops);
    addMeadow(stage, area, props);
    for (const patch of area.tallGrass) addTallGrass(stage, area, patch, props);
    for (const field of area.flowerFields) addFlowerField(stage, area, field, props);
    for (const pond of area.ponds) addReeds(stage, pond);
}

function addSampleCrops(stage: Stage, crops: CropRow[]): void {
    for (const crop of crops) {
        if (crop.plot === "wheat") {
            addWheat(stage, crop);
            continue;
        }
        const texture = stage.withSnow(sampleCropTexture(crop.plot, stage.season), 1);
        for (let row = crop.row; row < crop.row + crop.rows; row++) {
            for (let column = crop.column; column < crop.column + crop.columns; column++) {
                const { x, y } = bottomCenterOf({ column, row });
                plantSwaying(stage, texture, x, y - 2);
            }
        }
    }
}

function addWheat(stage: Stage, field: CropRow): void {
    const textures = wheatTextures(stage.season);
    const box = toBox(field);
    const toEdge = distanceToBox(box, WHEAT_FIELD.rounding);
    const rowHeight = TILE_SIZE / WHEAT_FIELD.rowsPerTile;
    for (let row = 1; row * rowHeight < box.height; row++) {
        for (let column = 0; column < field.columns; column++) {
            const x = box.x + (column + (row % 2 === 0 ? 0.35 : 0.65)) * TILE_SIZE;
            const y = box.y + row * rowHeight;
            const isOutside = toEdge(x, y) > (smoothNoise(x / 30, y / 22) - 0.7) * WHEAT_FIELD.raggedness;
            if (!isOutside) plantSwaying(stage, textures[(row * 2 + column) % textures.length], x, y + 2);
        }
    }
}

interface WildPatch {
    rowsPerTile: number;
    rounding: number;
    raggedness: number;
    clearing: number;
}

function addTallGrass(stage: Stage, area: AreaDef, patch: TileRect, props: PropDef[]): void {
    const textures = tallGrassTextures(stage.season);
    const flowers = flowerTextures(stage.season);
    growPatch(area, patch, props, TALL_GRASS_PATCH, (x, y, column, row) => {
        const isFlower = flowers.length > 0 && hash(column + 3, row + 31) > 0.86;
        const choices = isFlower ? flowers : textures;
        plantSwaying(stage, choices[(row * 3 + column) % choices.length], x, y);
    });
}

function addFlowerField(stage: Stage, area: AreaDef, field: TileRect, props: PropDef[]): void {
    const flowers = [...flowerTextures(stage.season), ...tinyFlowerTextures(stage.season)];
    if (flowers.length === 0) return;
    growPatch(area, field, props, FLOWER_FIELD, (x, y, column, row) => {
        if (hash(column + 17, row + 5) < FLOWER_FIELD.bareSpots) return;
        plantSwaying(stage, flowers[Math.floor(hash(column + 2, row + 23) * flowers.length)], x, y);
    });
}

function growPatch(
    area: AreaDef,
    patch: TileRect,
    props: PropDef[],
    { rowsPerTile, rounding, raggedness, clearing }: WildPatch,
    plantAt: (x: number, y: number, column: number, row: number) => void,
): void {
    const box = toBox(patch);
    const toEdge = distanceToBox(box, rounding);
    const rowHeight = TILE_SIZE / rowsPerTile;
    const feet = props.map(bottomCenterOf);
    for (let row = 1; row * rowHeight < box.height; row++) {
        for (let column = 0; column < patch.columns; column++) {
            const x = box.x + (column + 0.5 + (hash(column, row) - 0.5) * 0.8) * TILE_SIZE;
            const y = box.y + (row + (hash(row, column + 9) - 0.5) * 0.7) * rowHeight;
            const isOutside = toEdge(x, y) > (smoothNoise(x / 22, y / 18) - 0.75) * raggedness;
            const isInClearing = feet.some((foot) => Math.hypot(foot.x - x, (foot.y - y) * 1.5) < clearing);
            if (!isOutside && !isInClearing && isGrassAround(area, x, y)) plantAt(x, y, column, row);
        }
    }
}

function addReeds(stage: Stage, pond: PondDef): void {
    const texture = reedTexture(stage.season);
    for (const reed of pond.reeds) {
        plantSwaying(stage, texture, pond.column * TILE_SIZE + reed.x, pond.row * TILE_SIZE + reed.y);
    }
}
