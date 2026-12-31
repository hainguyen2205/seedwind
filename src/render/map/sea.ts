import { curveDistance, seaDistance, TILE_SIZE, toBox } from "../../core/grid";
import type { Distance } from "../../core/shapes";
import type { AreaDef, Season, SeaDef } from "../../core/types";
import type { Brush } from "../art/brush";
import { createCanvas } from "../art/canvas";
import { smoothNoise } from "../art/random";
import { LAGOON, SEA, SHOAL } from "../tokens/coast";
import { GROUND_COLORS } from "../tokens/ground";
import { sampled } from "./shapes";

const SEA_DENSITY = 2;
const RIVER_PLUME = 0.3;
const WAVE_LINES = [
    { depth: 13, bend: 9, width: 1.1, strength: 0.85, gaps: 0.36, scale: 19, seed: 5 },
    { depth: 34, bend: 14, width: 0.9, strength: 0.65, gaps: 0.46, scale: 24, seed: 9 },
    { depth: 62, bend: 16, width: 0.8, strength: 0.45, gaps: 0.55, scale: 28, seed: 13 },
];

type Channels = [red: number, green: number, blue: number];

export function paintSea(brush: Brush, area: AreaDef, sea: SeaDef, season: Season): void {
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const top = Math.floor(Math.min(...sea.shore.map(([, row]) => row)) - 3) * TILE_SIZE;
    const { canvas, context } = createCanvas(width * SEA_DENSITY, (height - top) * SEA_DENSITY);
    const image = context.createImageData(canvas.width, canvas.height);
    const depthAt = seaDepth(sea);
    const colorAt = seaPainter(sea, season, riverMouths(area, width, height));
    for (let pixelY = 0; pixelY < image.height; pixelY++) {
        const y = top + (pixelY + 0.5) / SEA_DENSITY;
        for (let pixelX = 0; pixelX < image.width; pixelX++) {
            const x = (pixelX + 0.5) / SEA_DENSITY;
            const depth = depthAt(x, y);
            if (depth < -SEA.shoreFade) continue;
            const { color, alpha } = colorAt(x, y, depth);
            const index = (pixelY * image.width + pixelX) * 4;
            image.data.set([...color, alpha * 255], index);
        }
    }
    context.putImageData(image, 0, 0);
    brush.drawImage(canvas, 0, top, width, height - top);
}

export function seaDepth(sea: SeaDef): Distance {
    const toShore = seaDistance(sea);
    return (x, y) => (smoothNoise(x / 26, 3) - 0.5) * 12 + (smoothNoise(x / 7, y / 9) - 0.5) * 4 - toShore(x, y);
}

export function riverMouths(area: AreaDef, width: number, height: number): Distance {
    const rivers = area.streams
        .filter(({ points }) => isWaterEnd(area, points[points.length - 1]))
        .map((stream) => curveDistance({ ...stream, points: [...stream.points, [stream.points[stream.points.length - 1][0], area.rows]] }));
    return sampled((x, y) => Math.min(...rivers.map((distance) => distance(x, y))), width, height);
}

function isWaterEnd({ sea }: AreaDef, [column, row]: [number, number]): boolean {
    return sea !== undefined && seaDistance(sea)(column * TILE_SIZE, row * TILE_SIZE) < 0;
}

function seaPainter(sea: SeaDef, season: Season, toRiver: Distance) {
    const { water, sand } = GROUND_COLORS[season];
    const [foam, shallow, base, deep] = [water.foam, water.shallow, water.base, water.deep].map(channelsOf);
    const wetSand = mix(channelsOf(sand.dark), channelsOf(sand.edge), 0.45);
    const [lagoon, shoal, sunlit, foamCore] = [LAGOON[season], SHOAL[season], SEA.sunlit, SEA.foamCore].map(channelsOf);
    const lagoonAt = patch(toBox(sea.lagoon));
    const shoalAt = patch(toBox(sea.shoal));
    const lagoonMiddle = (sea.lagoon.column + sea.lagoon.columns / 2) * TILE_SIZE;
    const sunTop = (sea.lagoon.row + sea.lagoon.rows * 0.3) * TILE_SIZE;

    return (x: number, y: number, depth: number): { color: Channels; alpha: number } => {
        const river = smooth((4 - (toRiver(x, y) - Math.max(0, depth) * RIVER_PLUME + (smoothNoise(x / 9, y / 9) - 0.5) * 5)) / 6);
        if (depth < 0) {
            if (river > 0.5) return { color: mix(base, shallow, 0.3), alpha: smooth((depth + SEA.shoreFade) / 50) * river };
            return { color: wetSand, alpha: Math.max(0, Math.min(1, (depth + SEA.wetReach) / 7)) * (depth > -7 ? 0.95 : 0.6) };
        }
        const ripple = smoothNoise(x / 22, y / 3.2);
        const lagoonStrength = lagoonAt(x, y);
        let color = depth < 40 ? mix(mix(foam, shallow, 0.25), shallow, depth / 22) : mix(shallow, base, (depth - 40) / 55);
        color = mix(color, deep, (depth - SEA.blackDepth) / 90);
        color = mix(color, shoal, shoalAt(x, y) * 0.5);
        color = mix(color, lagoon, lagoonStrength * 0.62);
        if (ripple > 0.68) color = mix(color, foam, 0.2);
        if (ripple < 0.3) color = mix(color, deep, 0.1);
        const fromSun = Math.abs(x - lagoonMiddle) / (4 * TILE_SIZE);
        if (fromSun < 1 && ripple > 0.58 && y > sunTop) color = mix(color, sunlit, (1 - fromSun) * 0.75);
        if (depth < 2.4 + smoothNoise(x / 5, 1) * 2) color = mix(foam, foamCore, 0.5);
        for (const { depth: from, bend, width, strength, gaps, scale, seed } of WAVE_LINES) {
            const toLine = Math.abs(depth - from - (smoothNoise(x / scale, seed) - 0.5) * bend);
            if (toLine < width && smoothNoise(x / 17, from) > gaps) color = mix(color, foam, strength * (1 - lagoonStrength * 0.4));
        }
        const plume = river * (1 - smooth((depth - 20) / 50));
        return { color: mix(color, mix(base, shallow, 0.3 + depth / 90), plume), alpha: 1 - plume * (1 - smooth((depth + SEA.shoreFade) / 50)) };
    };
}

function patch({ x: left, y: top, width, height }: ReturnType<typeof toBox>): (x: number, y: number) => number {
    return (x, y) => smooth(1.25 - Math.hypot((x - left - width / 2) / (width / 2), (y - top - height / 2) / (height / 2)));
}

function channelsOf(color: string): Channels {
    const value = Number.parseInt(color.slice(1), 16);
    return [value >> 16, (value >> 8) & 255, value & 255];
}

function mix(from: Channels, to: Channels, amount: number): Channels {
    const share = Math.min(1, Math.max(0, amount));
    return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] + (to[2] - from[2]) * share];
}

function smooth(value: number): number {
    const clamped = Math.min(1, Math.max(0, value));
    return clamped * clamped * (3 - 2 * clamped);
}
