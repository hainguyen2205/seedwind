import { fenceTiles } from "../../../core/fences";
import { TILE_SIZE } from "../../../core/grid";
import type { FenceDef } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import type { Stage } from "../shared/stage";

const FOOT_LIFT = 3;
const RUN_OVERLAP = 1.5;

export function addFences({ place, withSnow, castBoxShadow }: Stage, fences: FenceDef[]): void {
    const rail = withSnow(railTexture(0, TILE_SIZE), 1);
    const leftEnd = withSnow(railTexture(TILE_SIZE / 2, TILE_SIZE), 1);
    const rightEnd = withSnow(railTexture(0, TILE_SIZE / 2), 1);
    const run = withSnow(runTexture(), 1);
    const gatePost = withSnow(gatePostTexture(), 1);
    for (const { column, row, isRail, isGatePost, joinsLeft, joinsRight } of fences.flatMap(fenceTiles)) {
        const x = (column + 0.5) * TILE_SIZE;
        const baseY = (row + 1) * TILE_SIZE - FOOT_LIFT;
        place(isRail ? (joinsLeft ? (joinsRight ? rail : rightEnd) : leftEnd) : run, x, baseY, isRail ? 0 : RUN_OVERLAP);
        if (isRail) castBoxShadow(joinsLeft ? x - TILE_SIZE / 2 : x, baseY - 2, joinsLeft && joinsRight ? TILE_SIZE : TILE_SIZE / 2, 4);
        if (isGatePost) place(gatePost, x, baseY + 0.5);
    }
}

const railTexture = (from: number, to: number) =>
    paintTexture(TILE_SIZE, HEIGHT.fence, (painter) => {
        for (const y of [HEIGHT.fence * 0.2, HEIGHT.fence * 0.56]) paintRail(painter, y, from, to);
        paintPost(painter, TILE_SIZE / 2, 0, HEIGHT.fence, 4);
    });

const runTexture = () =>
    paintTexture(TILE_SIZE, HEIGHT.fence + TILE_SIZE, (painter) => {
        const x = TILE_SIZE / 2;
        painter.rect(x - 1.5, 2, 3, HEIGHT.fence + TILE_SIZE - 6, WOOD.outline);
        painter.rect(x - 1, 2, 2, HEIGHT.fence + TILE_SIZE - 6.5, WOOD.base);
        painter.rect(x - 1, 2, 0.5, HEIGHT.fence + TILE_SIZE - 6.5, WOOD.light);
        paintPost(painter, x, TILE_SIZE + 4, HEIGHT.fence - 4, 4);
    });

const gatePostTexture = () =>
    paintTexture(TILE_SIZE, HEIGHT.gatePost, (painter) => paintPost(painter, TILE_SIZE / 2, 0, HEIGHT.gatePost, 6));

function paintRail(painter: PixelPainter, y: number, from: number, to: number): void {
    const length = to - from;
    painter.rect(from, y, length, 3.5, WOOD.outline);
    painter.rect(from, y + 0.5, length, 2.5, WOOD.base);
    painter.rect(from, y + 0.5, length, 0.5, WOOD.light);
    painter.rect(from, y + 2.5, length, 0.5, WOOD.dark);
    painter.rect(from + 2, y + 1.5, 3, 0.5, WOOD.dark);
}

function paintPost(painter: PixelPainter, centerX: number, top: number, height: number, width: number): void {
    const left = centerX - width / 2;
    painter.rect(left + 0.5, top, width - 1, height, WOOD.outline);
    painter.rect(left, top + 0.5, width, height - 1, WOOD.outline);
    painter.rect(left + 0.5, top + 0.5, width - 1, height - 1, WOOD.base);
    painter.rect(left + 0.5, top + 0.5, 1, height - 1, WOOD.light);
    painter.rect(left + width - 1, top + 1, 0.5, height - 1.5, WOOD.dark);
    painter.rect(left + 1, top + 0.5, width - 2, 1, WOOD.light);
}
