import { farm } from "../data/areas/farm";
import { SEASONS } from "../data/seasons";
import { startingAppearance } from "./appearance";
import { TILE_SIZE } from "./grid";
import type { AreaDef, GameState } from "./types";

export function createState(area: AreaDef = farm): GameState {
    return {
        environment: { season: "spring", weather: "sunny", wind: { level: "gentle", from: SEASONS.spring.windFrom } },
        player: {
            area: area.id,
            x: (area.start.column + 0.5) * TILE_SIZE,
            y: (area.start.row + 0.5) * TILE_SIZE,
            facing: "down",
            appearance: startingAppearance("female"),
        },
    };
}
