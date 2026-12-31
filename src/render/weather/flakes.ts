import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { Weather } from "../../core/types";
import { between } from "../art/random";
import { amountToFill, fadeTo, wrap } from "./effect";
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
    countInCloseUp: number,
    textures: Texture[],
    createMotion: (index: number) => Pick<Flake, "velocityX" | "velocityY" | "sway">,
): WeatherEffect {
    const container = new Container();
    container.alpha = 0;
    const flakes: Flake[] = [];

    function addFlake(): void {
        const index = flakes.length;
        const sprite = new Sprite(textures[index % textures.length]);
        container.addChild(sprite);
        flakes.push({ sprite, x: between(0, 5000), y: between(0, 5000), phase: between(0, 6), ...createMotion(index) });
    }

    function update({ environment, view, seconds, dt }: WeatherFrame): void {
        fadeTo(container, environment.weather === weather ? opacity : 0, dt);
        container.visible = container.alpha > 0.01;
        if (!container.visible) return;
        const count = amountToFill(view, countInCloseUp);
        while (flakes.length < count) addFlake();
        flakes.forEach((flake, index) => {
            flake.sprite.visible = index < count;
            flake.x += flake.velocityX * dt;
            flake.y += flake.velocityY * dt;
            const swayed = flake.x + Math.sin(seconds * 1.4 + flake.phase) * flake.sway;
            flake.sprite.x = wrap(swayed - view.left, view.width + WRAP_MARGIN * 2) - WRAP_MARGIN;
            flake.sprite.y = wrap(flake.y - view.top, view.height + WRAP_MARGIN * 2) - WRAP_MARGIN;
        });
    }

    return { container, update };
}
