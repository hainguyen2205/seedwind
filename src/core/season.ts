import { SEASON_ORDER, SEASONS } from "../data/seasons";
import type { GameState, Season } from "./types";

export function changeSeason(state: GameState, season: Season): void {
    const isDry = state.weather === "sunny";
    state.season = season;
    state.weather = isDry ? "sunny" : SEASONS[season].precipitation;
}

export function toggleWeather(state: GameState): void {
    state.weather = state.weather === "sunny" ? SEASONS[state.season].precipitation : "sunny";
}

export function seasonAfter(season: Season): Season {
    return SEASON_ORDER[(SEASON_ORDER.indexOf(season) + 1) % SEASON_ORDER.length];
}
