export type Spirit = "fox" | "fish" | "deer" | "owl";

export const SPIRITS: Spirit[] = ["fox", "fish", "deer", "owl"];

export const SPIRIT_COLORS: Record<Spirit, { light: string; base: string; dark: string }> = {
    fox: { light: "#FBD3DF", base: "#EBA0B9", dark: "#B9627F" },
    fish: { light: "#FCE39A", base: "#EFBD4E", dark: "#B98229" },
    deer: { light: "#F6B27E", base: "#DE7A45", dark: "#A3492A" },
    owl: { light: "#CDE8F4", base: "#86BBD8", dark: "#4A7EA6" },
};
