import type { PixelPoint } from "../../../core/types";

interface Leap {
    every: number;
    lasts: number;
    height: number;
    reach: number;
}

interface LeapPose extends PixelPoint {
    along: number;
    angle: number;
}

export function leapPose(seconds: number, { every, lasts, height, reach }: Leap): LeapPose | undefined {
    const along = (seconds % every) / lasts;
    if (along >= 1) return undefined;
    const climb = Math.cos(along * Math.PI) * Math.PI * height;
    return {
        along,
        x: reach - along * reach * 2,
        y: -Math.sin(along * Math.PI) * height,
        angle: Math.atan2(climb, reach * 2),
    };
}
