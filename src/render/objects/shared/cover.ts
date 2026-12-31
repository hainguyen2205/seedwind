import type { Sprite } from "pixi.js";
import type { Stage } from "./stage";

const HIDDEN_PLAYER_ALPHA = 0.5;
const FADE_SPEED = 10;

interface Cover {
    sprites: Sprite[];
    x: number;
    baseY: number;
    width: number;
    height: number;
    fadesTo?: number;
}

export function fadeWhenHidingPlayer(stage: Stage, { sprites, x, baseY, width, height, fadesTo = HIDDEN_PLAYER_ALPHA }: Cover): void {
    stage.animate(({ player, dt }) => {
        const isPlayerHidden =
            player.y < baseY && player.y > baseY - height + 8 && Math.abs(player.x - x) < width / 2 - 2;
        const easing = 1 - Math.exp(-FADE_SPEED * dt);
        for (const sprite of sprites) {
            sprite.alpha += ((isPlayerHidden ? fadesTo : 1) - sprite.alpha) * easing;
        }
    });
}
