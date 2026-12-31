import { Container } from "pixi.js";
import type { AreaDef, Season } from "../../core/types";
import { propsIn } from "../../core/woods";
import { isDrawn } from "../../render/map/buildings";
import { createGround } from "../../render/map/ground";
import { createPond } from "../../render/map/pond";
import { createCurrent } from "../../render/map/stream";
import { createSurf } from "../../render/map/surf";
import { createWaterfall } from "../../render/map/waterfall";
import type { Frame } from "../../render/objects/shared/stage";
import { createObjects } from "./objects";
import { drawPlots } from "./plots";

export type SeasonView = ReturnType<typeof createSeasonView>;

export function createSeasonView(area: AreaDef, season: Season) {
    const props = propsIn(area);
    const { shadows, objects, update: updateObjects } = createObjects(area, props, season);
    const waters = [
        ...area.ponds.map((pond) => createPond(pond, season)),
        ...area.streams.map((stream) => createCurrent(stream, season)),
        ...area.waterfalls.map((waterfall) => createWaterfall(waterfall, season)),
        ...(area.sea ? [createSurf(area, area.sea, season)] : []),
    ];
    const emptyPlots = drawPlots(area.buildings.filter((building) => !isDrawn(building)));
    const ground = new Container();
    ground.addChild(createGround(area, props, season), ...waters.map(({ container }) => container), emptyPlots, shadows);

    function update(frame: Frame): void {
        for (const water of waters) water.update(frame.seconds);
        updateObjects(frame);
    }

    return { ground, objects, update };
}
