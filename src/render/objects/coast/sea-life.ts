import type { Texture } from "pixi.js";
import { SEASONS } from "../../../data/seasons";
import { brushTexture, curvedShape, dab, line, shape } from "../../art/brush";
import { FLYING_FISH, GULL, TURTLE } from "../../tokens/coast";
import { FISH_LEAP, SWIM } from "../../tokens/motion";
import type { PropBuilder } from "../shared/prop";
import { simpleProp } from "../shared/prop";
import { paintSpirit } from "../shared/spirit";
import { leapPose } from "./leaping";

export const flyingFish: PropBuilder = (stage) => {
    if (SEASONS[stage.season].isSnowy) return () => undefined;
    const texture = flyingFishTexture();
    return ({ x, y }, seed) => {
        const fish = stage.place(texture, x, y);
        fish.anchor.set(0.5);
        stage.animate(({ seconds }) => {
            const pose = leapPose(seconds + seed * 2.7, FISH_LEAP);
            fish.visible = pose !== undefined;
            if (!pose) return;
            fish.position.set(x + pose.x, y + pose.y);
            fish.rotation = pose.angle;
            fish.alpha = Math.min(1, Math.sin(pose.along * Math.PI) * 3);
        });
    };
};

export const seaTurtle: PropBuilder = (stage) => {
    if (stage.season !== "summer") return () => undefined;
    const texture = turtleTexture();
    return ({ x, y }) => {
        const turtle = stage.place(texture, x, y);
        stage.animate(({ seconds }) => {
            const swim = seconds * SWIM.speed;
            turtle.position.set(x + Math.sin(swim) * SWIM.reach, y + Math.sin(swim * 2) * 3);
            turtle.scale.x = Math.cos(swim) >= 0 ? 1 : -1;
        });
    };
};

export const gull = simpleProp(0, () =>
    brushTexture(18, 17, (brush) => {
        const { feather, wing, outline, beak, eye } = GULL;
        for (const x of [8, 11]) line(brush, [[x, 12], [x, 16]], 0.9, beak);
        curvedShape(brush, [[4.6, 7], [6, 13, 12, 13], [16, 12, 17.4, 8.4], [12, 9, 9.4, 6.6]], feather, outline, 0.7);
        curvedShape(brush, [[8.4, 8.6], [11, 12, 17.2, 8.6], [13, 7.6, 8.4, 8.6]], wing, outline, 0.5);
        dab(brush, 6.6, 5, 3.3, 3, outline);
        dab(brush, 6.6, 5, 2.7, 2.4, feather);
        shape(brush, [[4.4, 4.6], [0.8, 5.8], [4.4, 6.2]], beak, outline, 0.4);
        dab(brush, 5.6, 4.5, 0.5, 0.5, eye);
    }),
);

function flyingFishTexture(): Texture {
    const { body, outline, drop } = FLYING_FISH;
    return brushTexture(30, 26, (brush) => {
        paintSpirit(brush, "fish", 5, 3, { width: 20, height: 20 }, { fill: body, outline, outlineWidth: 1.5 });
        for (const [x, y] of [[25, 18], [28, 21], [23, 22]]) dab(brush, x, y, 1, 1, drop);
    });
}

function turtleTexture(): Texture {
    const { outline, shell, plate, skin, fin } = TURTLE;
    return brushTexture(28, 18, (brush) => {
        for (const [x, y] of [[6, 5], [19, 5], [6, 14], [19, 14]]) dab(brush, x, y, 3.6, 1.9, fin);
        dab(brush, 23, 9.6, 2.8, 2.1, skin);
        dab(brush, 24, 9, 0.5, 0.5, outline);
        dab(brush, 12.6, 9.6, 8.4, 6.2, outline);
        dab(brush, 12.6, 9.2, 7.7, 5.5, shell);
        for (const [x, y] of [[12.6, 9], [8, 7], [17, 7], [8, 11.4], [17, 11.4]]) dab(brush, x, y, 2.3, 1.6, plate);
    });
}
