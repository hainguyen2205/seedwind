import { Application } from "pixi.js";
import { mount } from "svelte";
import "./app.css";
import { createGame } from "./core/game";
import { farm } from "./data/areas/farm";
import { village } from "./data/areas/village";
import { listenToKeyboard, onKeyPress, readMoveInput } from "./input/keyboard";
import { SCREEN_BACKDROP } from "./render/tokens/light";
import SeasonPicker from "./ui/SeasonPicker.svelte";
import { createView } from "./view/view";

const LONGEST_STEP = 0.1;
const VILLAGE_HASH = "#village";

const app = new Application();
await app.init({
    background: SCREEN_BACKDROP,
    resizeTo: window,
    resolution: window.devicePixelRatio,
    autoDensity: true,
    antialias: true,
});
document.body.appendChild(app.canvas);
window.addEventListener("resize", () => {
    app.renderer.resolution = window.devicePixelRatio;
});

const area = window.location.hash === VILLAGE_HASH ? village : farm;
const game = createGame(area);
const { state } = game;
const view = createView(area, state.environment.season, state.player);
app.stage.addChild(view.container);
game.subscribe(view.handleEvent);
mount(SeasonPicker, { target: document.body, props: { game } });

let isWholeMapShown = false;
listenToKeyboard();
onKeyPress("KeyB", () => (isWholeMapShown = !isWholeMapShown));
onKeyPress("KeyM", () => (window.location.hash = area === farm ? VILLAGE_HASH : ""));
window.addEventListener("hashchange", () => window.location.reload());

let seconds = 0;
app.ticker.add(({ deltaMS }) => {
    const dt = Math.min(deltaMS / 1000, LONGEST_STEP);
    seconds += dt;
    game.advance(readMoveInput(), dt);
    view.update({ environment: state.environment, player: state.player, seconds, dt }, app.screen, isWholeMapShown);
});
