import { Container } from "pixi.js";
import type { AreaDef, Season } from "../../core/types";
import { propsIn } from "../../core/woods";
import { addBridge } from "../objects/buildings/bridge";
import { addFences } from "../objects/buildings/fence";
import { addStairs } from "../objects/buildings/stairs";
import { createStage } from "../objects/shared/stage";
import type { Frame } from "../objects/shared/stage";
import { addBuildings } from "./buildings";
import { createButterflies } from "./butterflies";
import { createDrifting } from "./drifting";
import { createGround } from "./ground";
import { addPlants } from "./plants";
import { createPond } from "./pond";
import { addProps } from "./props";

export type AreaView = ReturnType<typeof createAreaView>;

export function createAreaView(area: AreaDef, season: Season) {
    const below = new Container();
    const above = new Container();
    const stage = createStage(season);
    const { chimneys } = addBuildings(stage, area.buildings);
    const props = propsIn(area);
    addFences(stage, area.fences);
    for (const bridge of area.bridges) addBridge(stage, bridge);
    for (const stairs of area.stairs) addStairs(stage, stairs);
    addProps(stage, props);
    addPlants(stage, area, props);
    const ponds = area.ponds.map((pond) => createPond(pond, season));
    const drifting = createDrifting(area, season);
    const butterflies = createButterflies(area.butterflies);
    below.addChild(createGround(area, props, season), ...ponds.map(({ container }) => container), stage.shadows);
    above.addChild(drifting.container, butterflies.container);

    function update(frame: Frame): void {
        stage.update(frame);
        for (const pond of ponds) pond.update(frame.seconds);
        drifting.update(frame.seconds, frame.dt);
        butterflies.update(frame.environment, frame.seconds);
    }

    return { below, objects: stage.objects, above, chimneys, update };
}
