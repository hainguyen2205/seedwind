import { Container, Sprite } from "pixi.js";
import { curvePoints } from "../../core/grid";
import { curveThrough } from "../../core/shapes";
import type { CurveDef } from "../../core/types";
import { paintTexture } from "../art/pixels";
import { WATER_GLINT } from "../tokens/light";
import { CURRENT } from "../tokens/motion";

export function createCurrent(stream: CurveDef) {
    const container = new Container();
    const curve = curveThrough(curvePoints(stream));
    const texture = paintTexture(1, 9, (painter) => painter.rect(0, 0, 1, 9, WATER_GLINT.color));
    const ripples = Array.from({ length: Math.round(curve.length / CURRENT.pointsPerRipple) }, (_, index) => {
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        container.addChild(sprite);
        return { sprite, start: index * CURRENT.pointsPerRipple, side: (((index * 7) % 5) / 4 - 0.5) * stream.width * 7 };
    });

    function update(seconds: number): void {
        for (const { sprite, start, side } of ripples) {
            const position = (start + seconds * CURRENT.speed) % (curve.length - 1);
            const index = Math.floor(position);
            const from = curve[index];
            const to = curve[index + 1];
            const along = position - index;
            sprite.position.set(from.x + (to.x - from.x) * along + side, from.y + (to.y - from.y) * along);
            sprite.rotation = Math.atan2(to.y - from.y, to.x - from.x) - Math.PI / 2;
            sprite.alpha = WATER_GLINT.alpha * (0.45 + 0.3 * Math.sin(position * 1.3 + side));
        }
    }

    return { container, update };
}
