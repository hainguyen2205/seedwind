import type { Compass, PixelPoint, Wind } from "../../../core/types";
import { smoothNoise } from "../../art/random";
import { GUST, WIND, WIND_TURN } from "../../tokens/motion";

export interface WindFlow {
    x: number;
    y: number;
    strength: number;
    steadiness: number;
    travel: number;
    drift: PixelPoint;
}

const BLOWS_TOWARD: Record<Compass, PixelPoint> = {
    north: { x: 0, y: 1 },
    east: { x: -1, y: 0 },
    south: { x: 0, y: -1 },
    west: { x: 1, y: 0 },
};

export function createWindFlow(start: Wind) {
    let from = start.from;
    let { strength, steadiness, pace } = WIND[start.level];
    const flow: WindFlow = { ...BLOWS_TOWARD[from], strength, steadiness, travel: 0, drift: { x: 0, y: 0 } };

    return (wind: Wind, dt: number): WindFlow => {
        // Gusts run along the wind, so it has to die down before it turns or every plant would jump.
        const isTurning = wind.from !== from;
        const target = WIND[wind.level];
        const ease = 1 - Math.exp(-(isTurning ? WIND_TURN.fadeSpeed : WIND_TURN.riseSpeed) * dt);
        strength += ((isTurning ? 0 : target.strength) - strength) * ease;
        steadiness += (target.steadiness - steadiness) * ease;
        pace += (target.pace - pace) * ease;
        if (isTurning && strength < WIND_TURN.stillBelow) {
            from = wind.from;
            Object.assign(flow, BLOWS_TOWARD[from]);
        }
        flow.strength = strength;
        flow.steadiness = steadiness;
        flow.travel += pace * dt;
        flow.drift.x += flow.x * pace * dt;
        flow.drift.y += flow.y * pace * dt;
        return flow;
    };
}

export type GustMeter = ReturnType<typeof createGustMeter>;

export function createGustMeter(x: number, y: number) {
    const bend = smoothNoise(x / 120, y / 90) * 4;

    function phaseIn(wind: WindFlow): number {
        const along = x * wind.x + y * wind.y;
        const across = x * Math.abs(wind.y) + y * Math.abs(wind.x);
        return along * 0.017 + across * 0.009 + bend;
    }

    function power(wind: WindFlow): number {
        const phase = phaseIn(wind);
        const swell = Math.max(0, Math.sin(phase - wind.travel * GUST.speed));
        const lull = 0.6 + 0.4 * Math.sin(phase * 0.37 - wind.travel * GUST.lullSpeed);
        return wind.strength * (wind.steadiness + (1 - wind.steadiness) * swell * swell * swell * lull);
    }

    function push(wind: WindFlow): number {
        const wobble = wind.y === 0 ? 0 : GUST.wobble * Math.sin(wind.travel * GUST.wobbleSpeed + bend * 3);
        return power(wind) * (wind.x + wobble);
    }

    return { power, push };
}
