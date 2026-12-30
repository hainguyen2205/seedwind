import { Container, Sprite, Texture } from "pixi.js";
import type { Weather } from "../core/types";
import type { SeasonLook } from "../data/seasons";
import { hash, paintTexture, spriteTexture } from "./art/pixels";
import { between } from "./effects";

const RAINDROP_COUNT = 260;
const SNOWFLAKE_COUNT = 240;
const CLOUD_SIZE = { width: 170, height: 84 };
const CLOUD_COUNT = 4;
const WRAP_MARGIN = 12;
const CHANGE_SPEED = 2.2;

const DIM_LIGHT: Record<Exclude<Weather, "sunny">, { color: string; alpha: number }> = {
    rain: { color: "#22315A", alpha: 0.3 },
    snow: { color: "#6F86B3", alpha: 0.2 },
};

interface View {
    left: number;
    top: number;
    width: number;
    height: number;
}

interface Flake {
    sprite: Sprite;
    x: number;
    y: number;
    velocityX: number;
    velocityY: number;
    sway: number;
    phase: number;
}

export function createWeather() {
    const container = new Container();
    const clouds = createClouds();
    const light = new Sprite(Texture.WHITE);
    const rain = createFlakes(RAINDROP_COUNT, [raindropTexture("#DDF0FA"), raindropTexture("#A9CDE6")], () => {
        const speed = between(300, 380);
        return { velocityX: -speed / 4, velocityY: speed, sway: 0 };
    });
    const snow = createFlakes(SNOWFLAKE_COUNT, snowflakeTextures(), (index) => {
        const nearness = (index % 3) / 2;
        return { velocityX: between(-12, -4), velocityY: 16 + nearness * 20 + between(0, 6), sway: between(3, 8) };
    });
    light.alpha = 0;
    container.addChild(clouds.container, light, rain.container, snow.container);

    function update(weather: Weather, look: SeasonLook, view: View, seconds: number, dt: number): void {
        const easing = 1 - Math.exp(-CHANGE_SPEED * dt);
        const target = weather === "sunny" ? look.sunlight : DIM_LIGHT[weather];
        light.tint = target.color;
        light.alpha += (target.alpha - light.alpha) * easing;
        light.setSize(view.width, view.height);

        clouds.container.alpha += ((weather === "sunny" ? 1 : 0) - clouds.container.alpha) * easing;
        rain.container.alpha += ((weather === "rain" ? 0.7 : 0) - rain.container.alpha) * easing;
        snow.container.alpha += ((weather === "snow" ? 1 : 0) - snow.container.alpha) * easing;
        clouds.update(view, seconds);
        rain.update(view, seconds, dt);
        snow.update(view, seconds, dt);
    }

    return { container, update };
}

function createFlakes(
    count: number,
    textures: Texture[],
    createMotion: (index: number) => Pick<Flake, "velocityX" | "velocityY" | "sway">,
) {
    const container = new Container();
    container.alpha = 0;
    const flakes = Array.from({ length: count }, (_, index): Flake => {
        const sprite = new Sprite(textures[index % textures.length]);
        container.addChild(sprite);
        return { sprite, x: between(0, 1000), y: between(0, 1000), phase: between(0, 6), ...createMotion(index) };
    });

    function update(view: View, seconds: number, dt: number): void {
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

function createClouds() {
    const container = new Container();
    const sprites = Array.from({ length: CLOUD_COUNT }, (_, index) => {
        const sprite = new Sprite(cloudShadowTexture(index * 31));
        sprite.alpha = 0.1;
        container.addChild(sprite);
        return sprite;
    });

    function update(view: View, seconds: number): void {
        const spanX = 640 + CLOUD_SIZE.width;
        const spanY = 480 + CLOUD_SIZE.height;
        sprites.forEach((sprite, index) => {
            sprite.x = wrap(index * 230 + seconds * 7, spanX) - CLOUD_SIZE.width - view.left;
            sprite.y = wrap(index * 197 + 60 + seconds * 1.5, spanY) - CLOUD_SIZE.height - view.top;
        });
    }

    return { container, update };
}

function wrap(value: number, span: number): number {
    return ((value % span) + span) % span;
}

function raindropTexture(color: string): Texture {
    return paintTexture(3, 9, (painter) => {
        for (let y = 0; y < 9; y++) painter.rect(2 - Math.floor(y / 4), y, 1, 1, color);
    });
}

function snowflakeTextures(): Texture[] {
    const palette = { w: "#FFFFFF", s: "#DCE9F5" };
    return [["w"], ["ww", "ws"], [".w.", "www", ".s."]].map((rows) => spriteTexture(rows, palette));
}

function cloudShadowTexture(seed: number): Texture {
    return paintTexture(CLOUD_SIZE.width, CLOUD_SIZE.height, (painter) => {
        for (let puff = 0; puff < 11; puff++) {
            const reach = puff / 10;
            const radius = 14 + Math.sin(reach * Math.PI) * 14 + hash(puff, seed) * 6;
            const y = CLOUD_SIZE.height / 2 + (hash(seed, puff) - 0.5) * 18;
            painter.disc(28 + reach * (CLOUD_SIZE.width - 56), y, radius, radius * 0.72, "#16233F");
        }
    });
}
