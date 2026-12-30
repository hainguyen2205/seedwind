import { overlaps } from "./collision";
import type { Box } from "./collision";
import type { Direction, PlayerState } from "./types";

export const PLAYER_SPEED = 80;
export const FOOT_BOX = { width: 10, height: 6 };

export interface MoveInput {
    x: -1 | 0 | 1;
    y: -1 | 0 | 1;
}

export function movePlayer(player: PlayerState, input: MoveInput, dt: number, obstacles: Box[]): void {
    const directions = pressedDirections(input);
    if (directions.length === 0) return;

    const distance = (PLAYER_SPEED * dt) / Math.hypot(input.x, input.y);
    const nextX = player.x + input.x * distance;
    if (!isBlocked(nextX, player.y, obstacles)) player.x = nextX;
    const nextY = player.y + input.y * distance;
    if (!isBlocked(player.x, nextY, obstacles)) player.y = nextY;

    if (!directions.includes(player.facing)) player.facing = directions[0];
}

function isBlocked(x: number, y: number, obstacles: Box[]): boolean {
    const feet = { x: x - FOOT_BOX.width / 2, y: y - FOOT_BOX.height, ...FOOT_BOX };
    return obstacles.some((obstacle) => overlaps(feet, obstacle));
}

function pressedDirections(input: MoveInput): Direction[] {
    const directions: Direction[] = [];
    if (input.x < 0) directions.push("left");
    if (input.x > 0) directions.push("right");
    if (input.y < 0) directions.push("up");
    if (input.y > 0) directions.push("down");
    return directions;
}
