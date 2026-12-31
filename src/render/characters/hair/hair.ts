import type { HairStyle } from "../../../core/types";
import { RED_WOOL } from "../../tokens/clothes";
import { BROWN_HAIR } from "../../tokens/person";
import type { Hair } from "../layers";
import { braids } from "./braids";
import { short } from "./short";

export const HAIR: Record<HairStyle, Hair> = {
    braids: braids(BROWN_HAIR, RED_WOOL.base),
    short: short(BROWN_HAIR),
};
