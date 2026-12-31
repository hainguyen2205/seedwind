import { Container, Graphics, Sprite } from "pixi.js";
import type { Appearance, Direction, PixelPoint, PlayerState } from "../../core/types";
import { createGustMeter } from "../objects/shared/wind";
import type { WindFlow } from "../objects/shared/wind";
import { GROUND_SHADOW } from "../tokens/light";
import { NECKWEAR_TAIL, REST, WALK } from "../tokens/motion";
import { PERSON_CANVAS } from "../tokens/scale";
import { NECKWEAR } from "./outfit/wardrobe";
import { createPersonFrames, destroyPersonFrames } from "./person";
import type { PersonFrames } from "./person";
import type { Side } from "./skeleton";

const STRIDES_PER_CYCLE = 2;
const SIDES: Record<Direction, Side> = { up: "back", down: "front", left: "side", right: "side" };
const NECK: Record<Direction, PixelPoint & { isBehind: boolean }> = {
    down: { x: 2.6, y: -11.6, isBehind: false },
    up: { x: -1.6, y: -11.8, isBehind: false },
    right: { x: -2.4, y: -12, isBehind: true },
    left: { x: 2.4, y: -12, isBehind: true },
};

export function createPlayerView(player: PlayerState) {
    const container = new Container();
    const shadow = new Graphics().ellipse(1, -1, 7.5, 2.6).fill({ color: GROUND_SHADOW.color, alpha: GROUND_SHADOW.alpha });
    const figure = new Container({ sortableChildren: true });
    const body = new Sprite();
    body.anchor.set(0.5, PERSON_CANVAS.ground / PERSON_CANVAS.height);
    const neckwearTail = new Sprite();
    neckwearTail.anchor.set(0.5, 0.1);
    figure.addChild(body, neckwearTail);
    container.addChild(shadow, figure);

    const previous = { x: player.x, y: player.y };
    let walkedPixels = 0;
    let restSeconds = 0;
    let seconds = 0;
    let walkFrame = 0;
    let worn = player.appearance;
    let frames = dress(worn);

    function dress(appearance: Appearance): Record<Side, PersonFrames> {
        const { neckwear } = appearance.outfit;
        neckwearTail.visible = neckwear !== null;
        if (neckwear) neckwearTail.texture = NECKWEAR[neckwear].tailTexture();
        return {
            front: createPersonFrames(appearance, "front"),
            back: createPersonFrames(appearance, "back"),
            side: createPersonFrames(appearance, "side"),
        };
    }

    function changeAppearance(appearance: Appearance): void {
        const oldFrames = Object.values(frames);
        const oldTail = neckwearTail.texture;
        worn = appearance;
        frames = dress(appearance);
        body.texture = frames.front.idle;
        oldFrames.forEach(destroyPersonFrames);
        if (oldTail !== neckwearTail.texture) oldTail.destroy(true);
    }

    function update(player: PlayerState, wind: WindFlow, dt: number): { stepped: boolean } {
        if (player.appearance !== worn) changeAppearance(player.appearance);
        const movedX = player.x - previous.x;
        const moved = Math.hypot(movedX, player.y - previous.y);
        previous.x = player.x;
        previous.y = player.y;
        seconds += dt;

        const stepped = moved > 0 ? walk(player.facing, moved) : rest(player.facing, dt);
        body.scale.x = player.facing === "left" ? -1 : 1;
        blowNeckwear(player, wind, Math.sign(movedX), moved > 0, dt);
        container.position.set(player.x, player.y);
        container.zIndex = player.y;
        return { stepped };
    }

    function walk(facing: Direction, moved: number): boolean {
        restSeconds = 0;
        walkedPixels += moved;
        const nextFrame = Math.floor(walkedPixels / WALK.pixelsPerFrame) % WALK.frames;
        const isFootDown = nextFrame !== walkFrame && nextFrame % (WALK.frames / STRIDES_PER_CYCLE) === WALK.frames / 4;
        walkFrame = nextFrame;
        body.texture = frames[SIDES[facing]].walk[walkFrame];
        body.scale.y = 1;
        return isFootDown;
    }

    function rest(facing: Direction, dt: number): false {
        walkedPixels = 0;
        walkFrame = 0;
        restSeconds += dt;
        const isBlinking = restSeconds % REST.blinkEvery > REST.blinkEvery - REST.blinkLasts;
        body.texture = isBlinking ? frames[SIDES[facing]].blink : frames[SIDES[facing]].idle;
        body.scale.y = 1 + Math.sin(restSeconds * REST.breathSpeed) * REST.breath;
        return false;
    }

    function blowNeckwear({ x, y, facing }: PlayerState, wind: WindFlow, heading: number, isWalking: boolean, dt: number): void {
        const gust = createGustMeter(x, y);
        const blown = Math.max(-1.6, Math.min(1.6, gust.push(wind) * NECKWEAR_TAIL.windLift));
        const flutter = Math.sin(seconds * NECKWEAR_TAIL.flutterSpeed) * NECKWEAR_TAIL.flutter * (isWalking ? 1 : Math.min(1.5, gust.power(wind)));
        const target = heading * NECKWEAR_TAIL.trail + (isWalking && heading === 0 ? NECKWEAR_TAIL.sag : 0) + flutter - blown;
        neckwearTail.rotation += (target - neckwearTail.rotation) * (1 - Math.exp(-NECKWEAR_TAIL.ease * dt));
        const { isBehind, ...neck } = NECK[facing];
        neckwearTail.position.copyFrom(neck);
        neckwearTail.zIndex = isBehind ? -1 : 1;
    }

    return { container, update };
}
