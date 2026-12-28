import { Application, TextureSource } from "pixi.js";
import "./app.css";
import { movePlayer } from "./core/movement";
import { createState } from "./core/state";
import { listenToKeyboard, readMoveInput } from "./input/keyboard";
import { createPlayerView } from "./render/player";
import { createWorld } from "./render/world";

const MAX_FRAME_SECONDS = 0.1;

TextureSource.defaultOptions.scaleMode = "nearest";

const app = new Application();
await app.init({
    background: "#7EC850",
    resizeTo: window,
    resolution: window.devicePixelRatio,
    autoDensity: true,
    roundPixels: true,
});
document.body.appendChild(app.canvas);

const state = createState();
const world = createWorld();
const playerView = createPlayerView();
world.addChild(playerView.container);
app.stage.addChild(world);
listenToKeyboard();

app.ticker.add((ticker) => {
    const dt = Math.min(ticker.deltaMS / 1000, MAX_FRAME_SECONDS);
    movePlayer(state.player, readMoveInput(), dt);
    playerView.update(state.player);
});
