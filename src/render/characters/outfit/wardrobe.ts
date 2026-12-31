import type { Outfit } from "../../../core/types";
import { BROWN_LEATHER, CREAM_COTTON, DENIM, GOLD_WOOL, GULL_FEATHER, LINEN, RED_WOOL, SEA_COTTON, STRAW } from "../../tokens/clothes";
import { BRASS, KITE } from "../../tokens/materials";
import type { Bottom, Hat, Neckwear, Shoes, Top } from "../layers";
import { boots } from "./boots";
import { dungarees } from "./dungarees";
import { featherCap } from "./feather-cap";
import { sandals } from "./sandals";
import { scarf } from "./scarf";
import { shirt } from "./shirt";
import { strawHat } from "./straw-hat";
import { rolledTrousers } from "./trousers";
import { tunic } from "./tunic";

type Rack<Slot extends keyof Outfit, Garment> = Record<NonNullable<Outfit[Slot]>, Garment>;

export const HATS: Rack<"hat", Hat> = {
    straw_hat: strawHat(STRAW, RED_WOOL),
    feather_cap: featherCap(SEA_COTTON, GOLD_WOOL, GULL_FEATHER),
};
export const NECKWEAR: Rack<"neckwear", Neckwear> = { red_scarf: scarf(RED_WOOL), gold_scarf: scarf(GOLD_WOOL) };
export const TOPS: Rack<"top", Top> = {
    cream_shirt: shirt(CREAM_COTTON),
    kite_tunic: tunic(SEA_COTTON, LINEN, [KITE.rose, KITE.gold, KITE.rose]),
};
export const BOTTOMS: Rack<"bottom", Bottom> = {
    denim_dungarees: dungarees(DENIM, BRASS),
    linen_trousers: rolledTrousers(LINEN),
};
export const SHOES: Rack<"shoes", Shoes> = { leather_boots: boots(BROWN_LEATHER), rope_sandals: sandals(BROWN_LEATHER) };
