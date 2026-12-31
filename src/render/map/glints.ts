import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../../core/grid";
import type { TileRect } from "../../core/types";
import { paintTexture } from "../art/pixels";
import { WATER_GLINT } from "../tokens/light";
import { GLINT } from "../tokens/motion";

export function createGlints(water: TileRect) {
    const container = new Container();
    const width = water.columns * TILE_SIZE;
    const height = water.rows * TILE_SIZE;
    const centerX = water.column * TILE_SIZE + width / 2;
    const centerY = water.row * TILE_SIZE + height / 2 + 4;
    const count = Math.round((water.columns * water.rows) / GLINT.tilesPerGlint);
    const texture = paintTexture(6, 1, (painter) => painter.rect(0, 0, 6, 1, WATER_GLINT.color));

    const glints = Array.from({ length: count }, (_, index) => {
        const sprite = new Sprite(texture);
        const angle = index * 2.4;
        const reach = Math.sqrt((index + 0.5) / count) * 0.72;
        sprite.position.set(centerX + (Math.cos(angle) * reach * width) / 2, centerY + (Math.sin(angle) * reach * height) / 2);
        container.addChild(sprite);
        return { sprite, homeX: sprite.x, phase: index * 1.7 };
    });

    function update(seconds: number): void {
        for (const { sprite, homeX, phase } of glints) {
            sprite.alpha = Math.max(0, Math.sin(seconds * GLINT.twinkleSpeed + phase)) * WATER_GLINT.alpha;
            sprite.x = homeX + Math.sin(seconds * GLINT.driftSpeed + phase) * GLINT.drift;
        }
    }

    return { container, update };
}
