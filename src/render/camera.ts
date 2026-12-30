import type { Container } from "pixi.js";
import type { PlayerState } from "../core/types";

const FOLLOW_SPEED = 7;

interface Size {
    width: number;
    height: number;
}

export function createCamera(world: Container, map: Size, player: PlayerState) {
    const focus = { x: player.x, y: player.y };

    function update(player: PlayerState, screen: Size, dt: number): void {
        const easing = 1 - Math.exp(-FOLLOW_SPEED * dt);
        focus.x += (player.x - focus.x) * easing;
        focus.y += (player.y - focus.y) * easing;
        world.position.set(
            scrollOffset(focus.x * world.scale.x, screen.width, map.width * world.scale.x),
            scrollOffset(focus.y * world.scale.y, screen.height, map.height * world.scale.y),
        );
    }

    return { update };
}

function scrollOffset(focus: number, screenLength: number, mapLength: number): number {
    if (mapLength <= screenLength) return Math.round((screenLength - mapLength) / 2);
    return Math.round(Math.min(0, Math.max(screenLength - mapLength, screenLength / 2 - focus)));
}
