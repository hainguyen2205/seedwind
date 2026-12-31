import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { TILE_SIZE } from "../core/grid";
import type { AreaDef, Environment, GameEvent, PlayerState, Season } from "../core/types";
import { createCamera } from "../render/camera";
import { createPlayerView } from "../render/characters/player";
import { createEffects } from "../render/effects";
import type { Frame } from "../render/objects/shared/stage";
import { createWindFlow } from "../render/objects/shared/wind";
import { GROUND_COLORS } from "../render/tokens/ground";
import { SEASON_FADE_SECONDS } from "../render/tokens/motion";
import { createWeather } from "../render/weather/weather";
import { createSeasonView } from "./maps/season";
import type { SeasonView } from "./maps/season";

const CLOSE_UP = 3;
const OVERVIEW_MARGIN = 24;

interface Screen {
    width: number;
    height: number;
}

export function createView(area: AreaDef, environment: Environment, player: PlayerState) {
    const container = new Container();
    const size = { width: area.columns * TILE_SIZE, height: area.rows * TILE_SIZE };
    const playerView = createPlayerView(player);
    const blow = createWindFlow(environment.wind);
    const splashes = createEffects();
    const weather = createWeather(splashes.splash);
    const seasonFade = new Sprite(Texture.WHITE);
    seasonFade.setSize(size.width, size.height);
    seasonFade.alpha = 0;

    const layers = { ground: new Container(), objects: new Container() };
    const map = new Container();
    map.addChild(layers.ground, splashes.container, layers.objects, weather.container, seasonFade);
    const mapShape = new Graphics().rect(0, 0, size.width, size.height).fill();
    map.mask = mapShape;
    container.addChild(map, mapShape);
    const camera = createCamera(container, size, player);

    // Painting a season takes a moment, so each one is painted once and kept.
    const paintedSeasons = new Map<Season, SeasonView>();
    let shown = showSeason(environment.season);

    function showSeason(season: Season): SeasonView {
        const seasonView = paintedSeasons.get(season) ?? createSeasonView(area, season);
        paintedSeasons.set(season, seasonView);
        layers.ground.removeChildren();
        layers.ground.addChild(seasonView.ground);
        layers.objects.removeChildren();
        layers.objects.addChild(seasonView.objects);
        seasonView.objects.addChild(playerView.container);
        return seasonView;
    }

    function handleEvent(event: GameEvent): void {
        if (event.type !== "seasonChanged") return;
        shown = showSeason(event.season);
        seasonFade.tint = GROUND_COLORS[event.season].grass.light;
        seasonFade.alpha = 1;
    }

    function showWholeMap(screen: Screen): void {
        const scale = Math.min((screen.width - OVERVIEW_MARGIN * 2) / size.width, (screen.height - OVERVIEW_MARGIN * 2) / size.height);
        container.scale.set(scale);
        container.position.set((screen.width - size.width * scale) / 2, (screen.height - size.height * scale) / 2);
    }

    function visiblePartOfMap(screen: Screen) {
        const left = Math.max(0, -container.x / container.scale.x);
        const top = Math.max(0, -container.y / container.scale.y);
        return {
            left,
            top,
            width: Math.min(size.width - left, screen.width / container.scale.x),
            height: Math.min(size.height - top, screen.height / container.scale.y),
        };
    }

    function update(moment: Omit<Frame, "wind">, screen: Screen, isWholeMapShown: boolean): void {
        const frame: Frame = { ...moment, wind: blow(moment.environment.wind, moment.dt) };
        playerView.update(frame.player, frame.wind, frame.dt);
        shown.update(frame);
        if (isWholeMapShown) showWholeMap(screen);
        else {
            container.scale.set(CLOSE_UP);
            camera.update(frame.player, screen, frame.dt);
        }
        const visible = visiblePartOfMap(screen);
        weather.container.position.set(visible.left, visible.top);
        weather.update({ ...frame, view: visible });
        splashes.update(frame.dt);
        seasonFade.alpha = Math.max(0, seasonFade.alpha - frame.dt / SEASON_FADE_SECONDS);
    }

    return { container, handleEvent, update };
}
