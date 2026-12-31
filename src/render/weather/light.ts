import { Sprite, Texture } from "pixi.js";
import type { Season, Weather } from "../../core/types";
import { fadeTo } from "./effect";
import type { WeatherEffect, WeatherFrame } from "./effect";

interface Light {
    color: string;
    alpha: number;
}

const SUNLIGHT: Record<Season, Light> = {
    spring: { color: "#FFF1A8", alpha: 0 },
    summer: { color: "#FFC93C", alpha: 0.09 },
    autumn: { color: "#FF9A3C", alpha: 0.07 },
    winter: { color: "#7FA6D9", alpha: 0.06 },
};

const DIM_LIGHT: Record<Exclude<Weather, "sunny">, Light> = {
    rain: { color: "#22315A", alpha: 0.3 },
    snow: { color: "#6F86B3", alpha: 0.2 },
};

export function createLight(): WeatherEffect {
    const sprite = new Sprite(Texture.WHITE);
    sprite.alpha = 0;

    function update({ environment: { season, weather }, view, dt }: WeatherFrame): void {
        const target = weather === "sunny" ? SUNLIGHT[season] : DIM_LIGHT[weather];
        sprite.tint = target.color;
        fadeTo(sprite, target.alpha, dt);
        sprite.setSize(view.width, view.height);
    }

    return { container: sprite, update };
}
