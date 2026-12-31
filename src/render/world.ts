import { Container, Sprite, Texture } from "pixi.js";
import { TILE_SIZE, tileKindAt } from "../core/grid";
import type { AreaDef, Environment, GameEvent, GameState, PlayerState, Season } from "../core/types";
import { SEASONS } from "../data/seasons";
import { GROUND_COLORS } from "./tokens/ground";
import { SEASON_FADE_SECONDS } from "./tokens/motion";
import { createCamera } from "./camera";
import { createPlayerView } from "./characters/player";
import { createEffects } from "./effects";
import { createAreaView } from "./map/area";
import type { AreaView } from "./map/area";
import { createWindFlow } from "./objects/shared/wind";
import { createWeather } from "./weather/weather";

const WORLD_SCALE = 3;
const SECONDS_BETWEEN_SMOKE = 0.35;

export function createWorld(area: AreaDef, state: GameState) {
    const container = new Container();
    const backdrop = new Sprite(Texture.WHITE);
    const map = new Container();
    const veil = new Sprite(Texture.WHITE);
    const layers = { below: new Container(), objects: new Container(), above: new Container() };
    const playerView = createPlayerView(state.player);
    const blow = createWindFlow(state.environment.wind);
    const stepEffects = createEffects();
    const smokeEffects = createEffects();
    const weather = createWeather(stepEffects.splash);
    const mapSize = { width: area.columns * TILE_SIZE, height: area.rows * TILE_SIZE };
    const camera = createCamera(map, mapSize, state.player);

    // Painting a season takes a moment, so each one is painted once and kept.
    const areaViews = new Map<Season, AreaView>();
    let areaView = showSeason(state.environment.season);

    map.scale.set(WORLD_SCALE);
    weather.container.scale.set(WORLD_SCALE);
    map.addChild(layers.below, stepEffects.container, layers.objects, smokeEffects.container, layers.above);
    veil.alpha = 0;
    container.addChild(backdrop, map, weather.container, veil);

    let seconds = 0;
    let smokeCountdown = 0;

    function showSeason(season: Season): AreaView {
        const shown = areaViews.get(season) ?? createAreaView(area, season);
        areaViews.set(season, shown);
        for (const layer of ["below", "objects", "above"] as const) {
            layers[layer].removeChildren();
            layers[layer].addChild(shown[layer]);
        }
        shown.objects.addChild(playerView.container);
        backdrop.tint = GROUND_COLORS[season].grass.edge;
        return shown;
    }

    function stepOn(player: PlayerState, environment: Environment): void {
        const { grass, tuft } = GROUND_COLORS[environment.season];
        const ground = tileKindAt(area, Math.floor(player.x / TILE_SIZE), Math.floor(player.y / TILE_SIZE));
        if (SEASONS[environment.season].isSnowy) stepEffects.footstep(player.x, player.y, "snow");
        else if (ground === "grass" || ground === "pasture") {
            stepEffects.kickUpBits(player.x, player.y, [tuft.light, grass.edge, grass.dark]);
        } else stepEffects.footstep(player.x, player.y, environment.weather === "rain" ? "puddle" : ground);
    }

    function handleEvent(event: GameEvent): void {
        if (event.type !== "seasonChanged") return;
        areaView = showSeason(event.season);
        veil.tint = GROUND_COLORS[event.season].grass.light;
        veil.alpha = 1;
    }

    function update({ environment, player }: GameState, screen: { width: number; height: number }, dt: number): void {
        seconds += dt;
        const wind = blow(environment.wind, dt);
        backdrop.setSize(screen.width, screen.height);
        veil.setSize(screen.width, screen.height);
        veil.alpha = Math.max(0, veil.alpha - dt / SEASON_FADE_SECONDS);

        smokeCountdown -= dt;
        if (smokeCountdown <= 0) {
            smokeCountdown = SECONDS_BETWEEN_SMOKE;
            for (const chimney of areaView.chimneys) smokeEffects.smoke(chimney.x, chimney.y);
        }

        if (playerView.update(player, wind, dt).stepped) stepOn(player, environment);
        camera.update(player, screen, dt);

        const view = {
            left: -map.x / WORLD_SCALE,
            top: -map.y / WORLD_SCALE,
            width: screen.width / WORLD_SCALE,
            height: screen.height / WORLD_SCALE,
        };
        weather.update({ environment, wind, view, seconds, dt });
        areaView.update({ environment, player, wind, seconds, dt });
        stepEffects.update(dt);
        smokeEffects.update(dt);
    }

    return { container, handleEvent, update };
}
