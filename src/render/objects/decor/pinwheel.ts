import type { Texture } from "pixi.js";
import { brushTexture, dab, line, shape } from "../../art/brush";
import { BRASS, PINWHEELS, WOOD } from "../../tokens/materials";
import { PINWHEEL } from "../../tokens/motion";
import { HEIGHT } from "../../tokens/scale";
import type { PropBuilder } from "../shared/prop";
import { createGustMeter } from "../shared/wind";

const WHEEL_SIZE = 16;
const POLE_WIDTH = 4;

export const pinwheel: PropBuilder = (stage) => {
    const pole = poleTexture();
    const wheels = PINWHEELS.map(wheelTexture);
    return ({ x, y }, seed) => {
        stage.castRoundShadow(x + 1, y - 1, 4, 2);
        stage.place(pole, x, y);
        const wheel = stage.place(wheels[seed % wheels.length], x, y);
        wheel.anchor.set(0.5);
        wheel.y = y - HEIGHT.pinwheel + 1;
        const gust = createGustMeter(x, y);
        wheel.rotation = seed;
        stage.animate(({ wind, dt }) => {
            wheel.rotation += (PINWHEEL.idleSpeed * Math.min(1, wind.strength) + gust.power(wind) * PINWHEEL.gustSpeed) * dt;
        });
    };
};

function poleTexture(): Texture {
    return brushTexture(POLE_WIDTH, HEIGHT.pinwheel, (brush) => {
        line(brush, [[POLE_WIDTH / 2, 1], [POLE_WIDTH / 2, HEIGHT.pinwheel - 0.8]], 1.8, WOOD.outline);
        line(brush, [[POLE_WIDTH / 2 - 0.15, 1], [POLE_WIDTH / 2 - 0.15, HEIGHT.pinwheel - 1]], 0.9, WOOD.light);
    });
}

function wheelTexture({ light, dark }: (typeof PINWHEELS)[number]): Texture {
    const middle = WHEEL_SIZE / 2;
    return brushTexture(WHEEL_SIZE, WHEEL_SIZE, (brush) => {
        brush.translate(middle, middle);
        for (let sail = 0; sail < 4; sail++) {
            shape(brush, [[0, 0], [0, -7], [5.4, -5.4]], light, dark, 0.4);
            shape(brush, [[0, 0], [5.4, -5.4], [3.6, -1.6]], dark);
            brush.rotate(Math.PI / 2);
        }
        dab(brush, 0, 0, 1.3, 1.3, WOOD.outline);
        dab(brush, -0.15, -0.15, 0.85, 0.85, BRASS);
    });
}
