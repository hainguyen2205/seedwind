import { describe, expect, test } from "vitest";
import { createGame } from "../src/core/game";
import type { GameEvent } from "../src/core/types";
import { OUTFITS } from "../src/data/appearance";

describe("appearance", () => {
    test("keeps the clothes on when the gender changes", () => {
        const game = createGame();
        const { outfit } = game.state.player.appearance;

        game.dispatch({ type: "changeGender", gender: "male" });

        expect(game.state.player.appearance).toEqual({ gender: "male", hair: "short", outfit });
    });

    test("changes only the clothes when the outfit changes", () => {
        const game = createGame();
        const { gender, hair } = game.state.player.appearance;

        game.dispatch({ type: "changeOutfit", outfit: OUTFITS.kite_festival });

        expect(game.state.player.appearance).toEqual({ gender, hair, outfit: OUTFITS.kite_festival });
    });

    test("reports nothing when the gender stays the same", () => {
        const game = createGame();
        const events: GameEvent[] = [];
        game.subscribe((event) => events.push(event));

        game.dispatch({ type: "changeGender", gender: game.state.player.appearance.gender });

        expect(events).toEqual([]);
    });
});
