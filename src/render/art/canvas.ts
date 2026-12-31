import { CanvasSource, Texture } from "pixi.js";
import { ART_DENSITY } from "../tokens/scale";

export function createCanvas(width: number, height: number): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(height);
    return { canvas, context: canvas.getContext("2d")! };
}

export function toTexture(canvas: HTMLCanvasElement, density = ART_DENSITY): Texture {
    const source = new CanvasSource({
        resource: canvas,
        resolution: density,
        scaleMode: "linear",
        mipmapFilter: "linear",
        autoGenerateMipmaps: true,
    });
    return new Texture({ source });
}
