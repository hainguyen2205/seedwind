import { Container, Graphics, Sprite } from "pixi.js";
import type { Direction, PlayerState } from "../core/types";
import { createFarmerFrames } from "./art/farmer";
import type { FarmerFrames } from "./art/farmer";

const PIXELS_PER_WALK_FRAME = 9;
const SECONDS_PER_IDLE_FRAME = 0.55;

export function createPlayerView(player: PlayerState) {
    const side = createFarmerFrames("side");
    const frames: Record<Direction, FarmerFrames> = {
        up: createFarmerFrames("back"),
        down: createFarmerFrames("front"),
        left: side,
        right: side,
    };

    const container = new Container();
    const shadow = new Graphics().ellipse(0, -1, 7, 2.5).fill({ color: "#1D3B1A", alpha: 0.3 });
    const body = new Sprite(frames.down.idle[0]);
    body.anchor.set(0.5, 1);
    container.addChild(shadow, body);

    const previous = { x: player.x, y: player.y };
    let walkedPixels = 0;
    let idleSeconds = 0;
    let walkFrame = 1;

    function update(player: PlayerState, dt: number): { stepped: boolean } {
        const moved = Math.hypot(player.x - previous.x, player.y - previous.y);
        previous.x = player.x;
        previous.y = player.y;

        let stepped = false;
        const facing = frames[player.facing];
        if (moved > 0) {
            idleSeconds = 0;
            walkedPixels += moved;
            const nextFrame = Math.floor(walkedPixels / PIXELS_PER_WALK_FRAME) % facing.walk.length;
            stepped = nextFrame !== walkFrame && nextFrame % 2 === 0;
            walkFrame = nextFrame;
            body.texture = facing.walk[walkFrame];
        } else {
            walkedPixels = 0;
            walkFrame = 1;
            idleSeconds += dt;
            body.texture = facing.idle[Math.floor(idleSeconds / SECONDS_PER_IDLE_FRAME) % facing.idle.length];
        }

        body.scale.x = player.facing === "left" ? -1 : 1;
        container.position.set(player.x, player.y);
        container.zIndex = player.y;
        return { stepped };
    }

    return { container, update };
}
