import type { PixelPainter } from "../../art/pixels";
import { hash } from "../../art/random";
import { OUTLINE } from "../../tokens/detail";
import { STONE, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import type { FoliageShades } from "../../tokens/plants";

const COURSE_HEIGHT = 4.4;
const SHINGLE_WIDTH = 5;
const STONE_GAP = 0.6;

export function shingleColor(roof: RoofShades, along: number, down: number, brightness: number): string {
    const course = Math.floor(down / COURSE_HEIGHT);
    const line = down - course * COURSE_HEIGHT;
    const shifted = along / SHINGLE_WIDTH + (course % 2) / 2;
    const shingle = Math.floor(shifted);
    const fromMiddle = Math.abs(shifted - shingle - 0.5) * 2;
    const tip = COURSE_HEIGHT - fromMiddle ** 3 * 1.5;
    const ramp = [roof.outline, roof.dark, roof.base, roof.light, roof.shine];
    const wear = hash(shingle, course);
    const wornBrightness = brightness + (wear > 0.82 ? 0.8 : 0) - (wear < 0.16 ? 0.8 : 0);
    if (line > tip || fromMiddle > 0.9) return ramp[Math.min(2, Math.max(0, Math.round(wornBrightness - 1.6)))];
    const edge = line > tip - 0.8 ? -0.6 : line < 0.6 ? -0.8 : line < 1.6 ? 0.8 : 0;
    return ramp[Math.min(4, Math.max(1, Math.round(wornBrightness + edge)))];
}

export function paintStones(painter: PixelPainter, x: number, y: number, width: number, height: number): void {
    painter.rect(x, y, width, height, STONE.outline);
    for (let row = 0; row * 5 < height - 1; row++) {
        const top = y + STONE_GAP + row * 5;
        const stoneHeight = Math.min(5 - STONE_GAP, y + height - STONE_GAP - top);
        let left = x + STONE_GAP;
        while (left < x + width - 1.2) {
            const stoneWidth = Math.min(5 + Math.floor(hash(left, top) * 4), x + width - STONE_GAP - left);
            const tone = hash(left + 7, top);
            painter.rect(left, top, stoneWidth, stoneHeight, tone > 0.65 ? STONE.light : tone > 0.25 ? STONE.base : STONE.dark);
            painter.rect(left, top + stoneHeight - 0.7, stoneWidth, 0.7, STONE.dark);
            if (stoneWidth > 2) painter.rect(left, top, stoneWidth - 0.7, 0.6, STONE.light);
            for (const cornerX of [left, left + stoneWidth - 0.4]) painter.rect(cornerX, top, 0.4, 0.4, STONE.outline);
            left += stoneWidth + STONE_GAP;
        }
    }
}

export function paintBeam(painter: PixelPainter, x: number, y: number, width: number, height: number): void {
    const line = OUTLINE.building;
    painter.box(x, y, width, height, WOOD.outline, WOOD.base, line);
    if (width > height) {
        painter.rect(x + line, y + line, width - line * 2, 0.6, WOOD.light);
        for (let grainX = x + 3; grainX < x + width - 5; grainX += 9) painter.rect(grainX, y + height * 0.6, 4, 0.4, WOOD.dark);
        return;
    }
    painter.rect(x + line, y + line, 0.7, height - line * 2, WOOD.light);
    for (let grainY = y + 4; grainY < y + height - 6; grainY += 10) painter.rect(x + width * 0.6, grainY, 0.4, 5, WOOD.dark);
}

export function paintIvy(painter: PixelPainter, leaves: FoliageShades, spots: [x: number, y: number, radius: number][]): void {
    for (const [x, y, radius] of spots) painter.disc(x, y + 0.6, radius + 0.8, radius + 0.8, leaves.dark);
    for (const [x, y, radius] of spots) {
        painter.shade(x - radius, y - radius, x + radius, y + radius, (leafX, leafY) => {
            if (Math.hypot(leafX - x, leafY - y) > radius) return null;
            const tone = hash(leafX * 1.4, leafY * 1.4);
            if (tone > 0.68) return leaves.light;
            return tone < 0.22 ? leaves.dark : leaves.base;
        });
    }
}
