import type { Direction, PlayerState } from "./types";

export const PLAYER_SPEED = 80;
export const FOOT_BOX = { width: 10, height: 6 };

export interface MoveInput {
    x: -1 | 0 | 1;
    y: -1 | 0 | 1;
}

export function movePlayer(player: PlayerState, input: MoveInput, dt: number): void {
    const directions = pressedDirections(input);
    if (directions.length === 0) return;

    const distance = (PLAYER_SPEED * dt) / Math.hypot(input.x, input.y);
    player.x += input.x * distance;
    player.y += input.y * distance;

    if (!directions.includes(player.facing)) player.facing = directions[0];
}

function pressedDirections(input: MoveInput): Direction[] {
    const directions: Direction[] = [];
    if (input.x < 0) directions.push("trai");
    if (input.x > 0) directions.push("phai");
    if (input.y < 0) directions.push("len");
    if (input.y > 0) directions.push("xuong");
    return directions;
}
