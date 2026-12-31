import { createCanvas } from "./canvas";

const WASH_DENSITY = 2;

export function paintWash(colorAt: (x: number, y: number) => string, width: number, height: number): HTMLCanvasElement {
    const { canvas, context } = createCanvas(width * WASH_DENSITY, height * WASH_DENSITY);
    const image = context.createImageData(canvas.width, canvas.height);
    const pixels = new Uint32Array(image.data.buffer);
    const packed = new Map<string, number>();
    for (let y = 0; y < image.height; y++) {
        for (let x = 0; x < image.width; x++) {
            const color = colorAt((x + 0.5) / WASH_DENSITY, (y + 0.5) / WASH_DENSITY);
            const pixel = packed.get(color) ?? packColor(color);
            packed.set(color, pixel);
            pixels[y * image.width + x] = pixel;
        }
    }
    context.putImageData(image, 0, 0);
    return canvas;
}

function packColor(color: string): number {
    const value = Number.parseInt(color.slice(1), 16);
    return ((255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
}
