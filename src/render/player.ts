import { Container, Graphics } from "pixi.js";
import type { Direction, PlayerState } from "../core/types";

const FACING_MARK_POSITION: Record<Direction, { x: number; y: number }> = {
    len: { x: 0, y: -14 },
    xuong: { x: 0, y: -2 },
    trai: { x: -6, y: -8 },
    phai: { x: 6, y: -8 },
};

export function createPlayerView() {
    const container = new Container();
    const body = new Graphics().rect(-8, -16, 16, 16).fill("#ffcc33");
    const facingMark = new Graphics().rect(-2, -2, 4, 4).fill("#6b4423");
    container.addChild(body, facingMark);

    function update(player: PlayerState): void {
        container.position.set(player.x, player.y);
        facingMark.position.copyFrom(FACING_MARK_POSITION[player.facing]);
    }

    return { container, update };
}
