import type { Texture } from "pixi.js";
import { brushTexture, dab, line } from "../../art/brush";
import type { Brush, Point } from "../../art/brush";
import { SHELLS } from "../../tokens/ground";
import { DRIFTWOOD, FISHING, GLASS } from "../../tokens/materials";
import { GUST } from "../../tokens/motion";
import type { PropBuilder } from "../shared/prop";
import { createGustMeter } from "../shared/wind";

const FRAME = { width: 92, height: 60 };
const CHIME = { width: 9, height: 32 };
const CHIMES = 9;
const VARIANTS = 4;

export const shellChimes: PropBuilder = (stage) => {
    const frame = stage.withSnow(frameTexture(), 1);
    const chimes = Array.from({ length: VARIANTS }, (_, variant) => chimeTexture(variant));
    return ({ x, y }) => {
        stage.castRoundShadow(x - FRAME.width / 2 + 9, y - 1, 6, 2.5);
        stage.castRoundShadow(x + FRAME.width / 2 - 8, y - 1, 6, 2.5);
        stage.place(frame, x, y, 1);
        for (let index = 0; index < CHIMES; index++) {
            const chimeX = x - FRAME.width / 2 + 15 + index * 7.8;
            const chime = stage.place(chimes[(index * 3) % VARIANTS], chimeX, y);
            chime.anchor.set(0.5, 0);
            chime.y = y - FRAME.height + 10;
            const gust = createGustMeter(chimeX * 2, y);
            stage.animate(({ wind }) => {
                chime.rotation = -gust.push(wind) * GUST.lean;
            });
        }
    };
};

const frameTexture = () =>
    brushTexture(FRAME.width, FRAME.height, (brush) => {
        paintPole(brush, [[8, 58], [10, 30], [6, 5]]);
        paintPole(brush, [[84, 58], [82, 32], [87, 6]]);
        paintPole(brush, [[2, 12], [34, 7], [62, 9], [90, 13]]);
    });

function paintPole(brush: Brush, points: Point[]): void {
    line(brush, points, 5, DRIFTWOOD.outline);
    line(brush, points, 3.6, DRIFTWOOD.base);
    line(brush, points.map(([x, y]): Point => [x - 0.8, y]), 1, DRIFTWOOD.light);
}

function chimeTexture(variant: number): Texture {
    const length = 14 + variant * 4;
    const middle = CHIME.width / 2;
    return brushTexture(CHIME.width, CHIME.height, (brush) => {
        line(brush, [[middle, 0], [middle, length]], 0.7, FISHING.rope);
        [length * 0.52, length].forEach((y, index) => {
            if ((variant + index) % 4 === 3) {
                dab(brush, middle, y, 2, 2.8, GLASS.dark);
                dab(brush, middle - 0.2, y - 0.2, 1.5, 2.2, GLASS.light);
                return;
            }
            const { shade, base } = SHELLS[(variant + index) % SHELLS.length];
            dab(brush, middle, y, 3.1, 2.8, shade);
            dab(brush, middle, y - 0.3, 2.6, 2.3, base);
            for (const spread of [-0.5, 0, 0.5]) line(brush, [[middle, y - 2], [middle + spread * 3.4, y + 1.6]], 0.4, shade);
        });
    });
}
