import type { Texture } from "pixi.js";
import { line } from "../art/brush";
import type { Brush, Point } from "../art/brush";
import type { Arm, Leg, Side } from "./skeleton";

export interface Hair {
    paintBehindHead: (brush: Brush, side: Side) => void;
    paintOverHead: (brush: Brush, side: Side) => void;
}

export interface Hat {
    paint: (brush: Brush, side: Side) => void;
}

export interface Neckwear {
    paintWrap: (brush: Brush, side: Side) => void;
    tailTexture: () => Texture;
}

export interface Top {
    paintTorso: (brush: Brush, side: Side) => void;
    paintSleeve: (brush: Brush, arm: Arm) => void;
}

export interface Bottom {
    coversTop: boolean;
    paintLeg: (brush: Brush, leg: Leg, isFar: boolean) => void;
    paintWaist: (brush: Brush, side: Side) => void;
}

export interface Shoes {
    paintShoe: (brush: Brush, foot: Point, side: Side) => void;
}

export const EDGE = 0.6;

export function paintLimb(brush: Brush, points: Point[], width: number, color: string, outline: string): void {
    line(brush, points, width + EDGE * 1.6, outline);
    line(brush, points, width, color);
}
