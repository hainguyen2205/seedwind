import { createRandom } from "../../../core/rng";
import { blade, brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import type { Brush } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { MOSS, SANDSTONE } from "../../tokens/materials";
import { FOLIAGE } from "../../tokens/plants";
import { HEIGHT, RUIN } from "../../tokens/scale";
import { simpleProp } from "../shared/prop";

const COURSE = 5;
const TOP_FACE = 2.6;
const BLOCK_WIDTH = 8.5;

export const ruinWall = brokenWall(RUIN.wall, [2, 2, 1, 1, 0, 1, 2, 1]);
export const ruinStub = brokenWall(RUIN.stub, [1, 2, 1]);

export const ruinSide = simpleProp(1, (season) =>
    brushTexture(11, RUIN.side, (brush) => {
        const random = createRandom(31);
        for (let y = 2; y < RUIN.side - COURSE - 6; y += 7) {
            const inset = random() * 1.4;
            const right = 10 - random() * 1.2;
            shape(brush, [[1 + inset, y], [right, y + 0.4], [right, y + 6.6], [1 + inset, y + 6.6]], SANDSTONE.light, SANDSTONE.outline);
            shape(brush, [[right - 2.4, y + 0.8], [right - 0.4, y + 0.8], [right - 0.4, y + 6.2], [right - 2, y + 6.2]], SANDSTONE.base);
            if (random() > 0.45) paintMoss(brush, 3 + random() * 3, y + 2.5, 2.8);
        }
        const face = RUIN.side - COURSE - 1;
        shape(brush, [[1.2, face], [9.8, face], [9.8, RUIN.side - 1], [1.2, RUIN.side - 1]], SANDSTONE.dark, SANDSTONE.outline);
        paintGrassAtFoot(brush, 11, RUIN.side, FOLIAGE[season].base);
    }),
);

export const brokenPillar = simpleProp(1, (season) =>
    brushTexture(26, HEIGHT.brokenPillar, (brush) => {
        const bottom = HEIGHT.brokenPillar;
        paintBlock(brush, 1.4, 24.6, bottom - 6, bottom - 0.8);
        paintBlock(brush, 3.6, 22.4, bottom - 10, bottom - 5.6);
        const shaft = sideLight(brush, 6, 20, [SANDSTONE.light, SANDSTONE.base, SANDSTONE.deep]);
        shape(brush, [[5.6, bottom - 10], [6.4, 9], [8.8, 4.4], [11.4, 7.8], [14, 1.4], [16.6, 5.6], [19.6, 12], [20.4, bottom - 10]], shaft, SANDSTONE.outline);
        shape(brush, [[7.2, 9.4], [9, 5.6], [11.4, 9], [14, 2.8], [16, 6.6], [18.6, 12], [14.6, 13.4], [10.4, 11.4]], SANDSTONE.light, SANDSTONE.deep, OUTLINE.detail);
        for (const x of [9, 12.4, 16]) line(brush, [[x, 16], [x - 0.2, bottom - 11.5]], 0.7, SANDSTONE.dark);
        const seam = bottom - 21;
        line(brush, [[5.9, seam], [12, seam + 0.9], [20.1, seam]], OUTLINE.object, SANDSTONE.outline);
        for (const y of [18.4, 20.8]) line(brush, [[6.3, y], [13, y + 1], [19.9, y]], 1.1, SANDSTONE.deep);
        paintMoss(brush, 9.4, bottom - 10.4, 4.4);
        paintMoss(brush, 17.4, 12.6, 2.6);
        paintMoss(brush, 20, bottom - 6, 3.4);
        paintGrassAtFoot(brush, 26, bottom, FOLIAGE[season].base);
    }),
);

export const fallenPillar = simpleProp(1, (season) =>
    brushTexture(40, 17, (brush) => {
        const drum = brush.createLinearGradient(0, 2, 0, 16);
        drum.addColorStop(0, SANDSTONE.light);
        drum.addColorStop(0.5, SANDSTONE.base);
        drum.addColorStop(1, SANDSTONE.deep);
        shape(brush, [[8, 2.4], [22, 2], [24.4, 6], [22.6, 10], [24, 15.4], [8, 15.6]], drum, SANDSTONE.outline);
        for (const y of [5.4, 8.8, 12.2]) line(brush, [[11, y], [21.4, y]], 0.7, SANDSTONE.dark);
        dab(brush, 8, 9, 4.6, 6.8, SANDSTONE.outline);
        dab(brush, 8, 9, 4, 6.2, SANDSTONE.light);
        dab(brush, 8.2, 9.2, 2.2, 3.6, SANDSTONE.base);
        shape(brush, [[28, 15.6], [27, 9.6], [31, 6.8], [36.4, 8.4], [38, 15.6]], drum, SANDSTONE.outline);
        paintMoss(brush, 16, 3, 4.4);
        paintMoss(brush, 32, 8, 3);
        paintGrassAtFoot(brush, 40, 17, FOLIAGE[season].base);
    }),
);

function brokenWall(width: number, courses: number[]) {
    const height = COURSE * 2 + TOP_FACE + 3;
    return simpleProp(1, (season) =>
        brushTexture(width, height, (brush) => {
            const random = createRandom(width);
            const blocks = Math.floor((width - 2) / BLOCK_WIDTH);
            for (let block = 0; block < blocks; block++) {
                const left = 1 + block * BLOCK_WIDTH + random() * 0.5;
                const right = left + BLOCK_WIDTH - 0.5 - random() * 0.7;
                const standing = courses[block % courses.length];
                for (let course = 0; course < standing; course++) {
                    const bottom = height - 1 - course * COURSE;
                    const tone = random() > 0.5 ? SANDSTONE.base : SANDSTONE.dark;
                    shape(brush, [[left, bottom - COURSE], [right, bottom - COURSE], [right, bottom], [left, bottom]], tone, SANDSTONE.outline);
                }
                if (standing === 0) {
                    dab(brush, left + 3, height - 1.6, 2.4, 1.4, SANDSTONE.outline);
                    dab(brush, left + 2.8, height - 1.9, 1.9, 1, SANDSTONE.base);
                    continue;
                }
                const top = height - 1 - standing * COURSE;
                shape(brush, [[left, top], [left + 0.5, top - TOP_FACE], [right - 0.3, top - TOP_FACE + random()], [right, top]], SANDSTONE.light, SANDSTONE.outline);
                if (random() > 0.4) paintMoss(brush, left + 2 + random() * 3, top - 0.8, 3);
            }
            paintGrassAtFoot(brush, width, height, FOLIAGE[season].base);
        }),
    );
}

function paintBlock(brush: Brush, left: number, right: number, top: number, bottom: number): void {
    const face = sideLight(brush, left, right, [SANDSTONE.light, SANDSTONE.base, SANDSTONE.deep]);
    shape(brush, [[left, top], [right, top], [right, bottom], [left, bottom]], face, SANDSTONE.outline);
    line(brush, [[left + 0.8, top + 0.8], [right - 0.8, top + 0.8]], 0.7, SANDSTONE.light);
}

function paintMoss(brush: Brush, x: number, y: number, reach: number): void {
    dab(brush, x, y + 0.5, reach, reach * 0.42, MOSS.dark);
    dab(brush, x - 0.3, y, reach * 0.85, reach * 0.34, MOSS.base);
    dab(brush, x - reach * 0.3, y - 0.2, reach * 0.35, reach * 0.16, MOSS.light);
}

function paintGrassAtFoot(brush: Brush, width: number, height: number, color: string): void {
    const random = createRandom(width + 5);
    for (let x = 1.5; x < width - 1; x += 3 + random() * 3) {
        blade(brush, { x, y: height, height: 2.6 + random() * 2.4, lean: (random() - 0.4) * 2, thickness: 0.9, color });
    }
}
