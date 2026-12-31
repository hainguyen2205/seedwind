import type { Texture } from "pixi.js";
import { paintTexture } from "../art/pixels";
import { between } from "../art/random";
import { amountToFill } from "./effect";
import type { WeatherEffect, WeatherFrame } from "./effect";
import { createFlakes } from "./flakes";

const RAINDROP_COUNT = 260;
const RAIN_OPACITY = 0.7;
const SPLASHES_PER_SECOND = 130;

export function createRain(splashOnGround: (x: number, y: number) => void): WeatherEffect {
    const textures = [raindropTexture("#DDF0FA"), raindropTexture("#A9CDE6")];
    const drops = createFlakes("rain", RAIN_OPACITY, RAINDROP_COUNT, textures, () => {
        const speed = between(300, 380);
        return { velocityX: -speed / 4, velocityY: speed, sway: 0 };
    });
    let splashesDue = 0;

    function update(frame: WeatherFrame): void {
        const { environment, view, dt } = frame;
        drops.update(frame);
        splashesDue = environment.weather === "rain" ? splashesDue + amountToFill(view, SPLASHES_PER_SECOND) * dt : 0;
        for (; splashesDue >= 1; splashesDue--) {
            splashOnGround(view.left + Math.random() * view.width, view.top + Math.random() * view.height);
        }
    }

    return { container: drops.container, update };
}

function raindropTexture(color: string): Texture {
    return paintTexture(3, 9, (painter) => {
        for (let y = 0; y < 9; y++) painter.rect(2 - Math.floor(y / 4), y, 1, 1, color);
    });
}
