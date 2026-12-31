import type { Season } from "../../core/types";
import type { GroundShades } from "./ground";

export interface RoofShades extends GroundShades {
    outline: string;
    shine: string;
}

export const WOOD = { outline: "#6B4434", dark: "#8F5F40", base: "#B98455", light: "#DDAE78" };
export interface BarkShades {
    outline: string;
    dark: string;
    base: string;
    light: string;
}

export const BARK: BarkShades = { outline: "#4B3432", dark: "#5F4440", base: "#7C5A4C", light: "#A07A62" };
export const OAK_BARK: BarkShades = { outline: "#5E4438", dark: "#80604D", base: "#A47F60", light: "#CBA37B" };
export const CHERRY_BARK: BarkShades = { outline: "#5E3F3A", dark: "#84594F", base: "#A97766", light: "#D09C86" };
export const MAPLE_BARK: BarkShades = { outline: "#594941", dark: "#7E695B", base: "#A48C78", light: "#CBB49C" };
export const PINE_BARK: BarkShades = { outline: "#5A3B2E", dark: "#7F5742", base: "#A67658", light: "#CC9C78" };
export const AGED_WOOD = { outline: "#3E2C2A", dark: "#543C36", base: "#6E5044", light: "#8F6B58" };
export const WALL = { outline: "#8C6E58", deep: "#BDA684", dark: "#DAC6A0", base: "#F1E3C4", light: "#FCF3DC" };
export const STONE = { outline: "#6C6E7E", dark: "#8E91A0", base: "#B0B2BC", light: "#D2D2D6", deep: "#7A7D8E" };
export const SANDSTONE = { outline: "#7D6A60", deep: "#A48E7C", dark: "#C2AC90", base: "#DCCAA8", light: "#F2E6CA" };
export const MOSS = { dark: "#4F7F45", base: "#74A855", light: "#A5CF72" };
export const HARP_STRING = { still: "#F4E3AE", singing: "#FFFDF0" };
export const KITE = { rose: "#E9879F", gold: "#F0B84E", sky: "#6FB6CF", cream: "#F6EBD2" };
export const GLASS = { dark: "#3F7FA6", base: "#5FA3C7", light: "#9AD3EA", shine: "#E3F6FC" };
export const LAMP = { glow: "#FFE9A8", core: "#FFD86B" };
export const CLOTH = { light: "#FFFAEC", fold: "#F6EAD0", dark: "#E4D3B4" };
export const AGED_CLOTH = { light: "#E9D3A2", fold: "#D9BF8A", dark: "#BFA273" };
export const PAINTED_WOOD = { deep: "#3A5F47", dark: "#38613F", base: "#4F7F5B", light: "#74A67B" };
export const BARN_PAINT = { outline: "#6B3630", dark: "#944438", base: "#B45A48", light: "#CE7860" };
export const HAY = { outline: "#7A5A24", dark: "#C9983F", base: "#E4BC5C", light: "#F5DB8B" };
export const PAINTED_METAL = { outline: "#3F5F7E", dark: "#356A95", base: "#4E8FC0", flag: "#F2B33D" };
export const PINWHEELS = [
    { light: "#F7C95C", dark: "#D9973A" },
    { light: "#F08C7A", dark: "#C75A50" },
    { light: "#8CCBE0", dark: "#4C93B8" },
];
export const PAPER = { light: "#FFF8E4", dark: "#D8C7A0" };
export const BRASS = "#FFD86B";
export const IRON = "#2B2F33";
export const SOOT = "#2F2A2E";
export const SNOW = { light: "#FFFFFF", shade: "#D3E0EA" };

const RED_ROOF: RoofShades = {
    outline: "#84302E",
    edge: "#84302E",
    dark: "#AF413A",
    base: "#CC5445",
    light: "#E06C56",
    shine: "#F09278",
};
export const ROOF_COLORS: Record<Season, RoofShades> = {
    spring: RED_ROOF,
    summer: RED_ROOF,
    autumn: RED_ROOF,
    winter: {
        outline: "#5B5F73",
        edge: "#5B5F73",
        dark: "#BCCDDC",
        base: "#DEE8F1",
        light: "#EDF3F8",
        shine: "#FFFFFF",
    },
};

const TEAL_ROOF: RoofShades = {
    outline: "#2C5263",
    edge: "#2C5263",
    dark: "#3D7488",
    base: "#5393A4",
    light: "#74B2BC",
    shine: "#A4D6D6",
};
export const WIND_ROOF_COLORS: Record<Season, RoofShades> = {
    spring: TEAL_ROOF,
    summer: TEAL_ROOF,
    autumn: TEAL_ROOF,
    winter: ROOF_COLORS.winter,
};

const THATCH: RoofShades = {
    outline: "#6B5038",
    edge: "#6B5038",
    dark: "#8E6C48",
    base: "#AF8B5C",
    light: "#CBA873",
    shine: "#E4C795",
};
export const BARN_ROOF_COLORS: Record<Season, RoofShades> = {
    spring: THATCH,
    summer: THATCH,
    autumn: THATCH,
    winter: ROOF_COLORS.winter,
};

const PLUM_ROOF: RoofShades = {
    outline: "#50344F",
    edge: "#50344F",
    dark: "#704C70",
    base: "#8D658B",
    light: "#A983A4",
    shine: "#C9A9C2",
};
const MOSS_ROOF: RoofShades = {
    outline: "#3B5136",
    edge: "#3B5136",
    dark: "#557048",
    base: "#708C5A",
    light: "#8FA973",
    shine: "#B2C593",
};
const HONEY_ROOF: RoofShades = {
    outline: "#875321",
    edge: "#875321",
    dark: "#BE7D30",
    base: "#DC9F44",
    light: "#EEBC63",
    shine: "#FADB94",
};
const SLATE_ROOF: RoofShades = {
    outline: "#34465F",
    edge: "#34465F",
    dark: "#4B6284",
    base: "#647FA2",
    light: "#859EBB",
    shine: "#AFC2D5",
};

export type VillageHome = "shop" | "carpenter" | "storyteller" | "beekeeper" | "fisher";

const VILLAGE_ROOFS: Record<VillageHome, RoofShades> = {
    shop: PLUM_ROOF,
    carpenter: MOSS_ROOF,
    storyteller: THATCH,
    beekeeper: HONEY_ROOF,
    fisher: SLATE_ROOF,
};

export function villageRoof(home: VillageHome, season: Season): RoofShades {
    return season === "winter" ? ROOF_COLORS.winter : VILLAGE_ROOFS[home];
}

export const DRIFTWOOD = { outline: "#5F6B78", dark: "#A3B1B8", base: "#C6D1D2", light: "#E4EAE6" };
export const AWNING = { outline: "#8A5A2A", stripe: "#E9A94B", stripeShade: "#C98635", cream: "#FFF6DF", creamShade: "#E2D2AE" };
export const DOOR_PAINT = {
    blue: { outline: "#2F4A61", dark: "#41698A", base: "#5A8AAE", light: "#86B2CD" },
    red: { outline: "#6B3630", dark: "#9A4A40", base: "#BC6552", light: "#D98B72" },
    green: { outline: "#2F4F3B", dark: "#3F6C4C", base: "#568862", light: "#80AE86" },
    honey: { outline: "#7A4E22", dark: "#B57A2F", base: "#D79C45", light: "#EFC271" },
};
export const PRODUCE = { red: "#D9574A", orange: "#EE9440", green: "#7DAE52", gold: "#F2C14E" };
export const DARK_ROOM = "#4A3540";
export const FISHING = { net: "#E9DFC4", rope: "#B99A6A", buoy: "#D9574A" };
