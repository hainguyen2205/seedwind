import type { Texture } from "pixi.js";
import type { Brush, Point } from "../../art/brush";
import { blade, brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { hash } from "../../art/random";
import { GROUND_COLORS } from "../../tokens/ground";
import { MOSS, STONE } from "../../tokens/materials";
import { FOLIAGE } from "../../tokens/plants";
import type { PropBuilder } from "../shared/prop";

const VARIANTS = 3;
const FOOT_ROOM = 4;

interface RockSize {
    width: number;
    height: number;
}

export const seaRock = rockProp({ width: 30, height: 18 }, true);
export const seaStack = rockProp({ width: 54, height: 44 }, true);
export const boulder = rockProp({ width: 34, height: 23 }, false);

function rockProp({ width, height }: RockSize, isInWater: boolean): PropBuilder {
    return (stage) => {
        const textures = Array.from({ length: VARIANTS }, (_, variant) => {
            const size = { width: width * (1 - variant * 0.14), height: height * (1 - variant * 0.2) };
            const texture = rockTexture(size, variant + width, (brush) => {
                if (isInWater) paintFoam(brush, size, GROUND_COLORS[stage.season].water.foam);
                else paintGrassFoot(brush, size, FOLIAGE[stage.season].base);
            });
            return stage.withSnow(texture, 1);
        });
        return ({ x, y }, seed) => {
            const texture = textures[seed % VARIANTS];
            if (!isInWater) stage.castRoundShadow(x + 1, y - 1, texture.width * 0.45, 4);
            stage.place(texture, x, y, FOOT_ROOM / 2);
        };
    };
}

function rockTexture({ width, height }: RockSize, seed: number, paintFoot: (brush: Brush) => void): Texture {
    return brushTexture(width, height + FOOT_ROOM, (brush) => {
        const random = (index: number) => hash(seed, index);
        const shoulder: Point = [width * (0.24 + random(2) * 0.08), height * 0.22];
        const peak: Point = [width * (0.46 + random(3) * 0.1), 2];
        const slope: Point = [width * 0.72, height * (0.16 + random(4) * 0.12)];
        const ridge: Point = [width * 0.56, height * 0.42];
        const outline: Point[] = [[2, height], [width * 0.08, height * (0.55 + random(1) * 0.1)], shoulder, peak, slope, [width * 0.92, height * 0.56], [width - 2, height]];
        shape(brush, outline, sideLight(brush, 0, width, [STONE.light, STONE.base, STONE.deep]), STONE.outline, 1);
        shape(brush, [shoulder, peak, slope, ridge], STONE.light);
        line(brush, [shoulder, [width * 0.4, height * 0.5], [width * 0.34, height * 0.92]], 0.8, STONE.outline);
        line(brush, [ridge, [width * 0.66, height * 0.9]], 0.7, STONE.outline);
        dab(brush, width * 0.3, height * 0.36, width * 0.09, height * 0.07, MOSS.base);
        paintFoot(brush);
    });
}

function paintFoam(brush: Brush, { width, height }: RockSize, foam: string): void {
    for (let index = 0; index < 7; index++) dab(brush, (width * (index + 0.5)) / 7, height + 0.6, width * 0.09, 1.6, foam);
}

function paintGrassFoot(brush: Brush, { width, height }: RockSize, color: string): void {
    for (let index = 0; index < 9; index++) {
        blade(brush, { x: (width * (index + 0.5)) / 9, y: height + 2, height: 4.5, lean: (index % 3) - 1, thickness: 1, color });
    }
}
