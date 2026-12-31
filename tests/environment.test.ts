import { describe, expect, test } from "vitest";
import { changeSeason, changeWind, seasonAfter, toggleWeather } from "../src/core/environment";
import { createState } from "../src/core/state";

describe("environment", () => {
    test("starts on a sunny spring day", () => {
        expect(createState().environment).toEqual({ season: "spring", weather: "sunny", wind: { level: "gentle", from: "east" } });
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

    test("turns the wind to the side of the new season and keeps its level", () => {
        const { environment } = createState();
        changeWind(environment, { level: "strong" });

        changeSeason(environment, "winter");

        expect(environment.wind).toEqual({ level: "strong", from: "north" });
    });

    test("reports the wind only when it really changes", () => {
        const { environment } = createState();

        expect(changeWind(environment, { level: "gentle" })).toEqual([]);
        expect(changeWind(environment, { from: "west" })).toEqual([{ type: "windChanged", wind: { level: "gentle", from: "west" } }]);
    });

    test("stays sunny when the season changes on a sunny day", () => {
        const { environment } = createState();
        changeSeason(environment, "winter");
        expect(environment.weather).toBe("sunny");
    });
});
