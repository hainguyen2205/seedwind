import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { Weather } from "../../core/types";
import { between } from "../art/random";
import { fadeTo, wrap } from "./effect";
import type { WeatherEffect, WeatherFrame } from "./effect";

const WRAP_MARGIN = 12;

interface Flake {
    sprite: Sprite;
    x: number;
    y: number;
    velocityX: number;
    velocityY: number;
    sway: number;
    phase: number;
}

export function createFlakes(
    weather: Weather,
    opacity: number,
    count: number,
    textures: Texture[],
    createMotion: (index: number) => Pick<Flake, "velocityX" | "velocityY" | "sway">,
): WeatherEffect {
    const container = new Container();
    container.alpha = 0;
    const flakes = Array.from({ length: count }, (_, index): Flake => {
        const sprite = new Sprite(textures[index % textures.length]);
        container.addChild(sprite);
        return { sprite, x: between(0, 1000), y: between(0, 1000), phase: between(0, 6), ...createMotion(index) };
    });

    function update({ environment, view, seconds, dt }: WeatherFrame): void {
        fadeTo(container, environment.weather === weather ? opacity : 0, dt);
        container.visible = container.alpha > 0.01;
        if (!container.visible) return;
        for (const flake of flakes) {
            flake.x += flake.velocityX * dt;
            flake.y += flake.velocityY * dt;
            const swayed = flake.x + Math.sin(seconds * 1.4 + flake.phase) * flake.sway;
            flake.sprite.x = wrap(swayed - view.left, view.width + WRAP_MARGIN * 2) - WRAP_MARGIN;
            flake.sprite.y = wrap(flake.y - view.top, view.height + WRAP_MARGIN * 2) - WRAP_MARGIN;
        }
    }

    return { container, update };
}
