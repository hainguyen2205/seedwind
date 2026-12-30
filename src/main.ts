import { Application } from "pixi.js";
import { mount } from "svelte";
import "./app.css";
import { buildObstacles } from "./core/collision";
import { movePlayer } from "./core/movement";
import { createState } from "./core/state";
import { farm } from "./data/areas";
import { listenToKeyboard, readMoveInput } from "./input/keyboard";
import { createWorld } from "./render/world";
import SeasonPicker from "./ui/SeasonPicker.svelte";

const MAX_FRAME_SECONDS = 0.1;

const app = new Application();
await app.init({
    background: "#5E9F3D",
    resizeTo: window,
    resolution: window.devicePixelRatio,
    autoDensity: true,
    roundPixels: true,
});
document.body.appendChild(app.canvas);
window.addEventListener("resize", () => {
    app.renderer.resolution = window.devicePixelRatio;
});

const state = createState();
const obstacles = buildObstacles(farm);
const world = createWorld(farm, state);
app.stage.addChild(world.container);
listenToKeyboard();
mount(SeasonPicker, { target: document.body, props: { game: state } });

app.ticker.add((ticker) => {
    const dt = Math.min(ticker.deltaMS / 1000, MAX_FRAME_SECONDS);
    movePlayer(state.player, readMoveInput(), dt, obstacles);
    world.update(state, app.screen, dt);
});
