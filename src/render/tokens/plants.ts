import type { Season } from "../../core/types";

export type LeafShades = [deepest: string, dark: string, base: string, light: string, shine: string];

export interface FoliageShades {
    light: string;
    base: string;
    dark: string;
    flowers: string[];
}

export interface BloomColors {
    petal: string;
    center: string;
}

export interface Wildflowers {
    stem: string;
    blooms: BloomColors[];
}

export const FOLIAGE: Record<Season, FoliageShades> = {
    spring: { light: "#74C25A", base: "#439A48", dark: "#2C6E3A", flowers: ["#F26D7E", "#FFD86B", "#FFFFFF"] },
    summer: { light: "#56AE48", base: "#2F7D32", dark: "#1F5A2A", flowers: ["#FFD23F", "#F0505A", "#FF8A3D"] },
    autumn: { light: "#E08A3C", base: "#B8592F", dark: "#7E3A26", flowers: ["#F2762E", "#FFD86B", "#B8433A"] },
    winter: { light: "#FFFFFF", base: "#A9B7B0", dark: "#6F8078", flowers: ["#FFFFFF", "#DEE8F1", "#C0392F"] },
};

export const WILDFLOWERS: Record<Season, Wildflowers> = {
    spring: {
        stem: "#4F9440",
        blooms: [
            { petal: "#FFFFFF", center: "#FFD86B" },
            { petal: "#F2A7C3", center: "#FFF1A8" },
            { petal: "#FFD23F", center: "#D9822B" },
            { petal: "#A98BE0", center: "#FFF1A8" },
        ],
    },
    summer: {
        stem: "#2F7A2C",
        blooms: [
            { petal: "#FFD23F", center: "#7A4B2A" },
            { petal: "#FF8A3D", center: "#FFE08A" },
            { petal: "#F0505A", center: "#FFD86B" },
            { petal: "#FFFFFF", center: "#FFD23F" },
        ],
    },
    autumn: {
        stem: "#8A7A32",
        blooms: [
            { petal: "#F2762E", center: "#FFE08A" },
            { petal: "#FFF1D6", center: "#D9822B" },
            { petal: "#B8433A", center: "#F2B33D" },
        ],
    },
    winter: {
        stem: "#93846A",
        blooms: [],
    },
};

export const PINE_NEEDLES: Record<Season, LeafShades> = {
    spring: ["#1B4A48", "#27645A", "#33806A", "#4C9C78", "#7CC092"],
    summer: ["#173F40", "#1F584E", "#2B7059", "#418A66", "#6EAE7E"],
    autumn: ["#23433C", "#2F5C4C", "#447457", "#668F62", "#97B27A"],
    winter: ["#2C5560", "#3E6F78", "#5C8E92", "#94B8BC", "#E4F0F5"],
};

const LIME_LEAVES: LeafShades = ["#2F6B4C", "#4C9150", "#78B751", "#A6D45E", "#DCF08E"];
const GREEN_LEAVES: LeafShades = ["#235A50", "#35805A", "#55A25A", "#7FBF62", "#B9DF85"];

export const OAK_LEAVES: Record<Season, LeafShades[]> = {
    spring: [GREEN_LEAVES, LIME_LEAVES],
    summer: [
        ["#1B4B45", "#28694C", "#3F8A4E", "#66A956", "#A3CE70"],
        ["#225645", "#357C4A", "#569C4C", "#83BA57", "#BFDD79"],
    ],
    autumn: [
        ["#7A3F2C", "#B0632F", "#D98F35", "#F0B749", "#FBDF85"],
        ["#73302C", "#A9452E", "#D46A36", "#EC9148", "#FAC27C"],
    ],
    winter: [["#5E7C97", "#8BA6BF", "#B9CEE0", "#E1ECF5", "#FFFFFF"]],
};

export const CHERRY_LEAVES: Record<Season, LeafShades[] | null> = {
    spring: [["#A2557F", "#CC7FA5", "#EBA6C1", "#F8CBDA", "#FFF1F4"]],
    summer: [["#235548", "#377B4F", "#5B9E53", "#8ABD5F", "#C3E082"]],
    autumn: [["#702B31", "#A33B32", "#CF573A", "#E9804B", "#F9B27A"]],
    winter: null,
};

export const BUSH_LEAVES: Record<Season, LeafShades> = {
    spring: LIME_LEAVES,
    summer: ["#225645", "#357C4A", "#569C4C", "#83BA57", "#BFDD79"],
    autumn: ["#73402C", "#A9632E", "#D08B3B", "#E8B256", "#F8DA90"],
    winter: ["#5E7C97", "#8BA6BF", "#B9CEE0", "#E1ECF5", "#FFFFFF"],
};

export const BUSH_BLOOMS: Record<Season, BloomColors> = {
    spring: { petal: "#FFF6FA", center: "#F6CF6A" },
    summer: { petal: "#EE6A62", center: "#FFD0B0" },
    autumn: { petal: "#C8433A", center: "#F6B08A" },
    winter: { petal: "#CF4A4E", center: "#FFC2B8" },
};

export const MAPLE_LEAVES: Record<Season, LeafShades[] | null> = {
    spring: [["#702F3D", "#A24446", "#CB6152", "#E68B6C", "#F8BC98"]],
    summer: [["#642838", "#92383F", "#B94E47", "#D8745A", "#F0A480"]],
    autumn: [["#64202E", "#942D32", "#C23E38", "#E06247", "#F79A6E"]],
    winter: null,
};

type LeafyTree = "cherry_tree" | "oak_tree" | "maple_tree";

export const FALLEN_LEAVES: Record<Season, Record<LeafyTree, string[]> & { countPerTree: number }> = {
    spring: {
        cherry_tree: ["#FCDCE6", "#F3B4CB", "#E99CBA"],
        oak_tree: [],
        maple_tree: ["#D9705A", "#B94E47", "#EE9A78"],
        countPerTree: 34,
    },
    summer: { cherry_tree: [], oak_tree: [], maple_tree: ["#C95C4C", "#A8443F", "#E08A66"], countPerTree: 26 },
    autumn: {
        cherry_tree: ["#D9622B", "#BF4A2A", "#EE8A3C"],
        oak_tree: ["#F2C548", "#E0A52E", "#C98722"],
        maple_tree: ["#C23E38", "#A02E30", "#E8694A"],
        countPerTree: 70,
    },
    winter: { cherry_tree: [], oak_tree: [], maple_tree: [], countPerTree: 0 },
};

export const FLOATING_LEAF = { outline: "#8C3436", base: "#D4574A", light: "#F09A76" };

export const TALL_GRASS: Record<Season, { dark: string; base: string; light: string; plume: string; plumeShine: string; height: number }> = {
    spring: { dark: "#5C9C48", base: "#83BE56", light: "#BDE07C", plume: "#E6DDAA", plumeShine: "#FFF8DA", height: 15 },
    summer: { dark: "#3F8240", base: "#65A64B", light: "#A2CC66", plume: "#E9D594", plumeShine: "#FFF2C4", height: 17 },
    autumn: { dark: "#98793A", base: "#C09E4C", light: "#E4C878", plume: "#F2E2B6", plumeShine: "#FFF9E6", height: 17 },
    winter: { dark: "#9A8F78", base: "#BDB194", light: "#DAD1BA", plume: "#F0F4F7", plumeShine: "#FFFFFF", height: 11 },
};

export const STRANGE_SEED = { outline: "#7A5226", wing: "#F6E2A6", vein: "#CFA85A", nut: "#C08A3E", shine: "#FFF1C4" };

export const REEDS: Record<Season, { head: string; light: string; dark: string }> = {
    spring: { head: "#8A5A38", light: "#8CBF58", dark: "#5A9148" },
    summer: { head: "#7A4A2E", light: "#74AE4E", dark: "#417C40" },
    autumn: { head: "#7A4A2E", light: "#D0B262", dark: "#97803F" },
    winter: { head: "#7E5C44", light: "#CDBD96", dark: "#9C8E74" },
};

export const WHEAT: Record<Season, { stalk: string; shade: string; head: string; shine: string; height: number }> = {
    spring: { stalk: "#B9BE55", shade: "#7F9A45", head: "#DCC75F", shine: "#F6E79A", height: 13 },
    summer: { stalk: "#D3AE4C", shade: "#A98236", head: "#EFC655", shine: "#FFEDA6", height: 15 },
    autumn: { stalk: "#C99543", shade: "#96682E", head: "#E5AC48", shine: "#FBD98A", height: 14 },
    winter: { stalk: "#C9B588", shade: "#A08C66", head: "#C9B588", shine: "#EFE6CF", height: 4 },
};

export const WATER_LILY = { dark: "#3B7F5E", base: "#69B26C", light: "#A8DB8A" };
