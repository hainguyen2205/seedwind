import type { Sprite, Texture } from "pixi.js";
import { GUST, PLANT_BRUSH } from "../../tokens/motion";
import type { Stage } from "./stage";
import { createGustMeter } from "./wind";

export function plantSwaying(stage: Stage, texture: Texture, x: number, baseY: number): void {
    const sprite = stage.place(texture, x, baseY);
    const gust = createGustMeter(x, baseY);
    let push = 0;
    stage.animate(({ player, wind, dt }) => {
        const dx = x - player.x;
        const dy = baseY - player.y;
        const closeness = Math.max(0, 1 - Math.hypot(dx, dy) / PLANT_BRUSH.distance);
        push += (Math.sign(dx || 1) * closeness * PLANT_BRUSH.lean - push) * (1 - Math.exp(-PLANT_BRUSH.speed * dt));
        sprite.skew.x = -push - gust.push(wind) * GUST.lean;
    });
}

export function swayFoliage(stage: Stage, layers: Sprite[], x: number, baseY: number, lean: number, shivers = GUST.shiver): void {
    const gust = createGustMeter(x, baseY);
    const middles = layers.map((layer) => ({ x: layer.x, y: layer.y }));
    stage.animate(({ wind }) => {
        const push = gust.push(wind);
        const power = gust.power(wind);
        layers.forEach((layer, index) => {
            const shiver = Math.sin(wind.travel * GUST.shiverSpeed + x + index * 2.1) * power * shivers;
            layer.skew.x = -push * lean * (1 + index * GUST.layerLag);
            layer.x = middles[index].x + shiver;
            layer.y = middles[index].y + shiver * 0.5;
        });
    });
}
