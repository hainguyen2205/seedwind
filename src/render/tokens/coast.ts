import type { Season } from "../../core/types";

export const SEA = { blackDepth: 90, shoreFade: 24, wetReach: 16, sunlit: "#FFE79A", foamCore: "#FFFFFF" };
export const LAGOON: Record<Season, string> = { spring: "#62D2CB", summer: "#5AD3CC", autumn: "#6FC0BE", winter: "#A9DDE4" };
export const SHOAL: Record<Season, string> = { spring: "#A9DCCF", summer: "#A9E0D2", autumn: "#A8CFC9", winter: "#D5E4E2" };
export const SURF = { speed: 0.09, waves: 2, reach: 13, alpha: 0.7 };
export const DUNE_GRASS: Record<Season, string[]> = {
    spring: ["#9CBF62", "#C2D683", "#78A352"],
    summer: ["#8FB45A", "#B7CF78", "#6F9A4C"],
    autumn: ["#C9A24E", "#DDBC68", "#A98438"],
    winter: ["#C9BD9A", "#DDD3B4", "#B5A880"],
};
export const CONCH = { outline: "#8E5B55", shade: "#C98F86", base: "#F7CFC2", light: "#FFF3E2", lip: "#E48F84", inside: "#7A4048" };
export const TURTLE = { outline: "#3E2C2A", shell: "#8F5F40", plate: "#DDAE78", skin: "#74A855", fin: "#4F7F45" };
export const GULL = { feather: "#FFFFFF", wing: "#B9C2CE", outline: "#6C6E7E", beak: "#EE9440", eye: "#2F2A2E" };
export const FLYING_FISH = { body: "#E3F6FC", outline: "#3F7FA6", drop: "#FFFFFF" };
export const SUN_FISH = { core: "#FFFFFF", light: "#FFF4C2", base: "#FFDF86", dark: "#F9C95A", outline: "#E2A93C", eye: "#8A5A22", glow: "#FFEEAA" };
export const WET_ROCK = "#3F6F7C";
export const DEEP_SHADOW = "#1F4E66";
