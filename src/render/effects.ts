import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { TileKind } from "../core/types";
import { paintTexture, spriteTexture } from "./art/pixels";
import { between, pick } from "./art/random";

interface Particle {
    sprite: Sprite;
    velocityX: number;
    velocityY: number;
    gravity: number;
    growth: number;
    age: number;
    lifetime: number;
    opacity: number;
}

export type StepSurface = Exclude<TileKind, "grass" | "pasture"> | "snow" | "puddle";

const FOOTPRINT_COLOR = "#A9BCCD";
const STEP_COLORS: Record<StepSurface, string[]> = {
    path: ["#F6ECD0", "#EBD8A8", "#FFF8E6"],
    soil: ["#C89A62", "#B5824A", "#DDB584"],
    water: ["#BFE6F2"],
    yard: ["#F6ECD0", "#EBD8A8"],
    stone: ["#D8D6CC", "#C4C2B8"],
    sand: ["#F6ECD0", "#EBD8A8"],
    old_paving: ["#D8D6CC", "#C4C2B8"],
    plaza: ["#D8D6CC", "#C4C2B8"],
    stairs: ["#D8D6CC", "#C4C2B8"],
    cliff: ["#D8D6CC", "#C4C2B8"],
    bridge: ["#D19A5C", "#B07A45"],
    deck: ["#D19A5C", "#B07A45"],
    snow: ["#FFFFFF", "#DCE8F1"],
    puddle: ["#CFE9F5", "#8FBFDC"],
};

export function createEffects() {
    const container = new Container();
    const puff = paintTexture(6, 6, (painter) => painter.disc(3, 3, 3, 3, "#FFFFFF"));
    const blade = paintTexture(2, 2, (painter) => painter.rect(0, 0, 2, 2, "#FFFFFF"));
    const ripple = spriteTexture([".www.", "w...w", ".www."], { w: "#FFFFFF" });
    const active: Particle[] = [];
    let isLeftFoot = false;
    const resting: Sprite[] = [];

    function emit(texture: Texture, x: number, y: number, color: string, motion: Omit<Particle, "sprite" | "age">) {
        const sprite = resting.pop() ?? new Sprite();
        sprite.texture = texture;
        sprite.anchor.set(0.5);
        sprite.position.set(x, y);
        sprite.tint = color;
        sprite.scale.set(1);
        sprite.alpha = motion.opacity;
        container.addChild(sprite);
        active.push({ sprite, age: 0, ...motion });
    }

    function kickUpBits(x: number, y: number, colors: string[]): void {
        for (let i = 0; i < 5; i++) {
            emit(blade, x + between(-4, 4), y - 1, pick(colors), {
                velocityX: between(-14, 14),
                velocityY: between(-34, -18),
                gravity: 120,
                growth: 0,
                lifetime: between(0.35, 0.6),
                opacity: 1,
            });
        }
    }

    function kickUpDust(x: number, y: number, colors: string[]): void {
        for (let i = 0; i < 4; i++) {
            emit(puff, x + between(-4, 4), y - 1, pick(colors), {
                velocityX: between(-14, 14),
                velocityY: between(-12, -4),
                gravity: 0,
                growth: 0.5,
                lifetime: between(0.35, 0.6),
                opacity: 0.9,
            });
        }
    }

    function footstep(x: number, y: number, surface: StepSurface): void {
        if (surface === "puddle") {
            kickUpBits(x, y, STEP_COLORS.puddle);
            splash(x, y);
            return;
        }
        if (surface === "snow") leaveFootprint(x, y);
        kickUpDust(x, y, STEP_COLORS[surface]);
    }

    function leaveFootprint(x: number, y: number): void {
        isLeftFoot = !isLeftFoot;
        emit(blade, x + (isLeftFoot ? -2 : 2), y - 1, FOOTPRINT_COLOR, {
            velocityX: 0,
            velocityY: 0,
            gravity: 0,
            growth: 0,
            lifetime: 7,
            opacity: 1,
        });
    }

    function splash(x: number, y: number): void {
        emit(ripple, x, y, "#DDF0FA", {
            velocityX: 0,
            velocityY: 0,
            gravity: 0,
            growth: 2.2,
            lifetime: between(0.25, 0.4),
            opacity: 0.6,
        });
    }

    function smoke(x: number, y: number): void {
        emit(puff, x + between(-1.5, 1.5), y, "#F4F1EC", {
            velocityX: between(3, 8),
            velocityY: between(-13, -9),
            gravity: 0,
            growth: 0.55,
            lifetime: between(2.2, 3),
            opacity: 0.6,
        });
    }

    function update(dt: number): void {
        for (let i = active.length - 1; i >= 0; i--) {
            const particle = active[i];
            particle.age += dt;
            if (particle.age >= particle.lifetime) {
                container.removeChild(particle.sprite);
                resting.push(particle.sprite);
                active.splice(i, 1);
                continue;
            }
            particle.velocityY += particle.gravity * dt;
            particle.sprite.x += particle.velocityX * dt;
            particle.sprite.y += particle.velocityY * dt;
            particle.sprite.scale.set(1 + particle.growth * particle.age);
            particle.sprite.alpha = particle.opacity * (1 - particle.age / particle.lifetime);
        }
    }

    return { container, footstep, kickUpBits, smoke, splash, update };
}
