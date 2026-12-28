import { Container } from "pixi.js";

const WORLD_SCALE = 3;

export function createWorld(): Container {
    const world = new Container();
    world.scale.set(WORLD_SCALE);
    return world;
}
