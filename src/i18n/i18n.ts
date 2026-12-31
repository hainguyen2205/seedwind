import type { AreaId, Season, Weather } from "../core/types";
import en from "./en.json";

interface Messages {
    areas: Record<AreaId, string>;
    seasonLabel: string;
    seasons: Record<Season, string>;
    weatherLabel: string;
    weathers: Record<Weather, string>;
}

const messages: Messages = en;

export const i18n = { text: messages };
