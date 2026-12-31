import type { Texture } from "pixi.js";
import type { Brush } from "../../art/brush";
import { brushTexture, dab, line, shape, sideLight } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { SANDSTONE } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { SPIRIT_COLORS } from "../../tokens/spirits";
import type { Spirit } from "../../tokens/spirits";
import type { PropBuilder } from "../shared/prop";
import { fadeWhenHidingPlayer } from "../shared/cover";
import { paintSpirit, SPIRIT_BOX } from "../shared/spirit";

const SIZE = { width: 30, height: HEIGHT.windPillar };
const MIDDLE = SIZE.width / 2;
const STATUE_SIZE = 25;
const SHAFT = { top: STATUE_SIZE + 3, bottom: SIZE.height - 8, topHalf: 6, bottomHalf: 7.4 };
const ROPE_SCARS = [SHAFT.bottom - 6.4, SHAFT.bottom - 3.6];

export function windPillar(spirit: Spirit): PropBuilder {
    return (stage) => {
        const texture = stage.withSnow(pillarTexture(spirit), 1);
        return ({ x, y }) => {
            stage.castRoundShadow(x + 1, y - 1, SIZE.width * 0.45, 3);
            const pillar = stage.place(texture, x, y, 1);
            fadeWhenHidingPlayer(stage, { sprites: [pillar], x, baseY: y, ...SIZE });
        };
    };
}

function pillarTexture(spirit: Spirit): Texture {
    return brushTexture(SIZE.width, SIZE.height, (brush) => {
        paintBlock(brush, SHAFT.bottom + 3.6, SIZE.height - 0.6, 13);
        paintBlock(brush, SHAFT.bottom - 1, SHAFT.bottom + 4, 10);
        paintShaft(brush, spirit);
        paintBlock(brush, SHAFT.top - 3.6, SHAFT.top + 1, 9.4);
        const stone = sideLight(brush, 2, SPIRIT_BOX - 2, [SANDSTONE.light, SANDSTONE.base, SANDSTONE.dark]);
        const statue = { fill: stone, outline: SANDSTONE.outline, outlineWidth: 1.5 };
        paintSpirit(brush, spirit, MIDDLE - STATUE_SIZE / 2, 0.8, { width: STATUE_SIZE, height: STATUE_SIZE }, statue);
    });
}

function paintBlock(brush: Brush, top: number, bottom: number, half: number): void {
    const face = sideLight(brush, MIDDLE - half, MIDDLE + half, [SANDSTONE.light, SANDSTONE.base, SANDSTONE.deep]);
    shape(brush, [[MIDDLE - half, top], [MIDDLE + half, top], [MIDDLE + half, bottom], [MIDDLE - half, bottom]], face, SANDSTONE.outline);
    line(brush, [[MIDDLE - half + 0.8, top + 0.8], [MIDDLE + half - 0.8, top + 0.8]], 0.8, SANDSTONE.light);
}

function paintShaft(brush: Brush, spirit: Spirit): void {
    const { top, bottom, topHalf, bottomHalf } = SHAFT;
    const face = sideLight(brush, MIDDLE - bottomHalf, MIDDLE + bottomHalf, [SANDSTONE.light, SANDSTONE.base, SANDSTONE.deep]);
    shape(brush, [[MIDDLE - topHalf, top], [MIDDLE + topHalf, top], [MIDDLE + bottomHalf, bottom], [MIDDLE - bottomHalf, bottom]], face, SANDSTONE.outline);
    const gemY = top + 8.5;
    const { light, base, dark } = SPIRIT_COLORS[spirit];
    dab(brush, MIDDLE, gemY, 4.4, 4.4, SANDSTONE.outline);
    dab(brush, MIDDLE, gemY, 3.6, 3.6, dark);
    dab(brush, MIDDLE - 0.2, gemY - 0.2, 2.9, 2.9, base);
    dab(brush, MIDDLE - 1, gemY - 1.1, 1.1, 0.8, light, -0.6);
    paintSwirl(brush, gemY + 8);
    for (const y of ROPE_SCARS) {
        line(brush, [[MIDDLE - 7, y], [MIDDLE, y + 0.9], [MIDDLE + 7, y]], 1.3, SANDSTONE.outline);
        line(brush, [[MIDDLE - 6.6, y + 1.1], [MIDDLE, y + 2], [MIDDLE + 6.4, y + 1.1]], 0.5, SANDSTONE.light);
    }
}

function paintSwirl(brush: Brush, y: number): void {
    brush.strokeStyle = SANDSTONE.outline;
    brush.lineWidth = OUTLINE.object;
    brush.beginPath();
    brush.moveTo(MIDDLE - 5, y + 1.4);
    brush.bezierCurveTo(MIDDLE - 2, y - 2.6, MIDDLE + 5, y - 2.4, MIDDLE + 3.8, y + 0.4);
    brush.bezierCurveTo(MIDDLE + 3, y + 2, MIDDLE + 0.6, y + 1, MIDDLE + 1.8, y - 0.2);
    brush.stroke();
}
