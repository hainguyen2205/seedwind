import type { Season, SeasonDef } from "../core/types";

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASONS: Record<Season, SeasonDef> = {
    spring: { precipitation: "rain", isSnowy: false },
    summer: { precipitation: "rain", isSnowy: false },
    autumn: { precipitation: "rain", isSnowy: false },
    winter: { precipitation: "snow", isSnowy: true },
};
