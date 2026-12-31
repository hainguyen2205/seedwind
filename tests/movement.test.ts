import { describe, expect, test } from "vitest";
import { startingAppearance } from "../src/core/appearance";
import { buildObstacles } from "../src/core/collision";
import { TILE_SIZE } from "../src/core/grid";
import { FOOT_BOX, movePlayer, PLAYER_SPEED } from "../src/core/movement";
import type { MoveInput } from "../src/core/movement";
import type { Box } from "../src/core/shapes";
import { createState } from "../src/core/state";
import type { PlayerState } from "../src/core/types";
import { farm } from "../src/data/areas/farm";

function createPlayer(): PlayerState {
    return { area: "farm", x: 0, y: 0, facing: "down", appearance: startingAppearance("female") };
}

function walk(player: PlayerState, input: MoveInput, obstacles: Box[]): void {
    for (let frame = 0; frame < 180; frame++) movePlayer(player, input, 1 / 60, obstacles);
}

describe("movement", () => {
    test("moves diagonally no faster than straight", () => {
        const straight = createPlayer();
        const diagonal = createPlayer();

        movePlayer(straight, { x: 1, y: 0 }, 1, []);
        movePlayer(diagonal, { x: 1, y: 1 }, 1, []);

        expect(straight.x).toBeCloseTo(PLAYER_SPEED);
        expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(PLAYER_SPEED);
    });

    test("stays still when no key is held", () => {
        const player = createPlayer();

        movePlayer(player, { x: 0, y: 0 }, 1, []);

        expect(player).toEqual(createPlayer());
    });

    test("keeps the current facing on a diagonal while its key is still held", () => {
        const player = createPlayer();

        movePlayer(player, { x: 1, y: 1 }, 1, []);
        expect(player.facing).toBe("down");

        movePlayer(player, { x: 1, y: 0 }, 1, []);
        expect(player.facing).toBe("right");

        movePlayer(player, { x: 1, y: 1 }, 1, []);
        expect(player.facing).toBe("right");
    });

    test("does not walk through blocked tiles", () => {
        const player = createPlayer();
        const wall = { x: 20, y: -50, width: 16, height: 100 };

        walk(player, { x: 1, y: 0 }, [wall]);

        expect(player.x).toBeGreaterThan(10);
        expect(player.x + FOOT_BOX.width / 2).toBeLessThanOrEqual(wall.x);
    });

    test("slides along a wall when moving diagonally into it", () => {
        const player = createPlayer();
        const wall = { x: 20, y: -500, width: 16, height: 1000 };

        walk(player, { x: 1, y: 1 }, [wall]);

        expect(player.x + FOOT_BOX.width / 2).toBeLessThanOrEqual(wall.x);
        expect(player.y).toBeGreaterThan(100);
    });

    test("does not leave the map", () => {
        const obstacles = buildObstacles(farm);
        const inputs: MoveInput[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

        for (const input of inputs) {
            const { player } = createState();
            player.x = 20 * TILE_SIZE;
            player.y = (farm.exits[0].row + 0.7) * TILE_SIZE;
            for (let i = 0; i < 10; i++) walk(player, input, obstacles);

            expect(player.x).toBeGreaterThanOrEqual(0);
            expect(player.x).toBeLessThanOrEqual(farm.columns * TILE_SIZE);
            expect(player.y).toBeGreaterThanOrEqual(0);
            expect(player.y).toBeLessThanOrEqual(farm.rows * TILE_SIZE);
        }
    });

    test("starts on a free tile", () => {
        const { player } = createState();
        const before = player.y;

        movePlayer(player, { x: 0, y: 1 }, 0.1, buildObstacles(farm));

        expect(player.y).toBeGreaterThan(before);
    });
});
