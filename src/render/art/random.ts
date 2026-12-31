import { ART_DENSITY } from "../tokens/scale";

export function between(low: number, high: number): number {
    return low + Math.random() * (high - low);
}

export function pick<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

export function hash(x: number, y: number): number {
    let mixed = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
    return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

export function grain(x: number, y: number): number {
    return hash(Math.floor(x * ART_DENSITY), Math.floor(y * ART_DENSITY));
}

export function smoothNoise(x: number, y: number): number {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const easeX = (x - left) ** 2 * (3 - 2 * (x - left));
    const easeY = (y - top) ** 2 * (3 - 2 * (y - top));
    const upper = hash(left, top) * (1 - easeX) + hash(left + 1, top) * easeX;
    const lower = hash(left, top + 1) * (1 - easeX) + hash(left + 1, top + 1) * easeX;
    return upper * (1 - easeY) + lower * easeY;
}
