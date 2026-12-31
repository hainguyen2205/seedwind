import { Sprite } from "pixi.js";
import { brushTexture, curvedShape, line } from "../../art/brush";
import { between, pick } from "../../art/random";
import { SHEDDING } from "../../tokens/motion";
import type { LeafShades } from "../../tokens/plants";
import type { Stage } from "./stage";
import { createGustMeter } from "./wind";
import type { GustMeter, WindFlow } from "./wind";

interface Crown {
    x: number;
    baseY: number;
    halfWidth: number;
    lowest: number;
    highest: number;
}

interface Leaf {
    sprite: Sprite;
    x: number;
    groundY: number;
    height: number;
    fall: number;
    haste: number;
    phase: number;
    age: number;
    restingFor: number;
}

const LEAF = { width: 5, height: 4 };

export function createShedding(stage: Stage, foliage: LeafShades[]) {
    const textures = foliage.flatMap(([, dark, base, light, shine]) => [leafTexture(base, dark), leafTexture(light, base), leafTexture(shine, light)]);
    const crowns: (Crown & { gust: GustMeter })[] = [];
    const flying: Leaf[] = [];
    const spare: Sprite[] = [];
    const leavesPerSecond = SHEDDING.perTree[stage.season];

    function letGo({ x, baseY, halfWidth, lowest, highest }: Crown): void {
        const sprite = spare.pop() ?? stage.objects.addChild(new Sprite());
        sprite.texture = pick(textures);
        sprite.anchor.set(0.5);
        sprite.visible = true;
        flying.push({
            sprite,
            x: x + between(-halfWidth, halfWidth),
            groundY: baseY + between(-5, 10),
            height: between(lowest, highest),
            fall: between(...SHEDDING.fall),
            haste: between(0.7, 1.35),
            phase: between(0, 6),
            age: 0,
            restingFor: 0,
        });
    }

    function fly(leaf: Leaf, wind: WindFlow, dt: number): void {
        const { sprite } = leaf;
        leaf.age += dt;
        const isFlying = leaf.height > 0;
        const grip = isFlying ? 1 : SHEDDING.groundSlide * Math.max(0, wind.strength - 1);
        const speed = wind.strength * SHEDDING.carry * leaf.haste * grip;
        leaf.x += wind.x * speed * dt;
        leaf.groundY += wind.y * speed * dt;
        const flutter = Math.sin(leaf.age * SHEDDING.flutterSpeed + leaf.phase);
        if (isFlying) {
            leaf.height = Math.max(0, leaf.height - (leaf.fall * (1 + flutter * 0.6) * dt) / (1 + wind.strength * SHEDDING.lift));
            sprite.rotation = leaf.phase + flutter * 0.9 + leaf.age * wind.strength * 0.8;
            sprite.scale.y = 0.45 + 0.55 * Math.abs(Math.cos(leaf.age * SHEDDING.flutterSpeed * 0.8 + leaf.phase));
        } else leaf.restingFor += dt;
        sprite.position.set(leaf.x + (isFlying ? flutter * 2.5 : 0), leaf.groundY - leaf.height);
        sprite.zIndex = leaf.groundY;
        sprite.alpha = Math.min(1, leaf.age * 4, Math.max(0, SHEDDING.restSeconds - leaf.restingFor));
    }

    stage.animate(({ player, wind, dt }) => {
        for (const crown of crowns) {
            const isNear = Math.abs(crown.x - player.x) < SHEDDING.reach.x && Math.abs(crown.baseY - player.y) < SHEDDING.reach.y;
            if (!isNear || flying.length >= SHEDDING.mostLeaves) continue;
            const power = crown.gust.power(wind);
            if (Math.random() < leavesPerSecond * (SHEDDING.inStillAir + power * power) * dt) letGo(crown);
        }
        for (let index = flying.length - 1; index >= 0; index--) {
            const leaf = flying[index];
            fly(leaf, wind, dt);
            if (leaf.restingFor < SHEDDING.restSeconds) continue;
            leaf.sprite.visible = false;
            spare.push(leaf.sprite);
            flying.splice(index, 1);
        }
    });

    return (crown: Crown): void => {
        crowns.push({ ...crown, gust: createGustMeter(crown.x, crown.baseY) });
    };
}

const leafTexture = (color: string, vein: string) =>
    brushTexture(LEAF.width, LEAF.height, (brush) => {
        curvedShape(brush, [[0.5, 2.2], [2, 0.2, 4.6, 1.6], [3, 4, 0.5, 2.2]], color);
        line(brush, [[0.7, 2.2], [3.8, 1.8]], 0.3, vein);
    });
