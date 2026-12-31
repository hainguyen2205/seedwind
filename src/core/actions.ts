import { changeSeason, toggleWeather } from "./environment";
import type { Action, GameEvent, GameState } from "./types";

export function applyAction(state: GameState, action: Action): GameEvent[] {
    switch (action.type) {
        case "changeSeason":
            return changeSeason(state.environment, action.season);
        case "toggleWeather":
            return toggleWeather(state.environment);
    }
}
