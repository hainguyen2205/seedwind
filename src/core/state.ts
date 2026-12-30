import { farm, TILE_SIZE } from "../data/areas";
import type { GameState } from "./types";

export function createState(): GameState {
    return {
        season: "spring",
        weather: "sunny",
        player: {
            area: farm.id,
            x: (farm.start.column + 0.5) * TILE_SIZE,
            y: (farm.start.row + 0.5) * TILE_SIZE,
            facing: "down",
        },
    };
}
