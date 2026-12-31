import { describe, expect, test } from "vitest";
import { createGame } from "../src/core/game";
import type { GameEvent } from "../src/core/types";

function createRecordedGame() {
    const game = createGame();
    const events: GameEvent[] = [];
    const unsubscribe = game.subscribe((event) => events.push(event));
    return { game, events, unsubscribe };
}

describe("game", () => {
    test("applies an action and reports what changed", () => {
        const { game, events } = createRecordedGame();

        game.dispatch({ type: "changeSeason", season: "winter" });

        expect(game.state.environment.season).toBe("winter");
        expect(events).toContainEqual({ type: "seasonChanged", season: "winter" });
    });

    test("reports the weather and wind too when rain turns into snow", () => {
        const { game, events } = createRecordedGame();
        game.dispatch({ type: "toggleWeather" });
        events.length = 0;

        game.dispatch({ type: "changeSeason", season: "winter" });

        expect(events).toEqual([
            { type: "seasonChanged", season: "winter" },
            { type: "weatherChanged", weather: "snow" },
            { type: "windChanged", wind: { level: "gentle", from: "north" } },
        ]);
    });

    test("reports nothing when nothing changes", () => {
        const { game, events } = createRecordedGame();

        game.dispatch({ type: "changeSeason", season: "spring" });

        expect(events).toEqual([]);
    });

    test("stops reporting after unsubscribing", () => {
        const { game, events, unsubscribe } = createRecordedGame();
        unsubscribe();

        game.dispatch({ type: "toggleWeather" });

        expect(events).toEqual([]);
    });

    test("moves the player as time advances", () => {
        const { game } = createRecordedGame();
        const before = game.state.player.y;

        game.advance({ x: 0, y: 1 }, 0.1);

        expect(game.state.player.y).toBeGreaterThan(before);
    });
});
