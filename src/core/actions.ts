import { changeGender, changeOutfit } from "./appearance";
import { changeSeason, changeWind, toggleWeather } from "./environment";
import type { Action, GameEvent, GameState } from "./types";

export function applyAction(state: GameState, action: Action): GameEvent[] {
    switch (action.type) {
        case "changeSeason":
            return changeSeason(state.environment, action.season);
        case "toggleWeather":
            return toggleWeather(state.environment);
        case "changeWind":
            return changeWind(state.environment, action.wind);
        case "changeGender":
            return changeGender(state.player, action.gender);
        case "changeOutfit":
            return changeOutfit(state.player, action.outfit);
    }
}
