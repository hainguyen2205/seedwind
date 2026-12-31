import { STARTING_HAIR, STARTING_OUTFIT } from "../data/appearance";
import type { Appearance, GameEvent, Gender, Outfit, PlayerState } from "./types";

export function startingAppearance(gender: Gender): Appearance {
    return { gender, hair: STARTING_HAIR[gender], outfit: STARTING_OUTFIT };
}

export function changeGender(player: PlayerState, gender: Gender): GameEvent[] {
    if (gender === player.appearance.gender) return [];
    return changeAppearance(player, { gender, hair: STARTING_HAIR[gender] });
}

export function changeOutfit(player: PlayerState, outfit: Readonly<Outfit>): GameEvent[] {
    if (outfit === player.appearance.outfit) return [];
    return changeAppearance(player, { outfit });
}

function changeAppearance(player: PlayerState, change: Partial<Appearance>): GameEvent[] {
    player.appearance = { ...player.appearance, ...change };
    return [{ type: "appearanceChanged", appearance: player.appearance }];
}
