import type { Gender } from "../../core/types";
import { curve, dab, line, roundLight } from "../art/brush";
import type { Brush, Point } from "../art/brush";
import { EYE, SKIN } from "../tokens/person";
import type { Side } from "./skeleton";

const SKIN_LIGHT: [string, string, string] = [SKIN.light, SKIN.base, SKIN.dark];

export function paintHand(brush: Brush, [x, y]: Point): void {
    dab(brush, x, y + 0.9, 1.6, 1.5, SKIN.outline);
    dab(brush, x, y + 0.95, 1.15, 1.05, SKIN.base);
}

export function paintHead(brush: Brush, side: Side): void {
    if (side === "side") {
        dab(brush, 0.7, -16, 4.6, 4.5, SKIN.outline);
        dab(brush, 5, -15, 0.9, 0.75, SKIN.outline);
        dab(brush, 0.7, -16, 4.15, 4.1, roundLight(brush, 0.7, -16, 4.15, 4.1, SKIN_LIGHT));
        dab(brush, 4.8, -15, 0.6, 0.45, SKIN.base);
        return;
    }
    for (const x of [-4.8, 4.8]) {
        dab(brush, x, -15.4, 1.15, 1.45, SKIN.outline);
        dab(brush, x, -15.4, 0.75, 1.05, SKIN.base);
    }
    dab(brush, 0, -16, 4.95, 4.55, SKIN.outline);
    dab(brush, 0, -16, 4.5, 4.15, roundLight(brush, 0, -16, 4.5, 4.15, SKIN_LIGHT));
}

export function paintFace(brush: Brush, side: Side, gender: Gender, areEyesClosed: boolean): void {
    if (side === "back") return;
    if (side === "side") {
        paintEye(brush, 2.8, -15.6, 1, gender, areEyesClosed);
        dab(brush, 1.7, -13.9, 0.95, 0.6, SKIN.blush);
        curve(brush, [[3, -13.4], [3.5, -13.1, 3.9, -13.5]], 0.4, SKIN.outline);
        return;
    }
    for (const outward of [-1, 1] as const) {
        paintEye(brush, outward * 2, -15.4, outward, gender, areEyesClosed);
        dab(brush, outward * 3.2, -13.9, 0.95, 0.6, SKIN.blush);
    }
    curve(brush, [[-0.7, -13.4], [0, -12.9, 0.7, -13.4]], 0.4, SKIN.outline);
}

export function paintProfileEar(brush: Brush): void {
    dab(brush, -0.5, -15.2, 1.1, 1.35, SKIN.outline);
    dab(brush, -0.45, -15.2, 0.75, 1, SKIN.base);
}

function paintEye(brush: Brush, x: number, y: number, outward: -1 | 1, gender: Gender, isClosed: boolean): void {
    if (isClosed) curve(brush, [[x - 0.8, y], [x, y + 0.6, x + 0.8, y]], 0.5, EYE.dark);
    else {
        dab(brush, x, y, 0.75, 1.15, EYE.dark);
        dab(brush, x - 0.25, y - 0.45, 0.28, 0.34, EYE.shine);
    }
    if (gender === "female") line(brush, [[x + outward * 0.6, y - 0.5], [x + outward * 1.25, y - 0.75]], 0.4, EYE.dark);
}
