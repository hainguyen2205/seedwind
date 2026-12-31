import type { Texture } from "pixi.js";
import { spriteTexture } from "../art/pixels";
import { between } from "../art/random";
import type { WeatherEffect } from "./effect";
import { createFlakes } from "./flakes";

const SNOWFLAKE_COUNT = 240;

export function createSnow(): WeatherEffect {
    return createFlakes("snow", 1, SNOWFLAKE_COUNT, snowflakeTextures(), (index) => {
        const nearness = (index % 3) / 2;
        return { velocityX: between(-12, -4), velocityY: 16 + nearness * 20 + between(0, 6), sway: between(3, 8) };
    });
}

function snowflakeTextures(): Texture[] {
    const palette = { w: "#FFFFFF", s: "#DCE9F5" };
    return [["w"], ["ww", "ws"], [".w.", "www", ".s."]].map((rows) => spriteTexture(rows, palette));
}
