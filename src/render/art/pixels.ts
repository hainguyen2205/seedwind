import { Texture } from "pixi.js";

export type Palette = Record<string, string>;

export class PixelPainter {
    constructor(private readonly context: CanvasRenderingContext2D) {}

    rect(x: number, y: number, width: number, height: number, color: string): void {
        this.context.fillStyle = color;
        this.context.fillRect(Math.round(x), Math.round(y), width, height);
    }

    disc(centerX: number, centerY: number, radiusX: number, radiusY: number, color: string): void {
        for (let dy = -Math.ceil(radiusY); dy <= radiusY; dy++) {
            const half = Math.round(radiusX * Math.sqrt(Math.max(0, 1 - (dy / radiusY) ** 2)));
            if (half > 0) this.rect(centerX - half, centerY + dy, half * 2, 1, color);
        }
    }

    sprite(rows: string[], palette: Palette, offsetX = 0, offsetY = 0): void {
        rows.forEach((row, y) => {
            [...row].forEach((key, x) => {
                if (key !== ".") this.rect(offsetX + x, offsetY + y, 1, 1, palette[key]);
            });
        });
    }

    pixels(image: ImageData): void {
        this.context.putImageData(image, 0, 0);
    }
}

export function paintTexture(width: number, height: number, paint: (painter: PixelPainter) => void): Texture {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    paint(new PixelPainter(canvas.getContext("2d")!));
    const texture = Texture.from(canvas);
    texture.source.scaleMode = "nearest";
    return texture;
}

export function spriteTexture(rows: string[], palette: Palette): Texture {
    return paintTexture(rows[0].length, rows.length, (painter) => painter.sprite(rows, palette));
}

export function hash(x: number, y: number): number {
    let mixed = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
    return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

export function smoothNoise(x: number, y: number): number {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const easeX = (x - left) ** 2 * (3 - 2 * (x - left));
    const easeY = (y - top) ** 2 * (3 - 2 * (y - top));
    const upper = hash(left, top) * (1 - easeX) + hash(left + 1, top) * easeX;
    const lower = hash(left, top + 1) * (1 - easeX) + hash(left + 1, top + 1) * easeX;
    return upper * (1 - easeY) + lower * easeY;
}
