import type { Point } from "../art/brush";
import { WALK } from "../tokens/motion";

export type Side = "front" | "back" | "side";

export interface Leg {
    hip: Point;
    knee: Point;
    foot: Point;
}

export interface Arm {
    shoulder: Point;
    elbow: Point;
    hand: Point;
}

export interface Skeleton {
    side: Side;
    rise: number;
    legs: [near: Leg, far: Leg];
    arms: [near: Arm, far: Arm];
    areEyesClosed: boolean;
}

interface Stride {
    swing: number;
    lift: number;
}

const HIP = -6.6;
const SHOULDER = -11.4;
const SOLE = -1.4;
const STANDING: Stride = { swing: 0, lift: 0 };

export function standing(side: Side, areEyesClosed = false): Skeleton {
    return { ...assemble(side, 0, STANDING, STANDING), areEyesClosed };
}

export function walking(side: Side, phase: number): Skeleton {
    const strideAt = (angle: number): Stride => ({ swing: Math.sin(angle), lift: Math.max(0, Math.cos(angle)) });
    const rise = Math.abs(Math.cos(phase)) * WALK.bounce;
    return assemble(side, rise, strideAt(phase), strideAt(phase + Math.PI));
}

function assemble(side: Side, rise: number, first: Stride, second: Stride): Skeleton {
    const isProfile = side === "side";
    return {
        side,
        rise,
        legs: isProfile
            ? [profileLeg(first, rise), profileLeg(second, rise)]
            : [facingLeg(-1, first, rise), facingLeg(1, second, rise)],
        // An arm swings with the opposite leg.
        arms: isProfile ? [profileArm(second), profileArm(first)] : [facingArm(-1, first), facingArm(1, second)],
        areEyesClosed: false,
    };
}

function facingLeg(direction: -1 | 1, { swing, lift }: Stride, rise: number): Leg {
    const x = direction * 2.15;
    const hip = HIP - rise;
    const foot = SOLE - lift * WALK.lift + swing * 0.5;
    return { hip: [x, hip], knee: [x, (hip + foot) / 2], foot: [x, foot] };
}

function facingArm(direction: -1 | 1, { swing }: Stride): Arm {
    const reach = -swing * WALK.armSwing * 2.4;
    return {
        shoulder: [direction * 3.6, SHOULDER],
        elbow: [direction * 5.3, -9.2 + reach * 0.3],
        hand: [direction * 5.5, -6.7 + reach],
    };
}

function profileLeg({ swing, lift }: Stride, rise: number): Leg {
    const angle = swing * WALK.swing;
    const length = 5.2 - lift * WALK.lift * 0.7;
    const x = Math.sin(angle) * length;
    const y = Math.min(SOLE, HIP + Math.cos(angle) * length) - lift * WALK.lift * 0.4;
    return { hip: [0, HIP - rise], knee: [x * 0.5 + lift * 0.8, (HIP - rise + y) / 2], foot: [x, y] };
}

function profileArm({ swing }: Stride): Arm {
    const angle = swing * WALK.armSwing;
    const x = 0.2 + Math.sin(angle) * 5;
    const y = SHOULDER + Math.cos(angle) * 4.9;
    return { shoulder: [0, SHOULDER], elbow: [x * 0.5 - 0.5, (SHOULDER + y) / 2], hand: [x, y] };
}
