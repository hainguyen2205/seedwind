import { describe, expect, test } from "vitest";
import { movePlayer, PLAYER_SPEED } from "../src/core/movement";
import type { PlayerState } from "../src/core/types";

function createPlayer(): PlayerState {
    return { area: "nong_trai", x: 0, y: 0, facing: "xuong" };
}

describe("movement", () => {
    test("đi chéo không nhanh hơn đi thẳng", () => {
        const straight = createPlayer();
        const diagonal = createPlayer();

        movePlayer(straight, { x: 1, y: 0 }, 1);
        movePlayer(diagonal, { x: 1, y: 1 }, 1);

        expect(straight.x).toBeCloseTo(PLAYER_SPEED);
        expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(PLAYER_SPEED);
    });

    test("đứng yên khi không bấm phím", () => {
        const player = createPlayer();

        movePlayer(player, { x: 0, y: 0 }, 1);

        expect(player).toEqual(createPlayer());
    });

    test("đi chéo giữ hướng nhìn cũ nếu phím của hướng đó vẫn được giữ", () => {
        const player = createPlayer();

        movePlayer(player, { x: 1, y: 1 }, 1);
        expect(player.facing).toBe("xuong");

        movePlayer(player, { x: 1, y: 0 }, 1);
        expect(player.facing).toBe("phai");

        movePlayer(player, { x: 1, y: 1 }, 1);
        expect(player.facing).toBe("phai");
    });

    test.todo("không đi xuyên qua ô chặn đường");
    test.todo("trượt dọc tường khi đi chéo vào tường");
    test.todo("không đi ra ngoài bản đồ");
});
