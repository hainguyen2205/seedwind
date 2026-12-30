import { describe, expect, test } from "vitest";
import { changeSeason, seasonAfter, toggleWeather } from "../src/core/season";
import { createState } from "../src/core/state";

describe("season", () => {
    test("starts on a sunny spring day", () => {
        expect(createState()).toMatchObject({ season: "spring", weather: "sunny" });
    });

    test("goes back to spring after winter", () => {
        expect(seasonAfter("spring")).toBe("summer");
        expect(seasonAfter("winter")).toBe("spring");
    });

    test("rains outside winter and snows in winter", () => {
        const state = createState();
        toggleWeather(state);
        expect(state.weather).toBe("rain");

        changeSeason(state, "winter");
        expect(state.weather).toBe("snow");

        changeSeason(state, "spring");
        expect(state.weather).toBe("rain");
    });

    test("stays sunny when the season changes on a sunny day", () => {
        const state = createState();
        changeSeason(state, "winter");
        expect(state.weather).toBe("sunny");
    });
});
