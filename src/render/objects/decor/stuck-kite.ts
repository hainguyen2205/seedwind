import type { Texture } from "pixi.js";
import { brushTexture, line, shape } from "../../art/brush";
import type { Point } from "../../art/brush";
import { KITE, WOOD } from "../../tokens/materials";
import { GUST } from "../../tokens/motion";
import { HEIGHT } from "../../tokens/scale";
import type { PropBuilder } from "../shared/prop";
import { createGustMeter } from "../shared/wind";

const KITE_SIZE = { width: 26, height: 30 };
const TAIL_SIZE = { width: 14, height: 34 };
const TILT = 0.42;

export const stuckKite: PropBuilder = (stage) => {
    const kite = kiteTexture();
    const tail = tailTexture();
    return ({ x, y }) => {
        const caughtAt = y - HEIGHT.oak * 0.52;
        const tailSprite = stage.place(tail, x - 5, y);
        tailSprite.anchor.set(0.5, 0);
        tailSprite.y = caughtAt - 2;
        const kiteSprite = stage.place(kite, x, y);
        kiteSprite.y = caughtAt;
        kiteSprite.rotation = TILT;
        for (const sprite of [tailSprite, kiteSprite]) sprite.zIndex = y + 0.3;
        const gustAt = createGustMeter(x, y);
        stage.animate(({ seconds }) => {
            tailSprite.skew.x = gustAt(seconds) * GUST.lean;
        });
    };
};

function kiteTexture(): Texture {
    const top: Point = [13, 1];
    const right: Point = [25, 11];
    const bottom: Point = [13, 29];
    const left: Point = [1, 11];
    const middle: Point = [13, 11];
    return brushTexture(KITE_SIZE.width, KITE_SIZE.height, (brush) => {
        shape(brush, [top, right, bottom, left], KITE.gold, WOOD.outline, 0.9);
        shape(brush, [top, right, middle], KITE.rose);
        shape(brush, [left, middle, bottom], KITE.sky);
        shape(brush, [middle, right, bottom], KITE.cream);
        line(brush, [top, bottom], 0.7, WOOD.outline);
        line(brush, [left, right], 0.7, WOOD.outline);
    });
}

function tailTexture(): Texture {
    const string: Point[] = [[7, 0], [9.6, 8], [4.6, 16], [9, 24], [6, 32]];
    return brushTexture(TAIL_SIZE.width, TAIL_SIZE.height, (brush) => {
        line(brush, string, 0.6, WOOD.outline);
        string.slice(1).forEach(([x, y], index) => {
            const color = [KITE.rose, KITE.cream, KITE.sky, KITE.gold][index];
            shape(brush, [[x, y], [x - 3.4, y - 1.8], [x - 3.2, y + 1.8]], color, WOOD.outline, 0.35);
            shape(brush, [[x, y], [x + 3.4, y - 1.8], [x + 3.2, y + 1.8]], color, WOOD.outline, 0.35);
        });
    });
}
