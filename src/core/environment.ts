import { SEASON_ORDER, SEASONS } from "../data/seasons";
import type { Environment, GameEvent, Season, Weather, Wind } from "./types";

export function changeSeason(environment: Environment, season: Season): GameEvent[] {
    if (season === environment.season) return [];
    environment.season = season;
    const weather = environment.weather === "sunny" ? "sunny" : SEASONS[season].precipitation;
    return [{ type: "seasonChanged", season }, ...changeWeather(environment, weather), ...changeWind(environment, { from: SEASONS[season].windFrom })];
}

export function toggleWeather(environment: Environment): GameEvent[] {
    const isSunny = environment.weather === "sunny";
    return changeWeather(environment, isSunny ? SEASONS[environment.season].precipitation : "sunny");
}

export function changeWind(environment: Environment, change: Partial<Wind>): GameEvent[] {
    const wind = { ...environment.wind, ...change };
    if (wind.level === environment.wind.level && wind.from === environment.wind.from) return [];
    environment.wind = wind;
    return [{ type: "windChanged", wind }];
}

export function seasonAfter(season: Season): Season {
    return SEASON_ORDER[(SEASON_ORDER.indexOf(season) + 1) % SEASON_ORDER.length];
}

function changeWeather(environment: Environment, weather: Weather): GameEvent[] {
    if (weather === environment.weather) return [];
    environment.weather = weather;
    return [{ type: "weatherChanged", weather }];
}
