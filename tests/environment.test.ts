import { describe, expect, test } from "vitest";
import { changeSeason, seasonAfter, toggleWeather } from "../src/core/environment";
import { createState } from "../src/core/state";

describe("environment", () => {
    test("starts on a sunny spring day", () => {
        expect(createState().environment).toEqual({ season: "spring", weather: "sunny" });
    });

    test("goes back to spring after winter", () => {
        expect(seasonAfter("spring")).toBe("summer");
        expect(seasonAfter("winter")).toBe("spring");
    });

    test("rains outside winter and snows in winter", () => {
        const { environment } = createState();
        toggleWeather(environment);
        expect(environment.weather).toBe("rain");

        changeSeason(environment, "winter");
        expect(environment.weather).toBe("snow");

        changeSeason(environment, "spring");
        expect(environment.weather).toBe("rain");
    });

    test("stays sunny when the season changes on a sunny day", () => {
        const { environment } = createState();
        changeSeason(environment, "winter");
        expect(environment.weather).toBe("sunny");
    });
});
