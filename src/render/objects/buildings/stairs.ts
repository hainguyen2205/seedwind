import type { Texture } from "pixi.js";
import { CLIFF_HEIGHT, toBox } from "../../../core/grid";
import type { TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import { hash } from "../../art/random";
import { OUTLINE } from "../../tokens/detail";
import { STONE } from "../../tokens/materials";
import type { Stage } from "../shared/stage";

const STEP_COUNT = 5;
const CHEEK_WIDTH = 5;
const OVERHANG = 4;

export function addStairs(stage: Stage, stairs: TileRect): void {
    const { x, y, width } = toBox(stairs);
    const height = CLIFF_HEIGHT + OVERHANG * 2;
    const steps = stage.place(stage.withSnow(stairsTexture(width, height), 1), x + width / 2, y + height - OVERHANG);
    steps.zIndex = 0;
}

function stairsTexture(width: number, height: number): Texture {
    const stepHeight = height / STEP_COUNT;
    return paintTexture(width, height, (painter) => {
        for (let step = 0; step < STEP_COUNT; step++) {
            const top = step * stepHeight;
            painter.rect(CHEEK_WIDTH, top, width - CHEEK_WIDTH * 2, stepHeight, STONE.outline);
            painter.rect(CHEEK_WIDTH, top, width - CHEEK_WIDTH * 2, stepHeight * 0.58, STONE.light);
            painter.rect(CHEEK_WIDTH, top + stepHeight * 0.58, width - CHEEK_WIDTH * 2, stepHeight * 0.3, STONE.dark);
            const seam = CHEEK_WIDTH + (0.25 + hash(step, 4) * 0.5) * (width - CHEEK_WIDTH * 2);
            painter.rect(seam, top, OUTLINE.detail, stepHeight, STONE.dark);
        }
        for (const x of [0, width - CHEEK_WIDTH]) {
            painter.box(x, 0, CHEEK_WIDTH, height, STONE.outline, STONE.base);
            painter.rect(x + OUTLINE.building, OUTLINE.building, 1.2, height - 2, STONE.light);
            for (const y of [height * 0.34, height * 0.68]) painter.rect(x, y, CHEEK_WIDTH, OUTLINE.detail, STONE.outline);
        }
        painter.glaze();
    });
}
