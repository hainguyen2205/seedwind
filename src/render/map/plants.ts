import { bottomCenterOf, TILE_SIZE, toBox } from "../../core/grid";
import { distanceToBox } from "../../core/shapes";
import type { AreaDef, CropRow, PondDef, PropDef } from "../../core/types";
import { smoothNoise } from "../art/random";
import { sampleCropTexture } from "../objects/crops/crop";
import { wheatTextures } from "../objects/crops/wheat";
import { reedTexture } from "../objects/plants/reed";
import type { Stage } from "../objects/shared/stage";
import { plantSwaying } from "../objects/shared/swaying";
import { WHEAT_FIELD } from "../tokens/detail";
import { addMeadow } from "./meadow";

export function addPlants(stage: Stage, area: AreaDef, props: PropDef[]): void {
    addSampleCrops(stage, area.crops);
    addMeadow(stage, area, props);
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

function addReeds(stage: Stage, pond: PondDef): void {
    const texture = reedTexture(stage.season);
    for (const reed of pond.reeds) {
        plantSwaying(stage, texture, pond.column * TILE_SIZE + reed.x, pond.row * TILE_SIZE + reed.y);
    }
}
