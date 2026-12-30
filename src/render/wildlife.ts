import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../data/areas";
import type { AreaDef } from "../data/areas";
import type { Drifting } from "../data/seasons";
import { lilyPadTexture } from "./art/nature";
import { paintTexture, spriteTexture } from "./art/pixels";
import { between } from "./effects";

const GLINT_COUNT = 16;
const BUTTERFLY_COLORS = ["#FFFFFF", "#FFD86B", "#9AD3EA", "#F2A7C3"];
const BUTTERFLY_FRAMES = [
    ["ww.ww", "wwbww", ".wbw.", "w.b.w"],
    [".w.w.", ".wbw.", "..b..", "..b.."],
];
const DUCK_ROWS = [
    "......ooo.....",
    ".....owwwo....",
    ".....owewyy...",
    ".....owwwo....",
    "oo..oowwwo....",
    "owoowwwwwwo...",
    "owwwwwWWwwo...",
    ".owwwWWwwwo...",
    "..oooooooo....",
];

export function createPondLife(area: AreaDef, isFrozen: boolean) {
    const container = new Container();
    const left = area.pond.column * TILE_SIZE;
    const top = area.pond.row * TILE_SIZE;
    const width = area.pond.columns * TILE_SIZE;
    const height = area.pond.rows * TILE_SIZE;
    const centerX = left + width / 2;
    const centerY = top + height / 2 + 4;

    const glintTexture = paintTexture(6, 1, (painter) => painter.rect(0, 0, 6, 1, "#D6F1FA"));
    const glints = Array.from({ length: GLINT_COUNT }, (_, index) => {
        const sprite = new Sprite(glintTexture);
        const angle = index * 2.4;
        const reach = Math.sqrt((index + 0.5) / GLINT_COUNT) * 0.72;
        sprite.position.set(centerX + (Math.cos(angle) * reach * width) / 2, centerY + (Math.sin(angle) * reach * height) / 2);
        container.addChild(sprite);
        return { sprite, homeX: sprite.x, phase: index * 1.7 };
    });

    const padTexture = lilyPadTexture();
    const padSpots = isFrozen ? [] : [[24, 56], [35, 62], [84, 24], [88, 54]];
    for (const [x, y] of padSpots) {
        const pad = new Sprite(padTexture);
        pad.position.set(left + x, top + y);
        container.addChild(pad);
    }

    const duck = new Sprite(
        spriteTexture(DUCK_ROWS, { o: "#5B4A3F", w: "#FFFDF5", W: "#DDD5C4", e: "#2B1A12", y: "#F2A33D" }),
    );
    duck.anchor.set(0.5, 1);
    duck.visible = !isFrozen;
    container.addChild(duck);

    function update(seconds: number): void {
        for (const { sprite, homeX, phase } of glints) {
            sprite.alpha = Math.max(0, Math.sin(seconds * 1.3 + phase)) * 0.75;
            sprite.x = homeX + Math.sin(seconds * 0.5 + phase) * 3;
        }
        const swim = seconds * 0.28;
        duck.position.set(centerX + Math.cos(swim) * 27, centerY + 4 + Math.sin(swim) * 11 + Math.sin(seconds * 2.4) * 0.6);
        duck.scale.x = Math.sin(swim) > 0 ? -1 : 1;
    }

    return { container, update };
}

export function createAirLife(area: AreaDef, drifting: Drifting | null) {
    const container = new Container();
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;

    const petals = drifting ? scatter(drifting) : [];

    function scatter({ rows, palettes, count, fallSpeed, driftSpeed }: Drifting) {
        const textures = palettes.map((palette) => spriteTexture(rows, palette));
        return Array.from({ length: count }, (_, index) => {
            const sprite = new Sprite(textures[index % textures.length]);
            sprite.anchor.set(0.5);
            sprite.position.set(between(0, width), between(0, height));
            container.addChild(sprite);
            return { sprite, fallSpeed: between(...fallSpeed), driftSpeed: between(...driftSpeed), phase: between(0, 6) };
        });
    }

    const flock = new Container();
    container.addChild(flock);

    const butterflies = BUTTERFLY_COLORS.map((color, index) => {
        const frames = BUTTERFLY_FRAMES.map((rows) => spriteTexture(rows, { w: color, b: "#4A2F1E" }));
        const sprite = new Sprite(frames[0]);
        sprite.anchor.set(0.5);
        flock.addChild(sprite);
        const homes = [[12, 9], [22, 12], [31, 15], [7, 20]];
        return { sprite, frames, homeX: homes[index][0] * TILE_SIZE, homeY: homes[index][1] * TILE_SIZE, phase: index * 2 };
    });

    function update(seconds: number, dt: number, canButterfliesFly: boolean): void {
        flock.visible = canButterfliesFly;
        for (const petal of petals) {
            const sway = Math.sin(seconds * 1.6 + petal.phase);
            petal.sprite.x += (petal.driftSpeed + sway * 10) * dt;
            petal.sprite.y += petal.fallSpeed * dt;
            petal.sprite.rotation = sway * 0.9;
            if (petal.sprite.x > width) petal.sprite.x = 0;
            if (petal.sprite.y > height) petal.sprite.y = 0;
        }
        for (const butterfly of butterflies) {
            const time = seconds * 0.6 + butterfly.phase;
            butterfly.sprite.texture = butterfly.frames[Math.floor(seconds * 9 + butterfly.phase) % 2];
            butterfly.sprite.position.set(
                butterfly.homeX + Math.sin(time) * 34 + Math.sin(time * 2.7) * 8,
                butterfly.homeY + Math.sin(time * 1.4) * 18 + Math.sin(time * 5) * 3,
            );
        }
    }

    return { container, update };
}
