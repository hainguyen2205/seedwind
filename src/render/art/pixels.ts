import type { Texture } from "pixi.js";
import { OUTLINE } from "../tokens/detail";
import { ART_DENSITY } from "../tokens/scale";
import { createCanvas, toTexture } from "./canvas";
import { glaze } from "./glaze";

export type Palette = Record<string, string>;
export type Shade = (x: number, y: number) => string | null;

export class PixelPainter {
    readonly step: number;

    constructor(private readonly context: CanvasRenderingContext2D, private readonly pixelsPerUnit: number) {
        this.step = 1 / pixelsPerUnit;
    }

    rect(x: number, y: number, width: number, height: number, color: string): void {
        const left = Math.round(x * this.pixelsPerUnit);
        const top = Math.round(y * this.pixelsPerUnit);
        const right = Math.round((x + width) * this.pixelsPerUnit);
        const bottom = Math.round((y + height) * this.pixelsPerUnit);
        this.context.fillStyle = color;
        this.context.fillRect(left, top, Math.max(1, right - left), Math.max(1, bottom - top));
    }

    box(x: number, y: number, width: number, height: number, outline: string, fill: string, line = OUTLINE.building): void {
        this.rect(x, y, width, height, outline);
        this.rect(x + line, y + line, width - line * 2, height - line * 2, fill);
    }

    disc(centerX: number, centerY: number, radiusX: number, radiusY: number, color: string): void {
        for (let dy = -radiusY + this.step / 2; dy < radiusY; dy += this.step) {
            const half = radiusX * Math.sqrt(Math.max(0, 1 - (dy / radiusY) ** 2));
            if (half > this.step / 2) this.rect(centerX - half, centerY + dy - this.step / 2, half * 2, this.step, color);
        }
    }

    shade(left: number, top: number, right: number, bottom: number, shadeAt: Shade): void {
        const lastX = Math.round(right * this.pixelsPerUnit);
        const lastY = Math.round(bottom * this.pixelsPerUnit);
        for (let pixelY = Math.round(top * this.pixelsPerUnit); pixelY < lastY; pixelY++) {
            for (let pixelX = Math.round(left * this.pixelsPerUnit); pixelX < lastX; pixelX++) {
                const color = shadeAt((pixelX + 0.5) * this.step, (pixelY + 0.5) * this.step);
                if (!color) continue;
                this.context.fillStyle = color;
                this.context.fillRect(pixelX, pixelY, 1, 1);
            }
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

    glaze(): void {
        glaze(this.context);
    }
}

type Paint = (painter: PixelPainter) => void;

export function paintTexture(width: number, height: number, paint: Paint, unitSize = 1): Texture {
    return toTexture(paintCanvas(width, height, ART_DENSITY * unitSize, paint));
}

export function smoothTexture(width: number, height: number, paint: Paint): Texture {
    let canvas = paintCanvas(width, height, 1, paint);
    for (let density = 1; density < ART_DENSITY; density *= 2) canvas = doubled(canvas);
    return toTexture(canvas);
}

export function spriteTexture(rows: string[], palette: Palette): Texture {
    return smoothTexture(rows[0].length, rows.length, (painter) => painter.sprite(rows, palette));
}

function paintCanvas(width: number, height: number, pixelsPerUnit: number, paint: Paint): HTMLCanvasElement {
    const { canvas, context } = createCanvas(width * pixelsPerUnit, height * pixelsPerUnit);
    paint(new PixelPainter(context, pixelsPerUnit));
    return canvas;
}

// Scale2x: copying a neighbour into a corner only where two edges meet rounds the stairs off without blurring.
function doubled(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const { width, height } = canvas;
    const from = new Uint32Array(canvas.getContext("2d")!.getImageData(0, 0, width, height).data.buffer);
    const image = new ImageData(width * 2, height * 2);
    const to = new Uint32Array(image.data.buffer);
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : from[y * width + x]);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const middle = at(x, y);
            const up = at(x, y - 1);
            const down = at(x, y + 1);
            const left = at(x - 1, y);
            const right = at(x + 1, y);
            const isEdge = up !== down && left !== right;
            const corner = y * 2 * width * 2 + x * 2;
            to[corner] = isEdge && left === up ? left : middle;
            to[corner + 1] = isEdge && up === right ? right : middle;
            to[corner + width * 2] = isEdge && left === down ? left : middle;
            to[corner + width * 2 + 1] = isEdge && down === right ? right : middle;
        }
    }
    const larger = createCanvas(width * 2, height * 2);
    larger.context.putImageData(image, 0, 0);
    return larger.canvas;
}
