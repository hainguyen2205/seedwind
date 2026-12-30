import type { Texture } from "pixi.js";
import { hash, paintTexture } from "./pixels";

const SNOW = { light: "#FFFFFF", shade: "#D3E0EA" };

export function snowCapped(texture: Texture, depth: number): Texture {
    const canvas = texture.source.resource as HTMLCanvasElement;
    const { width, height } = canvas;
    const image = canvas.getContext("2d")!.getImageData(0, 0, width, height);
    const isSolid = (x: number, y: number) => y >= 0 && y < height && image.data[(y * width + x) * 4 + 3] > 0;

    return paintTexture(width, height, (painter) => {
        painter.pixels(image);
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                if (!isSolid(x, y) || isSolid(x, y - 1) || !isSolid(x, y + 3)) continue;
                const thickness = depth + Math.round(hash(x >> 1, y >> 2));
                for (let layer = 1; layer <= thickness && isSolid(x, y + layer + 1); layer++) {
                    painter.rect(x, y + layer, 1, 1, layer === thickness && layer > 1 ? SNOW.shade : SNOW.light);
                }
            }
        }
    });
}
