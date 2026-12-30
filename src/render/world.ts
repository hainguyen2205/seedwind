import { Container, Sprite, Texture } from "pixi.js";
import type { GameState, PlayerState, Season, Weather } from "../core/types";
import { TILE_SIZE, tileKindAt } from "../data/areas";
import type { AreaDef } from "../data/areas";
import { SEASONS } from "../data/seasons";
import type { SeasonLook } from "../data/seasons";
import { createCamera } from "./camera";
import { createEffects } from "./effects";
import { createPlayerView } from "./player";
import { createScenery } from "./scenery";
import { createGround } from "./tiles";
import { createWeather } from "./weather";
import { createAirLife, createPondLife } from "./wildlife";

const WORLD_SCALE = 3;
const SECONDS_BETWEEN_SMOKE = 0.35;
const SPLASHES_PER_SECOND = 130;
const SEASON_FADE_SECONDS = 0.7;

type Scene = ReturnType<typeof createScene>;

export function createWorld(area: AreaDef, state: GameState) {
    const container = new Container();
    const backdrop = new Sprite(Texture.WHITE);
    const map = new Container();
    const veil = new Sprite(Texture.WHITE);
    const sceneLayers = { below: new Container(), objects: new Container(), above: new Container() };
    const playerView = createPlayerView(state.player);
    const stepEffects = createEffects();
    const smokeEffects = createEffects();
    const weather = createWeather();
    const mapSize = { width: area.columns * TILE_SIZE, height: area.rows * TILE_SIZE };
    const camera = createCamera(map, mapSize, state.player);

    // Painting a season takes a moment, so each one is painted once and kept.
    const scenes = new Map<Season, Scene>();
    let shownSeason = state.season;
    let scene = showScene(state.season);

    map.scale.set(WORLD_SCALE);
    weather.container.scale.set(WORLD_SCALE);
    map.addChild(
        sceneLayers.below,
        stepEffects.container,
        sceneLayers.objects,
        smokeEffects.container,
        sceneLayers.above,
    );
    veil.alpha = 0;
    container.addChild(backdrop, map, weather.container, veil);

    let seconds = 0;
    let smokeCountdown = 0;
    let splashesDue = 0;

    function showScene(season: Season): Scene {
        const shown = scenes.get(season) ?? createScene(area, SEASONS[season].look);
        scenes.set(season, shown);
        sceneLayers.below.removeChildren();
        sceneLayers.objects.removeChildren();
        sceneLayers.above.removeChildren();
        sceneLayers.below.addChild(shown.ground, shown.pondLife.container, shown.scenery.shadows);
        sceneLayers.objects.addChild(shown.scenery.objects);
        sceneLayers.above.addChild(shown.airLife.container);
        shown.scenery.objects.addChild(playerView.container);
        backdrop.tint = shown.look.grass.edge;
        return shown;
    }

    function stepOn(player: PlayerState, currentWeather: Weather): void {
        const { look } = scene;
        const ground = tileKindAt(area, Math.floor(player.x / TILE_SIZE), Math.floor(player.y / TILE_SIZE));
        if (look.isSnowy) stepEffects.footstep(player.x, player.y, "snow");
        else if (ground === "grass") {
            stepEffects.kickUpBits(player.x, player.y, [look.tuft.light, look.grass.edge, look.grass.dark]);
        } else stepEffects.footstep(player.x, player.y, currentWeather === "rain" ? "puddle" : ground);
    }

    function update(state: GameState, screen: { width: number; height: number }, dt: number): void {
        seconds += dt;
        if (state.season !== shownSeason) {
            shownSeason = state.season;
            scene = showScene(state.season);
            veil.tint = scene.look.grass.light;
            veil.alpha = 1;
        }
        backdrop.setSize(screen.width, screen.height);
        veil.setSize(screen.width, screen.height);
        veil.alpha = Math.max(0, veil.alpha - dt / SEASON_FADE_SECONDS);

        smokeCountdown -= dt;
        if (smokeCountdown <= 0) {
            smokeCountdown = SECONDS_BETWEEN_SMOKE;
            smokeEffects.smoke(scene.scenery.chimney.x, scene.scenery.chimney.y);
        }

        if (playerView.update(state.player, dt).stepped) stepOn(state.player, state.weather);
        camera.update(state.player, screen, dt);

        const view = {
            left: -map.x / WORLD_SCALE,
            top: -map.y / WORLD_SCALE,
            width: screen.width / WORLD_SCALE,
            height: screen.height / WORLD_SCALE,
        };
        splashesDue = state.weather === "rain" ? splashesDue + SPLASHES_PER_SECOND * dt : 0;
        for (; splashesDue >= 1; splashesDue--) {
            stepEffects.splash(view.left + Math.random() * view.width, view.top + Math.random() * view.height);
        }

        scene.scenery.update(state.player, seconds, dt);
        scene.pondLife.update(seconds);
        scene.airLife.update(seconds, dt, scene.look.hasButterflies && state.weather === "sunny");
        stepEffects.update(dt);
        smokeEffects.update(dt);
        weather.update(state.weather, scene.look, view, seconds, dt);
    }

    return { container, update };
}

function createScene(area: AreaDef, look: SeasonLook) {
    return {
        look,
        ground: createGround(area, look),
        scenery: createScenery(area, look),
        pondLife: createPondLife(area, look.isSnowy),
        airLife: createAirLife(area, look.drifting),
    };
}
