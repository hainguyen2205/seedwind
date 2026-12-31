import type { AreaId, Compass, Gender, OutfitSet, Season, Weather, WindLevel } from "../core/types";
import en from "./en.json";

interface Messages {
    areas: Record<AreaId, string>;
    genderLabel: string;
    genders: Record<Gender, string>;
    outfitLabel: string;
    outfits: Record<OutfitSet, string>;
    seasonLabel: string;
    seasons: Record<Season, string>;
    weatherLabel: string;
    weathers: Record<Weather, string>;
    windLabel: string;
    windLevels: Record<WindLevel, string>;
    windFromLabel: string;
    compass: Record<Compass, string>;
}

const messages: Messages = en;

export const i18n = { text: messages };
