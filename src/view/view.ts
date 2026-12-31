import { Container, Graphics } from "pixi.js";
import { TILE_SIZE } from "../core/grid";
import type { AreaDef, PlayerState, Season } from "../core/types";
import { propsIn } from "../core/woods";
import { createCamera } from "../render/camera";
import { createPlayerView } from "../render/characters/player";
import { isDrawn } from "../render/map/buildings";
import { createGround } from "../render/map/ground";
import { createPond } from "../render/map/pond";
import { createCurrent } from "../render/map/stream";
import type { Frame } from "../render/objects/shared/stage";
import { createClouds } from "../render/weather/clouds";
import { createObjects } from "./maps/objects";
import { drawPlots } from "./maps/plots";

const CLOSE_UP = 3;
const OVERVIEW_MARGIN = 24;

interface Screen {
    width: number;
    height: number;
}

export function createView(area: AreaDef, season: Season, player: PlayerState) {
    const container = new Container();
    const size = { width: area.columns * TILE_SIZE, height: area.rows * TILE_SIZE };
    const props = propsIn(area);
    const objects = createObjects(area, props, season);
    const waters = [...area.ponds.map((pond) => createPond(pond, season)), ...area.streams.map(createCurrent)];
    const emptyPlots = drawPlots(area.buildings.filter((building) => !isDrawn(building)));
    const playerView = createPlayerView(player);
    objects.objects.addChild(playerView.container);
    const clouds = createClouds();
    const map = new Container();
    map.addChild(createGround(area, props, season), ...waters.map((water) => water.container), emptyPlots, objects.shadows, objects.objects, clouds.container);
    const mapShape = new Graphics().rect(0, 0, size.width, size.height).fill();
    map.mask = mapShape;
    container.addChild(map, mapShape);
    const camera = createCamera(container, size, player);

    function showWholeMap(screen: Screen): void {
        const scale = Math.min((screen.width - OVERVIEW_MARGIN * 2) / size.width, (screen.height - OVERVIEW_MARGIN * 2) / size.height);
        container.scale.set(scale);
        container.position.set((screen.width - size.width * scale) / 2, (screen.height - size.height * scale) / 2);
    }

    function update(frame: Frame, screen: Screen, isWholeMapShown: boolean): void {
        playerView.update(frame.player, frame.dt);
        for (const water of waters) water.update(frame.seconds);
        objects.update(frame);
        clouds.update({ ...frame, view: { left: 0, top: 0, ...size } });
        if (isWholeMapShown) {
            showWholeMap(screen);
            return;
        }
        container.scale.set(CLOSE_UP);
        camera.update(frame.player, screen, frame.dt);
    }

    return { container, update };
}
