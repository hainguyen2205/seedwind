import type { Season } from "../../core/types";

export interface GroundShades {
    light: string;
    base: string;
    dark: string;
    edge: string;
}

export interface MeadowShades extends GroundShades {
    sun: string;
    cool: string;
}

export interface GroundColors {
    grass: MeadowShades;
    path: GroundShades;
    soil: GroundShades;
    yard: GroundShades;
    pasture: GroundShades;
    paving: GroundShades;
    sand: GroundShades;
    water: { foam: string; shallow: string; base: string; deep: string };
    bankSand: string;
    tuft: { light: string; dark: string };
}

export const CLIFF_WALL = { deep: "#5C5A6B", dark: "#7C7A86", base: "#A09D9F", light: "#C9C4B8" };
export const CUT_STONE_WALL = { deep: "#6F6A6C", dark: "#8F8884", base: "#B4AA9C", light: "#E2D9C6" };
export const COMPASS = {
    disc: { dark: "#C9BFA8", light: "#EBE3CF" },
    wind: { dark: "#3F7F9C", light: "#8CC6D4" },
    sun: { dark: "#C4864A", light: "#F2D089" },
    groove: "#8B8172",
};
export const SHELLS = [
    { shade: "#C98F86", base: "#F7CFC2" },
    { shade: "#B9A78C", base: "#FFF8EA" },
    { shade: "#A48FB0", base: "#DCCBE4" },
];
export const BANK_WALL = { base: "#8A6A43", dark: "#6B4F31" };

const WARM_PATH: GroundShades = { light: "#F0D6A2", base: "#E2C188", dark: "#CFA76E", edge: "#B08855" };
const TILLED_SOIL: GroundShades = { light: "#A8744C", base: "#8C5A3C", dark: "#6E432F", edge: "#573323" };
const STRAW_YARD: GroundShades = { light: "#F1DFA8", base: "#E4CC90", dark: "#D0B374", edge: "#A98650" };
const STONE_PAVING: GroundShades = { light: "#CFCDC2", base: "#B7B5AA", dark: "#9C9A92", edge: "#77786F" };
const BEACH_SAND: GroundShades = { light: "#FAEDC6", base: "#F0DDAC", dark: "#DFC58E", edge: "#C2A369" };
const POND_WATER = { foam: "#DDF4F4", shallow: "#86CBDD", base: "#429AC4", deep: "#2F7FAF" };

export const GROUND_COLORS: Record<Season, GroundColors> = {
    spring: {
        grass: { sun: "#CBE77C", cool: "#66AE54", light: "#AEDA66", base: "#93CC5B", dark: "#7ABD55", edge: "#4F964A" },
        path: WARM_PATH,
        soil: TILLED_SOIL,
        yard: STRAW_YARD,
        pasture: { light: "#98CC5A", base: "#7DBB50", dark: "#62A549", edge: "#478A42" },
        paving: STONE_PAVING,
        sand: BEACH_SAND,
        water: POND_WATER,
        bankSand: "#D9C48C",
        tuft: { light: "#B4DF6E", dark: "#5BA04A" },
    },
    summer: {
        grass: { sun: "#9ACF5C", cool: "#3C8A46", light: "#7DBF50", base: "#62AD49", dark: "#4C9B46", edge: "#2F7A3E" },
        path: { light: "#F6DDA6", base: "#E8C88A", dark: "#D4AD6C", edge: "#B28A52" },
        soil: { light: "#B07A4C", base: "#93603C", dark: "#74472E", edge: "#5A3522" },
        yard: { light: "#F6E3A6", base: "#EAD28E", dark: "#D6B971", edge: "#A98650" },
        pasture: { light: "#72B34A", base: "#589F43", dark: "#448B3E", edge: "#2F7038" },
        paving: STONE_PAVING,
        sand: BEACH_SAND,
        water: { foam: "#CDF1F7", shallow: "#66C3E0", base: "#3B9BCB", deep: "#2F86B8" },
        bankSand: "#E6D197",
        tuft: { light: "#9FD463", dark: "#3A8640" },
    },
    autumn: {
        grass: { sun: "#F6E296", cool: "#BC9A4E", light: "#EACF7A", base: "#DBBB64", dark: "#CBA856", edge: "#9C8240" },
        path: { light: "#F2E3C2", base: "#E2CEA4", dark: "#CCB386", edge: "#A08458" },
        soil: { light: "#A87646", base: "#8F6238", dark: "#774E2B", edge: "#5A391F" },
        yard: { light: "#EAD6A4", base: "#DAC28C", dark: "#C4A970", edge: "#8C7550" },
        pasture: { light: "#C2AE50", base: "#AF9942", dark: "#9C8638", edge: "#776526" },
        paving: STONE_PAVING,
        sand: BEACH_SAND,
        water: { foam: "#C6E0E6", shallow: "#6FA9C4", base: "#4B84A8", deep: "#3F7396" },
        bankSand: "#D6BE84",
        tuft: { light: "#E6C86E", dark: "#94722E" },
    },
    winter: {
        grass: { sun: "#FFFFFF", cool: "#BFD2EA", light: "#F6FAFD", base: "#E8F0F8", dark: "#D3E1F1", edge: "#A9C0DA" },
        path: { light: "#DCD3C6", base: "#CBBFAF", dark: "#B9AB99", edge: "#94887A" },
        soil: { light: "#E3EAF0", base: "#96806E", dark: "#7D6858", edge: "#5E4C3F" },
        yard: { light: "#EEF2F5", base: "#DDD8CC", dark: "#C9BFAC", edge: "#94887A" },
        pasture: { light: "#EDF4F9", base: "#DCE7F0", dark: "#CCDAE6", edge: "#A3B8CA" },
        paving: { light: "#F1F5F8", base: "#CDD4DA", dark: "#AEB6BE", edge: "#858D97" },
        sand: { light: "#F6F3EA", base: "#E7DFCD", dark: "#D3C8B2", edge: "#A89B86" },
        water: { foam: "#F7FCFE", shallow: "#D3E7F1", base: "#B9D7E7", deep: "#A6CADF" },
        bankSand: "#DCE6EE",
        tuft: { light: "#C9BD9A", dark: "#9FAFB8" },
    },
};
