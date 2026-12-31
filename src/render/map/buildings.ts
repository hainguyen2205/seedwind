import type { BuildingDef, BuildingKind, PixelPoint, TileRect } from "../../core/types";
import { addBarn } from "../objects/buildings/barn";
import { beekeeperHouse } from "../objects/buildings/beekeeper-house";
import { carpenterHouse } from "../objects/buildings/carpenter-house";
import { addCoop } from "../objects/buildings/coop";
import { fisherHouse } from "../objects/buildings/fisher-house";
import { addGreatWindmill } from "../objects/buildings/great-windmill";
import { addHouse } from "../objects/buildings/house";
import { shop } from "../objects/buildings/shop";
import { storytellerHouse } from "../objects/buildings/storyteller-house";
import { addWindmill } from "../objects/buildings/windmill";
import type { Stage } from "../objects/shared/stage";

type BuildingBuilder = (stage: Stage, plot: TileRect) => { chimney?: PixelPoint };

const BUILDERS: Partial<Record<BuildingKind, BuildingBuilder>> = {
    farmhouse: addHouse,
    coop: addCoop,
    barn: addBarn,
    windmill: addWindmill,
    great_windmill: addGreatWindmill,
    shop,
    carpenter_house: carpenterHouse,
    storyteller_house: storytellerHouse,
    beekeeper_house: beekeeperHouse,
    fisher_house: fisherHouse,
};

export function isDrawn({ kind }: BuildingDef): boolean {
    return kind in BUILDERS;
}

export function addBuildings(stage: Stage, buildings: BuildingDef[]): { chimneys: PixelPoint[] } {
    const chimneys = buildings.map((building) => BUILDERS[building.kind]?.(stage, building).chimney);
    return { chimneys: chimneys.filter((chimney) => chimney !== undefined) };
}
