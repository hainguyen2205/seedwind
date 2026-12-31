import { Container, NineSliceSprite, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { Environment, PlayerState, Season } from "../../../core/types";
import { SEASONS } from "../../../data/seasons";
import { brushTexture, dab } from "../../art/brush";
import { snowCapped } from "../../art/snow";
import { GROUND_SHADOW } from "../../tokens/light";
import type { WindFlow } from "./wind";

const SOFT_DISC = 32;
const SOFT_BOX = { left: 6, right: 6, top: 6, bottom: 6 };
const SOFT_BOX_LAYERS = 12;
const SILHOUETTE_STRENGTH = 0.75;

export interface Frame {
    environment: Environment;
    player: PlayerState;
    wind: WindFlow;
    seconds: number;
    dt: number;
}

type Animation = (frame: Frame) => void;

export type Stage = ReturnType<typeof createStage>;

export function createStage(season: Season) {
    const shadows = new Container();
    const objects = new Container({ sortableChildren: true });
    const animations: Animation[] = [];
    const softDisc = softDiscTexture();
    const softBox = softBoxTexture();

    function withSnow(texture: Texture, depth: number): Texture {
        return SEASONS[season].isSnowy ? snowCapped(texture, depth) : texture;
    }

    function place(texture: Texture, x: number, baseY: number, sinksBy = 0): Sprite {
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5, 1);
        sprite.position.set(x, baseY + sinksBy);
        sprite.zIndex = baseY;
        objects.addChild(sprite);
        return sprite;
    }

    function castRoundShadow(x: number, y: number, radiusX: number, radiusY: number): void {
        castSoftShadow(softDisc, x, y, radiusX * 2.5, radiusY * 2.5);
    }

    function castBoxShadow(x: number, y: number, width: number, height: number): void {
        const { left, right, top, bottom } = SOFT_BOX;
        const shadow = new NineSliceSprite({ texture: softBox, leftWidth: left, rightWidth: right, topHeight: top, bottomHeight: bottom });
        shadow.position.set(x - left / 2, y - top / 2);
        shadow.setSize(width + left, height + top);
        shadow.tint = GROUND_SHADOW.color;
        shadow.alpha = GROUND_SHADOW.alpha;
        shadows.addChild(shadow);
    }

    function castSoftShadow(texture: Texture, x: number, y: number, width: number, height: number): void {
        const shadow = new Sprite(texture);
        shadow.anchor.set(0.5);
        shadow.position.set(x, y);
        shadow.setSize(width, height);
        shadow.tint = GROUND_SHADOW.color;
        shadow.alpha = GROUND_SHADOW.alpha;
        shadows.addChild(shadow);
    }

    function castSilhouette(texture: Texture, x: number, baseY: number, height = 0): Sprite {
        const reach = height * GROUND_SHADOW.length;
        const laidDown = new Container({
            x: x - Math.sin(GROUND_SHADOW.lean) * reach,
            y: baseY - Math.cos(GROUND_SHADOW.lean) * reach,
            scale: { x: 1, y: GROUND_SHADOW.length },
            skew: { x: GROUND_SHADOW.lean, y: 0 },
            alpha: GROUND_SHADOW.alpha * SILHOUETTE_STRENGTH,
        });
        const silhouette = new Sprite(texture);
        silhouette.anchor.set(0.5, height > 0 ? 0.5 : 1);
        silhouette.tint = GROUND_SHADOW.color;
        laidDown.addChild(silhouette);
        shadows.addChild(laidDown);
        return silhouette;
    }

    function animate(animation: Animation): void {
        animations.push(animation);
    }

    function update(frame: Frame): void {
        for (const animation of animations) animation(frame);
    }

    return { season, shadows, objects, withSnow, place, castRoundShadow, castBoxShadow, castSilhouette, animate, update };
}

function softDiscTexture(): Texture {
    return brushTexture(SOFT_DISC, SOFT_DISC, (brush) => {
        const middle = SOFT_DISC / 2;
        const gradient = brush.createRadialGradient(middle, middle, middle * GROUND_SHADOW.feather, middle, middle, middle);
        gradient.addColorStop(0, "white");
        gradient.addColorStop(1, "transparent");
        dab(brush, middle, middle, middle, middle, gradient);
    });
}

function softBoxTexture(): Texture {
    const { left, top } = SOFT_BOX;
    return brushTexture(left * 3, top * 3, (brush) => {
        brush.globalAlpha = 1 / SOFT_BOX_LAYERS;
        brush.fillStyle = "white";
        for (let layer = 0; layer < SOFT_BOX_LAYERS; layer++) {
            const inset = (layer / SOFT_BOX_LAYERS) * left;
            brush.beginPath();
            brush.roundRect(inset, inset, left * 3 - inset * 2, top * 3 - inset * 2, left - inset * 0.5);
            brush.fill();
        }
    });
}
