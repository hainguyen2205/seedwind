import type { Season, SeasonDef } from "../core/types";

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASONS: Record<Season, SeasonDef> = {
    spring: { precipitation: "rain", isSnowy: false, windFrom: "east" },
    summer: { precipitation: "rain", isSnowy: false, windFrom: "south" },
    autumn: { precipitation: "rain", isSnowy: false, windFrom: "west" },
    winter: { precipitation: "snow", isSnowy: true, windFrom: "north" },
};
