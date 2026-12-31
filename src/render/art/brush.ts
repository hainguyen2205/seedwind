import type { Texture } from "pixi.js";
import { OUTLINE } from "../tokens/detail";
import { ART_DENSITY } from "../tokens/scale";
import { createCanvas, toTexture } from "./canvas";

export type Brush = CanvasRenderingContext2D;
export type Point = [x: number, y: number];
export type CurveStep = Point | [bendX: number, bendY: number, x: number, y: number];

interface Blade {
    x: number;
    y: number;
    height: number;
    lean: number;
    thickness: number;
    color: string;
}

export function brushTexture(width: number, height: number, paint: (brush: Brush) => void, density = ART_DENSITY): Texture {
    const { canvas, context } = createCanvas(width * density, height * density);
    context.scale(density, density);
    context.lineCap = "round";
    context.lineJoin = "round";
    paint(context);
    return toTexture(canvas, density);
}

export function dab(brush: Brush, x: number, y: number, radiusX: number, radiusY: number, color: string | CanvasGradient, angle = 0): void {
    brush.fillStyle = color;
    brush.beginPath();
    brush.ellipse(x, y, radiusX, radiusY, angle, 0, Math.PI * 2);
    brush.fill();
}

export function blade(brush: Brush, { x, y, height, lean, thickness, color }: Blade): void {
    const tipX = x + lean;
    const tipY = y - height;
    const bendX = x + lean * 0.25;
    const bendY = y - height * 0.6;
    brush.fillStyle = color;
    brush.beginPath();
    brush.moveTo(x - thickness / 2, y);
    brush.quadraticCurveTo(bendX - thickness / 2, bendY, tipX, tipY);
    brush.quadraticCurveTo(bendX + thickness / 2, bendY, x + thickness / 2, y);
    brush.fill();
}

export function line(brush: Brush, points: [x: number, y: number][], width: number, color: string): void {
    brush.strokeStyle = color;
    brush.lineWidth = width;
    brush.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? brush.moveTo(x, y) : brush.lineTo(x, y)));
    brush.stroke();
}

export function ring(brush: Brush, x: number, y: number, radiusX: number, radiusY: number, width: number, color: string): void {
    brush.strokeStyle = color;
    brush.lineWidth = width;
    brush.beginPath();
    brush.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    brush.stroke();
}

export function shape(brush: Brush, points: [x: number, y: number][], fill: string | CanvasGradient, outline?: string, width = OUTLINE.object): void {
    brush.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? brush.moveTo(x, y) : brush.lineTo(x, y)));
    brush.closePath();
    brush.fillStyle = fill;
    brush.fill();
    if (!outline) return;
    brush.strokeStyle = outline;
    brush.lineWidth = width;
    brush.stroke();
}

export function curve(brush: Brush, steps: CurveStep[], width: number, color: string): void {
    brush.beginPath();
    traceCurve(brush, steps);
    brush.strokeStyle = color;
    brush.lineWidth = width;
    brush.stroke();
}

export function curvedShape(brush: Brush, steps: CurveStep[], fill: string | CanvasGradient, outline?: string, width = OUTLINE.object): void {
    brush.beginPath();
    traceCurve(brush, steps);
    brush.closePath();
    brush.fillStyle = fill;
    brush.fill();
    if (!outline) return;
    brush.strokeStyle = outline;
    brush.lineWidth = width;
    brush.stroke();
}

function traceCurve(brush: Brush, steps: CurveStep[]): void {
    steps.forEach((step, index) => {
        if (step.length === 4) brush.quadraticCurveTo(...step);
        else if (index === 0) brush.moveTo(...step);
        else brush.lineTo(...step);
    });
}

export function sideLight(brush: Brush, left: number, right: number, [light, base, dark]: [string, string, string]): CanvasGradient {
    const gradient = brush.createLinearGradient(left, 0, right, 0);
    gradient.addColorStop(0, light);
    gradient.addColorStop(0.45, base);
    gradient.addColorStop(1, dark);
    return gradient;
}

export function roundLight(brush: Brush, x: number, y: number, radiusX: number, radiusY: number, [light, base, dark]: [string, string, string]): CanvasGradient {
    const gradient = brush.createRadialGradient(x - radiusX * 0.4, y - radiusY * 0.5, 0.5, x, y, radiusX * 1.15);
    gradient.addColorStop(0, light);
    gradient.addColorStop(0.45, base);
    gradient.addColorStop(1, dark);
    return gradient;
}
