import type { Texture } from "pixi.js";
import { brushTexture, curvedShape, dab, line } from "../../art/brush";
import { BRASS, CLOTH, KITE, SOOT, WOOD } from "../../tokens/materials";
import { GUST, WINDSOCK } from "../../tokens/motion";
import type { PropBuilder } from "../shared/prop";
import { createGustMeter } from "../shared/wind";

const POLE = { width: 6, height: 60 };
const FISH = { width: 38, height: 30 };
const COLORS = [KITE.sky, KITE.gold, KITE.rose];

export const windsock: PropBuilder = (stage) => {
    const pole = poleTexture();
    const fishes = COLORS.map(fishTexture);
    return ({ x, y }, seed) => {
        stage.castRoundShadow(x, y - 1, 4, 2);
        stage.place(pole, x, y, 1);
        const fish = stage.place(fishes[seed % fishes.length], x, y);
        fish.anchor.set(1, 0.42);
        fish.position.set(x, y - POLE.height + 8);
        fish.zIndex = y + 0.2;
        const gust = createGustMeter(x, y);
        stage.animate(({ wind, seconds }) => {
            const side = wind.x > 0 ? -1 : 1;
            const lift = Math.min(0, WINDSOCK.hanging + wind.strength * WINDSOCK.liftPerStrength);
            const swing = gust.power(wind) * WINDSOCK.gustSwing + Math.sin(seconds * 1.6 + x) * GUST.treeLean;
            fish.scale.x = side * (wind.x === 0 ? WINDSOCK.seenEndOn : 1);
            fish.rotation = side * Math.min(WINDSOCK.highest, lift + swing);
        });
    };
};

const poleTexture = () =>
    brushTexture(POLE.width, POLE.height, (brush) => {
        line(brush, [[3, 4], [3, POLE.height - 1]], 3, WOOD.outline);
        line(brush, [[3, 4], [3, POLE.height - 1]], 1.9, WOOD.base);
        dab(brush, 3, 3, 2, 2, BRASS);
    });

function fishTexture(color: string): Texture {
    return brushTexture(FISH.width, FISH.height, (brush) => {
        curvedShape(brush, [[37, 8], [22, 5, 9, 11], [4, 7], [5.6, 13], [3, 19], [9, 16], [22, 21, 37, 18]], color, WOOD.outline, 0.8);
        curvedShape(brush, [[28, 7], [22, 1, 14, 1], [18, 4, 20, 8]], CLOTH.light, WOOD.outline, 0.8);
        curvedShape(brush, [[28, 19], [24, 26, 17, 27], [20, 23, 21, 18]], CLOTH.light, WOOD.outline, 0.8);
        dab(brush, 33, 11.6, 1.7, 1.7, CLOTH.light);
        dab(brush, 33.3, 11.6, 0.8, 0.8, SOOT);
        for (const x of [27, 22, 17]) line(brush, [[x, 8.5], [x - 1.6, 13], [x, 17.4]], 0.6, CLOTH.light);
    });
}
