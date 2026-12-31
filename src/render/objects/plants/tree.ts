import type { Texture } from "pixi.js";
import { createRandom } from "../../../core/rng";
import type { Season } from "../../../core/types";
import { brushTexture, line } from "../../art/brush";
import { BARK, SNOW } from "../../tokens/materials";
import { GUST } from "../../tokens/motion";
import { CHERRY_LEAVES, MAPLE_LEAVES, OAK_LEAVES } from "../../tokens/plants";
import type { LeafShades } from "../../tokens/plants";
import { HEIGHT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintLeaves } from "../shared/leaves";
import type { PropBuilder } from "../shared/prop";
import { trunkTexture } from "../shared/trunk";
import { createGustMeter } from "../shared/wind";

const SHAPES_PER_COLOR = 3;
const BRANCH_THICKNESS = 4;
const THINNEST_TWIG = 0.6;

interface TreeSize {
    height: number;
    canopyWidth: number;
    canopyHeight: number;
    trunk: number;
}

const OAK_SIZE: TreeSize = { height: HEIGHT.oak, canopyWidth: 84, canopyHeight: 70, trunk: 9 };
const CHERRY_SIZE: TreeSize = { height: HEIGHT.cherry, canopyWidth: 74, canopyHeight: 58, trunk: 7.5 };
const MAPLE_SIZE: TreeSize = { height: HEIGHT.maple, canopyWidth: 76, canopyHeight: 64, trunk: 8 };

export const cherryTree = tree(CHERRY_LEAVES, CHERRY_SIZE);
export const oakTree = tree(OAK_LEAVES, OAK_SIZE);
export const mapleTree = tree(MAPLE_LEAVES, MAPLE_SIZE);

function tree(leavesBySeason: Record<Season, LeafShades[] | null>, size: TreeSize): PropBuilder {
    return (stage) => {
        const trunkHeight = size.height - size.canopyHeight * 0.62;
        const trunk = trunkTexture(size.trunk, trunkHeight);
        const colors = leavesBySeason[stage.season];
        const shapes = Array.from({ length: SHAPES_PER_COLOR }, (_, index) => index + 1);
        const canopies = colors
            ? shapes.flatMap((seed) => colors.map((leaves) => leafyCanopyTexture(leaves, seed, size)))
            : shapes.map((seed) => bareCanopyTexture(seed, size));
        return ({ x, y: baseY }, seed) => {
            const width = size.canopyWidth;
            stage.castRoundShadow(x + 7, baseY - 1, width * 0.36, 8);
            stage.place(trunk, x, baseY, 1);
            const sprite = stage.place(canopies[seed % canopies.length], x, baseY);
            sprite.y = baseY - size.height + size.canopyHeight;
            sprite.zIndex = baseY + 0.1;
            const gustAt = createGustMeter(x, baseY);
            stage.animate(({ seconds }) => {
                sprite.skew.x = -gustAt(seconds) * GUST.treeLean;
            });
            fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY, width, height: size.height });
        };
    };
}

function leafyCanopyTexture(leaves: LeafShades, seed: number, { canopyWidth, canopyHeight }: TreeSize): Texture {
    return brushTexture(canopyWidth, canopyHeight, (brush) =>
        paintLeaves(brush, leaves, seed, {
            x: canopyWidth / 2,
            y: canopyHeight / 2,
            radiusX: canopyWidth / 2 - 2,
            radiusY: canopyHeight / 2 - 2,
            clumps: 13,
        }),
    );
}

function bareCanopyTexture(seed: number, { canopyWidth, canopyHeight }: TreeSize): Texture {
    const random = createRandom(seed);
    const twigs: { points: [number, number][]; thickness: number }[] = [];

    function grow(startX: number, startY: number, angle: number, length: number, thickness: number): void {
        let [x, y, direction] = [startX, startY, angle];
        const points: [number, number][] = [[x, y]];
        for (let step = 0; step < length; step += 2) {
            direction += (random() - 0.5) * 0.32;
            x += Math.cos(direction) * 2;
            y += Math.sin(direction) * 2;
            points.push([x, y]);
        }
        twigs.push({ points, thickness });
        if (thickness < THINNEST_TWIG) return;
        const spread = 0.42 + random() * 0.3;
        grow(x, y, direction - spread, length * 0.76, thickness * 0.62);
        grow(x, y, direction + spread, length * 0.76, thickness * 0.62);
    }

    for (const lean of [-0.5, 0.05, 0.55]) {
        grow(canopyWidth / 2, canopyHeight - 2, -Math.PI / 2 + lean, canopyHeight * 0.29, BRANCH_THICKNESS);
    }
    return brushTexture(canopyWidth, canopyHeight, (brush) => {
        for (const { points, thickness } of twigs) line(brush, points, thickness + 0.5, BARK.outline);
        for (const { points, thickness } of twigs) line(brush, points, thickness, BARK.dark);
        for (const { points, thickness } of twigs) {
            line(brush, points.map(([x, y]) => [x - thickness * 0.15, y - thickness * 0.35]), thickness * 0.45, SNOW.light);
        }
    });
}
