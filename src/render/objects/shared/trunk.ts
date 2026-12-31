import type { Texture } from "pixi.js";
import { brushTexture, line, sideLight } from "../../art/brush";
import type { Brush } from "../../art/brush";
import { OUTLINE } from "../../tokens/detail";
import { BARK } from "../../tokens/materials";

export function trunkTexture(thickness: number, height: number): Texture {
    const width = thickness * 2.6;
    return brushTexture(width, height, (brush) => paintTrunk(brush, width / 2, thickness / 2, height));
}

function paintTrunk(brush: Brush, center: number, half: number, height: number): void {
    const foot = height - 2.4;
    brush.beginPath();
    brush.moveTo(center - half, 0);
    brush.quadraticCurveTo(center - half * 0.9, foot - 6, center - half * 2, foot);
    brush.quadraticCurveTo(center - half * 1.1, foot + 0.4, center - half * 0.6, foot + 1.6);
    brush.quadraticCurveTo(center, foot, center + half * 0.7, foot + 1.8);
    brush.quadraticCurveTo(center + half * 1.1, foot + 0.4, center + half * 2, foot - 0.2);
    brush.quadraticCurveTo(center + half * 0.9, foot - 6, center + half, 0);
    brush.closePath();
    brush.fillStyle = sideLight(brush, center - half * 1.2, center + half * 1.2, [BARK.light, BARK.base, BARK.dark]);
    brush.fill();
    brush.lineWidth = OUTLINE.object;
    brush.strokeStyle = BARK.outline;
    brush.stroke();
    brush.globalAlpha = 0.55;
    for (const [side, top, length] of [[-0.45, 0.35, 0.3], [0.05, 0.5, 0.36], [0.5, 0.3, 0.4], [-0.1, 0.12, 0.2]]) {
        const x = center + side * half;
        line(brush, [[x, height * top], [x + 0.3, height * (top + length / 2)], [x + side, height * (top + length)]], 0.6, BARK.outline);
    }
    const underLeaves = brush.createLinearGradient(0, 0, 0, height * 0.6);
    underLeaves.addColorStop(0, BARK.outline);
    underLeaves.addColorStop(1, `${BARK.outline}00`);
    brush.globalCompositeOperation = "source-atop";
    brush.fillStyle = underLeaves;
    brush.fillRect(0, 0, center * 2, height);
}
