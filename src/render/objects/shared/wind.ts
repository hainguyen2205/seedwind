import { smoothNoise } from "../../art/random";
import { GUST } from "../../tokens/motion";

export type GustMeter = (seconds: number) => number;

export function createGustMeter(x: number, y: number): GustMeter {
    const bend = smoothNoise(x / 120, y / 90) * 4;
    const phase = x * 0.017 + y * 0.009 + bend;
    return (seconds) => {
        const swell = Math.max(0, Math.sin(phase - seconds * GUST.speed));
        const lull = 0.6 + 0.4 * Math.sin(phase * 0.37 - seconds * GUST.lullSpeed);
        return swell * swell * swell * lull;
    };
}
