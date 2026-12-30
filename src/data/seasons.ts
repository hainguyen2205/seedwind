import type { Season, Weather } from "../core/types";
import type { CropKind } from "./areas";

export type LeafShades = [outline: string, darkest: string, dark: string, base: string, light: string, shine: string];

export interface GroundShades {
    light: string;
    base: string;
    dark: string;
    edge: string;
}

export interface RoofShades extends GroundShades {
    outline: string;
    shine: string;
}

export interface Drifting {
    rows: string[];
    palettes: Record<string, string>[];
    count: number;
    fallSpeed: [number, number];
    driftSpeed: [number, number];
}

export interface SeasonLook {
    isSnowy: boolean;
    hasButterflies: boolean;
    grass: GroundShades;
    path: GroundShades;
    soil: GroundShades;
    water: { foam: string; shallow: string; base: string; deep: string };
    bankSand: string;
    cherryLeaves: LeafShades | null;
    oakLeaves: LeafShades;
    bushLeaves: LeafShades;
    bushBerries: { color: string; shine: string };
    tuft: { light: string; dark: string };
    reed: { head: string; light: string; dark: string };
    flowerStem: string;
    flowers: { petal: string; center: string }[];
    fallenLeaves: { cherry: string[]; oak: string[]; countPerTree: number };
    roof: RoofShades;
    windowBox: { leaves: string; flowers: [string, string, string, string] };
    drifting: Drifting | null;
    sunlight: { color: string; alpha: number };
    crops: { quick: CropKind; slow: CropKind };
}

export interface SeasonDef {
    name: string;
    precipitation: Exclude<Weather, "sunny">;
    look: SeasonLook;
}

const RED_ROOF: RoofShades = {
    outline: "#5E1F20",
    edge: "#5E1F20",
    dark: "#8F342C",
    base: "#B5483A",
    light: "#D0644C",
    shine: "#E58A68",
};
const WARM_PATH: GroundShades = { light: "#E4CB92", base: "#D8B878", dark: "#C9A566", edge: "#A98650" };
const TILLED_SOIL: GroundShades = { light: "#B5824A", base: "#A0703C", dark: "#875B2F", edge: "#6B4423" };
const POND_WATER = { foam: "#BFE6F2", shallow: "#6DB6DE", base: "#4A90C2", deep: "#3F80B2" };

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASONS: Record<Season, SeasonDef> = {
    spring: {
        name: "Xuân",
        precipitation: "rain",
        look: {
            isSnowy: false,
            hasButterflies: true,
            grass: { light: "#8CD45A", base: "#7EC850", dark: "#73BC49", edge: "#5E9F3D" },
            path: WARM_PATH,
            soil: TILLED_SOIL,
            water: POND_WATER,
            bankSand: "#D9C48C",
            cherryLeaves: ["#8F4A6B", "#C9709A", "#E58FB2", "#F2A7C3", "#FBD0DF", "#FFF0F4"],
            oakLeaves: ["#24563A", "#2F7D3F", "#439A48", "#5DB551", "#84CE5F", "#B0E47C"],
            bushLeaves: ["#24563A", "#2F7D3F", "#439A48", "#5DB551", "#84CE5F", "#B0E47C"],
            bushBerries: { color: "#F7F3FF", shine: "#FFD86B" },
            tuft: { light: "#98DC63", dark: "#5E9F3D" },
            reed: { head: "#7A4B2A", light: "#6CAF4A", dark: "#4A8438" },
            flowerStem: "#4F9440",
            flowers: [
                { petal: "#FFFFFF", center: "#FFD86B" },
                { petal: "#F2A7C3", center: "#FFF1A8" },
                { petal: "#FFD23F", center: "#D9822B" },
                { petal: "#A98BE0", center: "#FFF1A8" },
            ],
            fallenLeaves: { cherry: ["#FBD0DF", "#F2A7C3", "#E58FB2"], oak: [], countPerTree: 34 },
            roof: RED_ROOF,
            windowBox: { leaves: "#439A48", flowers: ["#F26D7E", "#FFD86B", "#FFFFFF", "#F26D7E"] },
            drifting: {
                rows: [".p.", "ppP"],
                palettes: [{ p: "#FBD0DF", P: "#E58FB2" }],
                count: 34,
                fallSpeed: [9, 17],
                driftSpeed: [8, 18],
            },
            sunlight: { color: "#FFF1A8", alpha: 0 },
            crops: { quick: "mustard_greens", slow: "strawberry" },
        },
    },
    summer: {
        name: "Hạ",
        precipitation: "rain",
        look: {
            isSnowy: false,
            hasButterflies: true,
            grass: { light: "#62BC4A", base: "#4FA83D", dark: "#459A36", edge: "#2F7A2C" },
            path: { light: "#F0D79A", base: "#E2C27E", dark: "#D1AC68", edge: "#A98650" },
            soil: { light: "#BF8B50", base: "#A97840", dark: "#8E6132", edge: "#6B4423" },
            water: { foam: "#CDF1F7", shallow: "#66C3E0", base: "#3B9BCB", deep: "#2F86B8" },
            bankSand: "#E6D197",
            cherryLeaves: ["#1C4A2C", "#27683A", "#358545", "#4DA24D", "#74BE58", "#A3D96C"],
            oakLeaves: ["#173F2A", "#1F5B33", "#2A7339", "#3A8C40", "#57A84A", "#86C95B"],
            bushLeaves: ["#1C4A2C", "#1F5B33", "#2F7D32", "#43974A", "#66B354", "#98D468"],
            bushBerries: { color: "#E8454A", shine: "#FFB3A8" },
            tuft: { light: "#7DD05A", dark: "#2F7A2C" },
            reed: { head: "#6B3F22", light: "#55A03E", dark: "#357030" },
            flowerStem: "#2F7A2C",
            flowers: [
                { petal: "#FFD23F", center: "#7A4B2A" },
                { petal: "#FF8A3D", center: "#FFE08A" },
                { petal: "#F0505A", center: "#FFD86B" },
                { petal: "#FFFFFF", center: "#FFD23F" },
            ],
            fallenLeaves: { cherry: [], oak: [], countPerTree: 0 },
            roof: RED_ROOF,
            windowBox: { leaves: "#2F7D32", flowers: ["#FFD23F", "#F0505A", "#FFD23F", "#FF8A3D"] },
            drifting: {
                rows: ["w.w", ".w.", ".g."],
                palettes: [{ w: "#FFFDF0", g: "#D9C98A" }],
                count: 16,
                fallSpeed: [2, 5],
                driftSpeed: [6, 13],
            },
            sunlight: { color: "#FFC93C", alpha: 0.09 },
            crops: { quick: "water_spinach", slow: "watermelon" },
        },
    },
    autumn: {
        name: "Thu",
        precipitation: "rain",
        look: {
            isSnowy: false,
            hasButterflies: false,
            grass: { light: "#D9B75C", base: "#C9A24B", dark: "#BC943F", edge: "#94722E" },
            path: { light: "#EADFC4", base: "#DACBA8", dark: "#C5B38C", edge: "#8C7550" },
            soil: { light: "#A87646", base: "#8F6238", dark: "#774E2B", edge: "#5A391F" },
            water: { foam: "#C6E0E6", shallow: "#6FA9C4", base: "#4B84A8", deep: "#3F7396" },
            bankSand: "#D6BE84",
            cherryLeaves: ["#6E2A22", "#9A3626", "#BF4A2A", "#D9622B", "#EE8A3C", "#FBB65A"],
            oakLeaves: ["#74501C", "#A56A1E", "#C98722", "#E0A52E", "#F2C548", "#FCE07C"],
            bushLeaves: ["#5A3A1E", "#8C3B2A", "#AD5230", "#C87338", "#DE9848", "#F2BE68"],
            bushBerries: { color: "#C8302F", shine: "#FFB08A" },
            tuft: { light: "#E6C86E", dark: "#94722E" },
            reed: { head: "#6B3F22", light: "#C2A050", dark: "#8F7234" },
            flowerStem: "#8A7A32",
            flowers: [
                { petal: "#F2762E", center: "#FFE08A" },
                { petal: "#FFF1D6", center: "#D9822B" },
                { petal: "#B8433A", center: "#F2B33D" },
            ],
            fallenLeaves: {
                cherry: ["#D9622B", "#BF4A2A", "#EE8A3C"],
                oak: ["#F2C548", "#E0A52E", "#C98722"],
                countPerTree: 85,
            },
            roof: RED_ROOF,
            windowBox: { leaves: "#8A7A32", flowers: ["#F2762E", "#FFD86B", "#B8433A", "#F2762E"] },
            drifting: {
                rows: ["..a.", ".aA.", "aAa.", "b..."],
                palettes: [
                    { a: "#EE8A3C", A: "#D9622B", b: "#7A4B2A" },
                    { a: "#F2C548", A: "#E0A52E", b: "#7A4B2A" },
                    { a: "#C9503A", A: "#9A3626", b: "#5A2A1E" },
                ],
                count: 44,
                fallSpeed: [12, 22],
                driftSpeed: [12, 26],
            },
            sunlight: { color: "#FF9A3C", alpha: 0.07 },
            crops: { quick: "sweet_potato", slow: "pumpkin" },
        },
    },
    winter: {
        name: "Đông",
        precipitation: "snow",
        look: {
            isSnowy: true,
            hasButterflies: false,
            grass: { light: "#F5F9FC", base: "#E6EEF5", dark: "#D8E4EE", edge: "#AEC2D3" },
            path: { light: "#DCD3C6", base: "#CBBFAF", dark: "#B9AB99", edge: "#94887A" },
            soil: { light: "#E3EAF0", base: "#96806E", dark: "#7D6858", edge: "#5E4C3F" },
            water: { foam: "#F7FCFE", shallow: "#D3E7F1", base: "#B9D7E7", deep: "#A6CADF" },
            bankSand: "#DCE6EE",
            cherryLeaves: null,
            oakLeaves: ["#3C5866", "#5B7C8A", "#7F9DAA", "#9DB4C0", "#D3E0E8", "#FFFFFF"],
            bushLeaves: ["#33505A", "#4A6E70", "#648A86", "#8FACAE", "#D3E0E8", "#FFFFFF"],
            bushBerries: { color: "#D23B40", shine: "#FF9C94" },
            tuft: { light: "#C9BD9A", dark: "#9FAFB8" },
            reed: { head: "#6B4A34", light: "#C2B08A", dark: "#93846A" },
            flowerStem: "#93846A",
            flowers: [],
            fallenLeaves: { cherry: [], oak: [], countPerTree: 0 },
            roof: {
                outline: "#5B5F73",
                edge: "#5B5F73",
                dark: "#BCCDDC",
                base: "#DEE8F1",
                light: "#EDF3F8",
                shine: "#FFFFFF",
            },
            windowBox: { leaves: "#DEE8F1", flowers: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"] },
            drifting: null,
            sunlight: { color: "#7FA6D9", alpha: 0.06 },
            crops: { quick: "daikon", slow: "cabbage" },
        },
    },
};
