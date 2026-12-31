import { Application } from "pixi.js";
import { mount } from "svelte";
import "./app.css";
import { createGame } from "./core/game";
import { beach } from "./data/areas/beach";
import { farm } from "./data/areas/farm";
import { village } from "./data/areas/village";
import { listenToKeyboard, onKeyPress, readMoveInput } from "./input/keyboard";
import { SCREEN_BACKDROP } from "./render/tokens/light";
import PreviewBar from "./ui/PreviewBar.svelte";
import { createView } from "./view/view";

const LONGEST_STEP = 0.1;
const MAPS = [farm, village, beach];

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

const area = MAPS.find(({ id }) => window.location.hash === `#${id}`) ?? farm;
const game = createGame(area);
const { state } = game;
const view = createView(area, state.environment, state.player);
app.stage.addChild(view.container);
game.subscribe(view.handleEvent);
mount(PreviewBar, { target: document.body, props: { game } });

let isWholeMapShown = false;
listenToKeyboard();
onKeyPress("KeyB", () => (isWholeMapShown = !isWholeMapShown));
onKeyPress("KeyM", () => (window.location.hash = MAPS[(MAPS.indexOf(area) + 1) % MAPS.length].id));
window.addEventListener("hashchange", () => window.location.reload());

let seconds = 0;
app.ticker.add(({ deltaMS }) => {
    const dt = Math.min(deltaMS / 1000, LONGEST_STEP);
    seconds += dt;
    game.advance(readMoveInput(), dt);
    view.update({ environment: state.environment, player: state.player, seconds, dt }, app.screen, isWholeMapShown);
});
