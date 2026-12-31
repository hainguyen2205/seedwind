import type { Texture } from "pixi.js";
import { GUST, PLANT_BRUSH } from "../../tokens/motion";
import type { Stage } from "./stage";
import { createGustMeter } from "./wind";

export function plantSwaying(stage: Stage, texture: Texture, x: number, baseY: number): void {
    const sprite = stage.place(texture, x, baseY);
    const gustAt = createGustMeter(x, baseY);
    let push = 0;
    stage.animate(({ player, seconds, dt }) => {
        const dx = x - player.x;
        const dy = baseY - player.y;
        const closeness = Math.max(0, 1 - Math.hypot(dx, dy) / PLANT_BRUSH.distance);
        push += (Math.sign(dx || 1) * closeness * PLANT_BRUSH.lean - push) * (1 - Math.exp(-PLANT_BRUSH.speed * dt));
        sprite.skew.x = -push - gustAt(seconds) * GUST.lean;
    });
}
