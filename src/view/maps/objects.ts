import type { AreaDef, PropDef, Season } from "../../core/types";
import { addBuildings } from "../../render/map/buildings";
import { addPlants } from "../../render/map/plants";
import { addProps } from "../../render/map/props";
import { addBridge } from "../../render/objects/buildings/bridge";
import { addFences } from "../../render/objects/buildings/fence";
import { addStairs } from "../../render/objects/buildings/stairs";
import { addBunting } from "../../render/objects/decor/bunting";
import { createStage } from "../../render/objects/shared/stage";
import type { Stage } from "../../render/objects/shared/stage";

export function createObjects(area: AreaDef, props: PropDef[], season: Season): Stage {
    const stage = createStage(season);
    addBuildings(stage, area.buildings);
    addFences(stage, area.fences);
    for (const bridge of area.bridges) addBridge(stage, bridge);
    for (const stairs of area.stairs) addStairs(stage, stairs);
    for (const bunting of area.buntings) addBunting(stage, bunting);
    addProps(stage, props);
    addPlants(stage, area, props);
    return stage;
}
