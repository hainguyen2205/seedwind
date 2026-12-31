import type { Gender, HairStyle, Outfit, OutfitSet } from "../core/types";

export const STARTING_HAIR: Record<Gender, HairStyle> = { female: "braids", male: "short" };

export const OUTFITS: Record<OutfitSet, Readonly<Outfit>> = {
    farm_work: {
        hat: "straw_hat",
        neckwear: "red_scarf",
        top: "cream_shirt",
        bottom: "denim_dungarees",
        shoes: "leather_boots",
    },
    kite_festival: {
        hat: "feather_cap",
        neckwear: "gold_scarf",
        top: "kite_tunic",
        bottom: "linen_trousers",
        shoes: "rope_sandals",
    },
};

export const STARTING_OUTFIT = OUTFITS.farm_work;
