import type { Texture } from "pixi.js";
import type { PixelPoint } from "../../../core/types";
import { brushTexture, curve, dab, line, ring } from "../../art/brush";
import type { Brush, CurveStep } from "../../art/brush";
import { hash } from "../../art/random";
import { SUN_FISH } from "../../tokens/coast";
import { GROUND_COLORS } from "../../tokens/ground";
import { SUN_LEAP } from "../../tokens/motion";
import { paintSpirit, SPIRIT_BOX } from "../shared/spirit";
import type { Stage } from "../shared/stage";
import { leapPose } from "./leaping";

const GLOW = 190;
const BODY = 96;
const SPARKS = 11;
const SPLASH = { width: 80, height: 40 };
const FIN_LINES: CurveStep[][] = [
    [[9.4, 10.4], [12.6, 5.6, 17.4, 2.4]],
    [[10.4, 11.2], [13.8, 7.6, 16.8, 4.6]],
    [[11.2, 11.8], [13.6, 9.6, 15.4, 7.6]],
    [[10.6, 17.6], [12.4, 20, 15, 21.8]],
    [[11.8, 17], [13.4, 18.6, 15.2, 20.2]],
    [[18, 14.6], [20.4, 12.4, 22, 10.4]],
    [[18, 14.8], [20.4, 16.8, 21.8, 18.8]],
];

export function addSunFish(stage: Stage, water: PixelPoint): void {
    const fish = stage.place(sunFishTexture(), water.x, water.y);
    fish.anchor.set(0.5);
    const sparkTexture = brushTexture(8, 8, (brush) => dab(brush, 4, 4, 3.4, 3.4, SUN_FISH.light));
    const sparks = Array.from({ length: SPARKS }, () => stage.place(sparkTexture, water.x, water.y));
    const splash = stage.place(splashTexture(GROUND_COLORS[stage.season].water.foam), water.x, water.y, 12);
    for (const sprite of [fish, splash, ...sparks]) {
        sprite.zIndex = water.y + 2;
        sprite.visible = false;
    }

    stage.animate(({ seconds }) => {
        const pose = leapPose(seconds, SUN_LEAP);
        fish.visible = pose !== undefined;
        if (pose) {
            fish.position.set(water.x + pose.x, water.y + pose.y);
            fish.rotation = pose.angle;
            fish.alpha = Math.min(1, Math.sin(pose.along * Math.PI) * 3);
        }
        sparks.forEach((spark, index) => {
            const behind = leapPose((seconds % SUN_LEAP.every) - (index + 5) * 0.045, SUN_LEAP);
            spark.visible = behind !== undefined && behind.along > 0;
            if (!behind) return;
            spark.position.set(water.x + behind.x, water.y + behind.y + index * 0.5);
            spark.scale.set(1.2 - index * 0.09);
            spark.alpha = Math.sin(behind.along * Math.PI) * (1 - index / SPARKS);
        });
        const landed = (seconds % SUN_LEAP.every) - SUN_LEAP.lasts;
        const spread = landed < 0 ? landed / SUN_LEAP.lasts + 1 : landed;
        splash.visible = spread < 0.7;
        splash.x = water.x + (landed < 0 ? SUN_LEAP.reach : -SUN_LEAP.reach);
        splash.scale.set(0.5 + spread * 0.7);
        splash.alpha = 1 - spread / 0.7;
    });
}

function sunFishTexture(): Texture {
    const { core, light, base, dark, outline, eye, glow } = SUN_FISH;
    return brushTexture(GLOW, GLOW, (brush) => {
        const middle = GLOW / 2;
        const halo = brush.createRadialGradient(middle, middle, 4, middle, middle, middle);
        halo.addColorStop(0, glow);
        halo.addColorStop(0.35, `${glow}88`);
        halo.addColorStop(1, `${glow}00`);
        brush.fillStyle = halo;
        brush.fillRect(0, 0, GLOW, GLOW);
        brush.translate(middle, middle);
        const sunlight = brush.createLinearGradient(-SPIRIT_BOX / 2, -9, SPIRIT_BOX / 2, 9);
        sunlight.addColorStop(0, core);
        sunlight.addColorStop(0.4, light);
        sunlight.addColorStop(0.8, base);
        sunlight.addColorStop(1, dark);
        brush.shadowColor = glow;
        brush.shadowBlur = 26;
        brush.scale(BODY / SPIRIT_BOX, BODY / SPIRIT_BOX);
        brush.translate(-SPIRIT_BOX / 2, -SPIRIT_BOX / 2);
        paintSpirit(brush, "fish", 0, 0, { width: SPIRIT_BOX, height: SPIRIT_BOX }, { fill: base, outline, outlineWidth: 0.4 });
        brush.shadowBlur = 0;
        paintSpirit(brush, "fish", 0, 0, { width: SPIRIT_BOX, height: SPIRIT_BOX }, { fill: sunlight, outline: "transparent", outlineWidth: 0 });
        dab(brush, 11.4, 16.4, 2.6, 1.2, base, 0.15);
        for (const fin of FIN_LINES) curve(brush, fin, 0.26, outline);
        curve(brush, [[7.4, 11.6], [8.6, 14, 7.2, 16]], 0.3, outline);
        paintScales(brush, core);
        dab(brush, 5.4, 13, 0.95, 0.95, eye);
        dab(brush, 5.1, 12.6, 0.36, 0.36, core);
    });
}

function paintScales(brush: Brush, color: string): void {
    for (const [x, y] of [[10, 13], [12, 12.9], [14, 13.7], [11, 14.6], [13, 14.8]]) curve(brush, [[x, y - 0.6], [x + 0.8, y, x, y + 0.6]], 0.3, color);
}

export function splashTexture(foam: string): Texture {
    const { width, height } = SPLASH;
    return brushTexture(width, height, (brush) => {
        for (const [radiusX, radiusY] of [[36, 9], [25, 6], [13, 3.4]]) ring(brush, width / 2, height - 12, radiusX, radiusY, 1.4, foam);
        for (let index = 0; index < 15; index++) {
            const angle = (index / 14 - 0.5) * 2.4;
            const length = 8 + hash(index, 3) * 9;
            const x = width / 2 + Math.sin(angle) * 8;
            const y = height - 12;
            line(brush, [[x, y], [x + Math.sin(angle) * length, y - 1 - Math.cos(angle) * length]], 1.6, foam);
        }
    });
}
