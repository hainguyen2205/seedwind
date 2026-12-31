import type { Season, WindLevel } from "../../core/types";

export const WIND: Record<WindLevel, { strength: number; steadiness: number; pace: number }> = {
    calm: { strength: 0.05, steadiness: 0, pace: 0.3 },
    gentle: { strength: 1, steadiness: 0, pace: 1 },
    moderate: { strength: 1.9, steadiness: 0.2, pace: 1.5 },
    strong: { strength: 3, steadiness: 0.4, pace: 2.1 },
};
export const WIND_TURN = { riseSpeed: 1.2, fadeSpeed: 3, stillBelow: 0.06 };
export const GUST = {
    speed: 0.6,
    lullSpeed: 0.13,
    lean: 0.22,
    treeLean: 0.022,
    bushLean: 0.05,
    layerLag: 0.35,
    shiver: 0.4,
    shiverSpeed: 4.5,
    wobble: 0.45,
    wobbleSpeed: 2.6,
};
export const SHEDDING = {
    perTree: { spring: 0.08, summer: 0.03, autumn: 0.24, winter: 0 } satisfies Record<Season, number>,
    inStillAir: 0.3,
    reach: { x: 260, y: 210 },
    mostLeaves: 60,
    fall: [9, 16] as [number, number],
    carry: 17,
    lift: 0.22,
    flutterSpeed: 3.2,
    groundSlide: 0.3,
    restSeconds: 2.5,
};
export const WINDSOCK = { hanging: -1.24, liftPerStrength: 0.9, gustSwing: 0.42, highest: 0.12, seenEndOn: 0.6 };
export const PLANT_BRUSH = { distance: 11, speed: 10, lean: 0.9 };
export const SAILS = { speed: 0.35, driftSpeed: 0.2, drift: 0.5 };
export const GREAT_SAILS = { speed: 0.22, driftSpeed: 0.15, drift: 0.4 };
export const VANE = { speed: 0.5, turn: 0.3, seenEndOn: 0.35 };
export const PINWHEEL = { idleSpeed: 0.25, gustSpeed: 2.2 };
export const CLOUD_DRIFT = { count: 2, speed: 5 };
export const GLINT = { tilesPerGlint: 20, twinkleSpeed: 0.6, driftSpeed: 0.25, drift: 2 };
export const CURRENT = { speed: 0.45, pointsPerRipple: 3 };
export const WATERFALL = { streaks: 15, speed: 0.95, puffs: 7, churn: 2.1, ripples: 3, rippleSpeed: 0.22 };
export const HARP = { brightness: 0.9 };
export const FLOATING_LEAVES = { count: 9, speed: 0.55, turn: 0.35 };
export const SEASON_FADE_SECONDS = 0.7;
export const BOAT_SWAY = { speed: 0.9, lift: 1.1, roll: 0.012 };
export const SUN_LEAP = { every: 15, lasts: 2.6, height: 104, reach: 62 };
export const FISH_LEAP = { every: 11, lasts: 1.2, height: 17, reach: 15 };
export const SWIM = { speed: 0.22, reach: 26 };
export const WALK = { frames: 8, pixelsPerFrame: 4.6, swing: 0.62, lift: 1.7, bounce: 0.7, armSwing: 0.55 };
export const REST = { breathSpeed: 2, breath: 0.012, blinkEvery: 3.7, blinkLasts: 0.13 };
export const NECKWEAR_TAIL = { ease: 7, trail: 1.15, sag: 0.3, windLift: 0.95, flutterSpeed: 8.5, flutter: 0.13 };
