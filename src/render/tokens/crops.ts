import type { CropKind } from "../../core/types";

export interface CropShades {
    dark: string;
    base: string;
    light: string;
    fruit: string;
    fruitDark: string;
    fruitLight: string;
}

export const CROP_COLORS: Record<CropKind, CropShades> = {
    sprout: { dark: "#4E9A4A", base: "#7CC456", light: "#BDE884", fruit: "#7CC456", fruitDark: "#4E9A4A", fruitLight: "#BDE884" },
    mustard_greens: { dark: "#3E8A4C", base: "#74BE56", light: "#BCE583", fruit: "#EDF5D2", fruitDark: "#C2DBA0", fruitLight: "#FFFFFF" },
    strawberry: { dark: "#3B8449", base: "#62AE50", light: "#A5D873", fruit: "#E4504C", fruitDark: "#B53640", fruitLight: "#FFC2B4" },
    water_spinach: { dark: "#2F7A48", base: "#56A650", light: "#A2D76F", fruit: "#CBE8A2", fruitDark: "#8FBE74", fruitLight: "#EAF7CC" },
    watermelon: { dark: "#2F7A48", base: "#5CAA50", light: "#A0D56C", fruit: "#7CC257", fruitDark: "#32784A", fruitLight: "#D2F0A0" },
    sweet_potato: { dark: "#5E6E3A", base: "#8A9E48", light: "#C2CC6C", fruit: "#D77A93", fruitDark: "#A64F72", fruitLight: "#F5B9C3" },
    pumpkin: { dark: "#5E7A3A", base: "#86A048", light: "#BCCB6C", fruit: "#EE9440", fruitDark: "#C5662E", fruitLight: "#FFD088" },
    daikon: { dark: "#3E8650", base: "#6CB260", light: "#B4DE92", fruit: "#FAFAF6", fruitDark: "#C9D6DE", fruitLight: "#FFFFFF" },
    cabbage: { dark: "#4C9258", base: "#84C67A", light: "#C8EAAC", fruit: "#A9DC94", fruitDark: "#6FB372", fruitLight: "#E6F7CC" },
};
