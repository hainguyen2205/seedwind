import type { Texture } from "pixi.js";
import type { Season } from "../../../core/types";
import { SEASONS } from "../../../data/seasons";
import { brushTexture } from "../../art/brush";
import { TREE_FADE } from "../../tokens/light";
import { CHERRY_BARK, MAPLE_BARK, OAK_BARK } from "../../tokens/materials";
import { GUST } from "../../tokens/motion";
import { CHERRY_LEAVES, MAPLE_LEAVES, OAK_LEAVES } from "../../tokens/plants";
import type { LeafShades } from "../../tokens/plants";
import { HEIGHT } from "../../tokens/scale";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { growClumps, paintClumps } from "../shared/leaves";
import type { PropBuilder } from "../shared/prop";
import { createShedding } from "../shared/shedding";
import { swayFoliage } from "../shared/swaying";
import { branchingTrunkTexture } from "../shared/trunk";
import type { Bark } from "../shared/trunk";

const SHAPES_PER_COLOR = 3;
const TRUNK_SHAPES = 3;
const CLUMPS = 13;
const CANOPY_LAYERS = 3;

interface TreeSize {
    height: number;
    canopyWidth: number;
    canopyHeight: number;
    trunk: number;
}

const OAK_SIZE: TreeSize = { height: HEIGHT.oak, canopyWidth: 84, canopyHeight: 70, trunk: 9 };
const CHERRY_SIZE: TreeSize = { height: HEIGHT.cherry, canopyWidth: 74, canopyHeight: 58, trunk: 7.5 };
const MAPLE_SIZE: TreeSize = { height: HEIGHT.maple, canopyWidth: 76, canopyHeight: 64, trunk: 8 };

export const cherryTree = tree(CHERRY_LEAVES, CHERRY_SIZE, { shades: CHERRY_BARK, marks: "across" });
export const oakTree = tree(OAK_LEAVES, OAK_SIZE, { shades: OAK_BARK, marks: "upright" });
export const mapleTree = tree(MAPLE_LEAVES, MAPLE_SIZE, { shades: MAPLE_BARK, marks: "upright" });

function tree(leavesBySeason: Record<Season, LeafShades[] | null>, size: TreeSize, bark: Bark): PropBuilder {
    return (stage) => {
        const { height, canopyWidth, canopyHeight, trunk: thickness } = size;
        const colors = leavesBySeason[stage.season];
        const crown = { width: canopyWidth, height: canopyHeight };
        const frame = { height, thickness, crown, isSnowy: SEASONS[stage.season].isSnowy, isBare: colors === null };
        const trunks = Array.from({ length: TRUNK_SHAPES }, (_, seed) => branchingTrunkTexture(bark, frame, seed));
        const shapes = Array.from({ length: SHAPES_PER_COLOR }, (_, index) => index + 1);
        const canopies = shapes.flatMap((seed) => (colors ?? []).map((leaves) => leafyCanopyTextures(leaves, seed, size)));
        const shed = createShedding(stage, colors ?? []);
        return ({ x, y: baseY }, seed) => {
            stage.castRoundShadow(x + 7, baseY - 1, canopyWidth * 0.36, 8);
            const trunk = stage.place(trunks[seed % TRUNK_SHAPES], x, baseY, 1);
            const leaves = (canopies[seed % canopies.length] ?? []).map((texture, index) => {
                const layer = stage.place(texture, x, baseY);
                layer.anchor.y = height / canopyHeight;
                layer.zIndex = baseY + 0.1 + index * 0.01;
                return layer;
            });
            swayFoliage(stage, [trunk], x, baseY, GUST.treeLean, 0);
            swayFoliage(stage, leaves, x, baseY, GUST.treeLean);
            const cover = { x, baseY, width: canopyWidth, height };
            fadeWhenHidingPlayer(stage, { sprites: [trunk], ...cover, fadesTo: TREE_FADE.trunk });
            fadeWhenHidingPlayer(stage, { sprites: leaves, ...cover, fadesTo: TREE_FADE.leaves });
            if (colors) shed({ x, baseY, halfWidth: canopyWidth * 0.38, lowest: height - canopyHeight, highest: height - 14 });
        };
    };
}

function leafyCanopyTextures(leaves: LeafShades, seed: number, { canopyWidth, canopyHeight }: TreeSize): Texture[] {
    const clumps = growClumps(leaves, seed, {
        x: canopyWidth / 2,
        y: canopyHeight / 2,
        radiusX: canopyWidth / 2 - 2,
        radiusY: canopyHeight / 2 - 2,
        clumps: CLUMPS,
    });
    const perLayer = Math.ceil(CLUMPS / CANOPY_LAYERS);
    return Array.from({ length: CANOPY_LAYERS }, (_, layer) =>
        brushTexture(canopyWidth, canopyHeight, (brush) => paintClumps(brush, clumps.slice(layer * perLayer, (layer + 1) * perLayer))),
    );
}
