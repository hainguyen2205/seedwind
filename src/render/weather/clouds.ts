import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import { paintTexture } from "../art/pixels";
import { hash } from "../art/random";
import { CLOUD_SHADOW } from "../tokens/light";
import { CLOUD_DRIFT } from "../tokens/motion";
import { fadeTo, wrap } from "./effect";
import type { WeatherEffect, WeatherFrame } from "./effect";

const CLOUD_SIZE = { width: 300, height: 150 };
const SMALLEST_SPAN = { width: 640, height: 480 };

export function createClouds(): WeatherEffect {
    const container = new Container();
    const clouds = Array.from({ length: CLOUD_DRIFT.count }, (_, index) => {
        const cloud = new Container();
        for (const { shrink, alpha } of CLOUD_SHADOW.layers) {
            const layer = new Sprite(cloudShadowTexture(index * 31, shrink));
            layer.alpha = alpha;
            cloud.addChild(layer);
        }
        container.addChild(cloud);
        return cloud;
    });

    function update({ environment, wind: { drift }, view, dt }: WeatherFrame): void {
        fadeTo(container, environment.weather === "sunny" ? 1 : 0, dt);
        const spanX = Math.max(SMALLEST_SPAN.width, view.width) + CLOUD_SIZE.width;
        const spanY = Math.max(SMALLEST_SPAN.height, view.height) + CLOUD_SIZE.height;
        clouds.forEach((cloud, index) => {
            cloud.x = wrap(index * spanX * 0.38 + drift.x * CLOUD_DRIFT.speed, spanX) - CLOUD_SIZE.width - view.left;
            cloud.y = wrap(index * spanY * 0.27 + 60 + drift.y * CLOUD_DRIFT.speed, spanY) - CLOUD_SIZE.height - view.top;
        });
    }

    return { container, update };
}

function cloudShadowTexture(seed: number, shrink: number): Texture {
    return paintTexture(CLOUD_SIZE.width, CLOUD_SIZE.height, (painter) => {
        for (let puff = 0; puff < 13; puff++) {
            const reach = puff / 12;
            const radius = 20 + Math.sin(reach * Math.PI) * 28 + hash(puff, seed) * 12 - shrink;
            const y = CLOUD_SIZE.height / 2 + (hash(seed, puff) - 0.5) * 34;
            painter.disc(40 + reach * (CLOUD_SIZE.width - 80), y, radius, radius * 0.7, CLOUD_SHADOW.color);
        }
    });
}
