import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import { curvePoints } from "../../core/grid";
import { curveThrough } from "../../core/shapes";
import type { PixelPoint, Season, StreamDef } from "../../core/types";
import { SEASONS } from "../../data/seasons";
import { brushTexture, dab, line } from "../art/brush";
import { paintTexture } from "../art/pixels";
import { WATER_GLINT } from "../tokens/light";
import { CURRENT, FLOATING_LEAVES } from "../tokens/motion";
import { FLOATING_LEAF } from "../tokens/plants";

export function createCurrent(stream: StreamDef, season: Season) {
    const container = new Container();
    const curve = curveThrough(curvePoints(stream));
    const texture = paintTexture(1, 9, (painter) => painter.rect(0, 0, 1, 9, WATER_GLINT.color));
    const ripples = Array.from({ length: Math.round(curve.length / CURRENT.pointsPerRipple) }, (_, index) => {
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        container.addChild(sprite);
        return { sprite, start: index * CURRENT.pointsPerRipple, side: (((index * 7) % 5) / 4 - 0.5) * stream.width * 7 };
    });

    const leafTexture = floatingLeafTexture();
    const leafCount = stream.carriesLeaves && !SEASONS[season].isSnowy ? FLOATING_LEAVES.count : 0;
    const leaves = Array.from({ length: leafCount }, (_, index) => {
        const sprite = new Sprite(leafTexture);
        sprite.anchor.set(0.5);
        container.addChild(sprite);
        const start = ((index + (index % 3) * 0.24) / FLOATING_LEAVES.count) * curve.length;
        return { sprite, start, side: (((index * 5) % 7) / 6 - 0.5) * stream.width * 6 };
    });

    function update(seconds: number): void {
        for (const { sprite, start, side } of leaves) {
            const { x, y } = pointAlong(curve, start + seconds * CURRENT.speed * FLOATING_LEAVES.speed);
            sprite.position.set(x + side, y);
            sprite.rotation = start + Math.sin(seconds * FLOATING_LEAVES.turn + start) * 0.8;
        }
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

function pointAlong(curve: PixelPoint[], distance: number): PixelPoint {
    const position = distance % (curve.length - 1);
    const index = Math.floor(position);
    const from = curve[index];
    const to = curve[index + 1];
    const along = position - index;
    return { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

function floatingLeafTexture(): Texture {
    return brushTexture(7, 5, (brush) => {
        dab(brush, 3.5, 2.5, 3, 1.8, FLOATING_LEAF.outline);
        dab(brush, 3.4, 2.4, 2.5, 1.35, FLOATING_LEAF.base);
        line(brush, [[1.2, 2.5], [5.6, 2.4]], 0.4, FLOATING_LEAF.light);
    });
}
