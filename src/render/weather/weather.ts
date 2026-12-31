import { Container } from "pixi.js";
import { createClouds } from "./clouds";
import type { WeatherEffect, WeatherFrame } from "./effect";
import { createLight } from "./light";
import { createRain } from "./rain";
import { createSnow } from "./snow";

export function createWeather(splashOnGround: (x: number, y: number) => void): WeatherEffect {
    const container = new Container();
    const effects = [createClouds(), createLight(), createRain(splashOnGround), createSnow()];
    container.addChild(...effects.map((effect) => effect.container));

    function update(frame: WeatherFrame): void {
        for (const effect of effects) effect.update(frame);
    }

    return { container, update };
}
