import type { Texture } from "pixi.js";
import type { Appearance } from "../../core/types";
import { brushTexture } from "../art/brush";
import type { Brush } from "../art/brush";
import { WALK } from "../tokens/motion";
import { PERSON_CANVAS } from "../tokens/scale";
import { paintFace, paintHand, paintHead, paintProfileEar } from "./body";
import { HAIR } from "./hair/hair";
import { BOTTOMS, HATS, NECKWEAR, SHOES, TOPS } from "./outfit/wardrobe";
import { standing, walking } from "./skeleton";
import type { Arm, Leg, Side, Skeleton } from "./skeleton";

export interface PersonFrames {
    idle: Texture;
    blink: Texture;
    walk: Texture[];
}

export function createPersonFrames(appearance: Appearance, side: Side): PersonFrames {
    const paint = (skeleton: Skeleton) => personTexture(appearance, skeleton);
    return {
        idle: paint(standing(side)),
        blink: paint(standing(side, true)),
        walk: Array.from({ length: WALK.frames }, (_, frame) => paint(walking(side, (frame / WALK.frames) * Math.PI * 2))),
    };
}

export function destroyPersonFrames({ idle, blink, walk }: PersonFrames): void {
    for (const texture of [idle, blink, ...walk]) texture.destroy(true);
}

function personTexture(appearance: Appearance, skeleton: Skeleton): Texture {
    const { width, height, ground } = PERSON_CANVAS;
    return brushTexture(width, height, (brush) => {
        brush.translate(width / 2, ground);
        paintPerson(brush, appearance, skeleton);
    });
}

function paintPerson(brush: Brush, { gender, hair, outfit }: Appearance, { side, rise, legs, arms, areEyesClosed }: Skeleton): void {
    const isProfile = side === "side";
    const top = TOPS[outfit.top];
    const bottom = BOTTOMS[outfit.bottom];
    const [nearLeg, farLeg] = legs;
    const [nearArm, farArm] = arms;

    function paintLeg(leg: Leg, isFar: boolean): void {
        bottom.paintLeg(brush, leg, isFar);
        SHOES[outfit.shoes].paintShoe(brush, leg.foot, side);
    }

    function paintArm(arm: Arm): void {
        top.paintSleeve(brush, arm);
        paintHand(brush, arm.hand);
    }

    function paintUpperBody(paint: () => void): void {
        brush.save();
        brush.translate(0, -rise);
        paint();
        brush.restore();
    }

    paintLeg(farLeg, isProfile);
    if (isProfile) paintUpperBody(() => paintArm(farArm));
    paintLeg(nearLeg, false);
    paintUpperBody(() => {
        if (!isProfile) arms.forEach(paintArm);
        if (bottom.coversTop) {
            top.paintTorso(brush, side);
            bottom.paintWaist(brush, side);
        } else {
            bottom.paintWaist(brush, side);
            top.paintTorso(brush, side);
        }
        if (isProfile) paintArm(nearArm);
        if (outfit.neckwear) NECKWEAR[outfit.neckwear].paintWrap(brush, side);
        HAIR[hair].paintBehindHead(brush, side);
        paintHead(brush, side);
        paintFace(brush, side, gender, areEyesClosed);
        HAIR[hair].paintOverHead(brush, side);
        if (isProfile) paintProfileEar(brush);
        if (outfit.hat) HATS[outfit.hat].paint(brush, side);
    });
}
