import { Container, Graphics, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import { createRandom } from "../core/rng";
import type { PlayerState } from "../core/types";
import { isInside, TILE_SIZE } from "../data/areas";
import type { AreaDef } from "../data/areas";
import type { PropDef, PropKind } from "../data/props";
import type { SeasonLook } from "../data/seasons";
import {
    barrelTexture,
    CHIMNEY_TOP,
    fenceEndTexture,
    fencePostTexture,
    fenceRailTexture,
    HOUSE_SIZE,
    houseTexture,
    mailboxTexture,
    scarecrowTexture,
    signTexture,
} from "./art/buildings";
import {
    bareCanopyTexture,
    bushTexture,
    CANOPY_SIZE,
    canopyTexture,
    cropTexture,
    flowerTexture,
    grassTuftTexture,
    reedTexture,
    rockTexture,
    stumpTexture,
    trunkTexture,
} from "./art/nature";
import { snowCapped } from "./art/snow";
import { QUARTER_TURN, SAILS_HEIGHT, TOWER_SIZE, windmillSailFrames, windmillTowerTexture } from "./art/windmill";
import { isGrassAround } from "./tiles";

const PLANT_COUNT = 190;
const BRUSH_DISTANCE = 11;
const HIDDEN_PLAYER_ALPHA = 0.5;
const CANOPY_BOTTOM = 16;

interface SwayingPlant {
    sprite: Sprite;
    phase: number;
    push: number;
}

interface WindmillSails {
    sprite: Sprite;
    frames: Texture[];
}

interface Canopy {
    sprite: Sprite;
    phase: number;
}

interface Cover {
    sprites: Sprite[];
    x: number;
    top: number;
    baseY: number;
    width: number;
}

type SimplePropKind = Exclude<PropKind, "cherry_tree" | "oak_tree" | "windmill">;

export function createScenery(area: AreaDef, look: SeasonLook) {
    const shadows = new Container();
    const objects = new Container({ sortableChildren: true });
    const plants: SwayingPlant[] = [];
    const canopies: Canopy[] = [];
    const covers: Cover[] = [];
    const windmills: WindmillSails[] = [];

    function withSnow(texture: Texture, depth: number): Texture {
        return look.isSnowy ? snowCapped(texture, depth) : texture;
    }

    function place(texture: Texture, x: number, baseY: number, sinksBy = 0): Sprite {
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5, 1);
        sprite.position.set(x, baseY + sinksBy);
        sprite.zIndex = baseY;
        objects.addChild(sprite);
        return sprite;
    }

    function castShadow(x: number, y: number, radiusX: number, radiusY: number): void {
        shadows.addChild(new Graphics().ellipse(x, y, radiusX, radiusY).fill({ color: "#1D3B1A", alpha: 0.24 }));
    }

    function plantSwaying(texture: Texture, x: number, baseY: number): void {
        plants.push({ sprite: place(texture, x, baseY), phase: x * 0.05 + baseY * 0.03, push: 0 });
    }

    function addHouse(): void {
        const x = (area.house.column + area.house.columns / 2) * TILE_SIZE;
        const baseY = (area.house.row + area.house.rows) * TILE_SIZE;
        shadows.addChild(
            new Graphics().roundRect(x - 46, baseY - 6, 104, 12, 5).fill({ color: "#1D3B1A", alpha: 0.24 }),
        );
        const sprite = place(withSnow(houseTexture(look), 2), x, baseY, 2);
        covers.push({ sprites: [sprite], x, top: baseY - HOUSE_SIZE.height, baseY, width: HOUSE_SIZE.width });
    }

    function addFences(): void {
        const rail = withSnow(fenceRailTexture(), 1);
        const post = withSnow(fencePostTexture(), 1);
        const end = withSnow(fenceEndTexture(), 1);
        for (let column = 0; column < area.columns; column++) {
            const x = (column + 0.5) * TILE_SIZE;
            place(rail, x, TILE_SIZE - 3);
            place(rail, x, area.rows * TILE_SIZE - 3);
        }
        for (let row = 1; row < area.rows - 1; row++) {
            const baseY = (row + 1) * TILE_SIZE - 3;
            place(post, TILE_SIZE / 2, baseY, 8);
            const rightX = (area.columns - 0.5) * TILE_SIZE;
            if (row === area.exit.row - 1) place(end, rightX, baseY);
            else if (row !== area.exit.row) place(post, rightX, baseY, 8);
        }
    }

    function addTree(prop: PropDef, trunk: Texture, seed: number): void {
        const x = (prop.column + 0.5) * TILE_SIZE;
        const baseY = (prop.row + 1) * TILE_SIZE;
        castShadow(x + 3, baseY - 2, 20, 7);
        place(trunk, x, baseY, 1);
        const leaves = prop.kind === "cherry_tree" ? look.cherryLeaves : look.oakLeaves;
        const canopy = leaves ? canopyTexture(leaves, seed) : bareCanopyTexture(seed);
        const sprite = place(withSnow(canopy, leaves ? 3 : 1), x, baseY);
        sprite.y = baseY - CANOPY_BOTTOM;
        sprite.zIndex = baseY + 0.1;
        canopies.push({ sprite, phase: seed });
        const top = baseY - CANOPY_BOTTOM - CANOPY_SIZE.height;
        covers.push({ sprites: [sprite], x, top, baseY, width: CANOPY_SIZE.width });
    }

    function addWindmill(prop: PropDef): void {
        const x = (prop.column + 0.5) * TILE_SIZE;
        const baseY = (prop.row + 1) * TILE_SIZE;
        castShadow(x + 5, baseY - 3, 28, 7);
        const tower = place(withSnow(windmillTowerTexture(look.roof), 2), x, baseY, 1);
        const frames = windmillSailFrames();
        const sprite = place(frames[0], x, baseY);
        sprite.anchor.set(0.5);
        sprite.y = baseY - SAILS_HEIGHT;
        sprite.zIndex = baseY + 0.1;
        windmills.push({ sprite, frames });
        covers.push({ sprites: [tower, sprite], x, top: baseY - TOWER_SIZE.height, baseY, width: TOWER_SIZE.width });
    }

    function addProps(): void {
        const trunk = trunkTexture();
        const textures: Record<SimplePropKind, Texture> = {
            bush: withSnow(bushTexture(look, 3), 2),
            rock: withSnow(rockTexture(), 2),
            stump: withSnow(stumpTexture(), 2),
            mailbox: withSnow(mailboxTexture(look.grass.edge), 1),
            barrel: withSnow(barrelTexture(), 1),
            sign: withSnow(signTexture(look.grass.edge), 1),
            scarecrow: withSnow(scarecrowTexture(), 1),
        };
        area.props.forEach((prop, index) => {
            if (prop.kind === "cherry_tree" || prop.kind === "oak_tree") {
                addTree(prop, trunk, index + 11);
                return;
            }
            if (prop.kind === "windmill") {
                addWindmill(prop);
                return;
            }
            const texture = textures[prop.kind];
            const x = (prop.column + 0.5) * TILE_SIZE;
            const baseY = (prop.row + 1) * TILE_SIZE;
            castShadow(x + 1, baseY - 1, texture.width * 0.45, 3);
            place(texture, x, baseY, 1);
        });
    }

    function addCrops(): void {
        for (const crop of area.crops) {
            const kind = crop.plot === "sprout" ? "sprout" : look.crops[crop.plot];
            const texture = withSnow(cropTexture(kind), 1);
            for (let row = crop.row; row < crop.row + crop.rows; row++) {
                for (let column = crop.column; column < crop.column + crop.columns; column++) {
                    plantSwaying(texture, (column + 0.5) * TILE_SIZE, (row + 1) * TILE_SIZE - 2);
                }
            }
        }
    }

    function isNearProp(x: number, baseY: number): boolean {
        return area.props.some((prop) => {
            const dx = (prop.column + 0.5) * TILE_SIZE - x;
            const dy = (prop.row + 1) * TILE_SIZE - baseY;
            return Math.abs(dx) < 18 && dy > -9 && dy < 14;
        });
    }

    function addWildPlants(): void {
        const random = createRandom(21);
        const tuft = grassTuftTexture(look.tuft);
        const flowers = look.flowers.map(({ petal, center }) => flowerTexture(petal, center, look.flowerStem));
        for (let i = 0; i < PLANT_COUNT; i++) {
            const x = Math.round(TILE_SIZE + random() * (area.columns - 2) * TILE_SIZE);
            const baseY = Math.round(TILE_SIZE * 1.5 + random() * (area.rows - 3) * TILE_SIZE);
            const isUnderHouse = isInside(area.house, Math.floor(x / TILE_SIZE), Math.floor(baseY / TILE_SIZE));
            if (isUnderHouse || isNearProp(x, baseY) || !isGrassAround(area, x, baseY)) continue;
            if (i % 3 !== 0) {
                plantSwaying(tuft, x, baseY);
                continue;
            }
            if (flowers.length === 0) continue;
            const flower = flowers[Math.floor(random() * flowers.length)];
            for (const [dx, dy] of [[0, 0], [7, 3], [-6, 4]]) {
                if (isGrassAround(area, x + dx, baseY + dy)) plantSwaying(flower, x + dx, baseY + dy);
            }
        }
    }

    function addReeds(): void {
        const reeds = reedTexture(look.reed);
        const left = area.pond.column * TILE_SIZE;
        const bottom = (area.pond.row + area.pond.rows) * TILE_SIZE;
        for (const [dx, dy] of [[6, -8], [15, -1], [100, -3], [109, -14], [4, -62]]) {
            plantSwaying(reeds, left + dx, bottom + dy);
        }
    }

    addHouse();
    addFences();
    addProps();
    addCrops();
    addWildPlants();
    addReeds();

    const chimney = {
        x: (area.house.column + area.house.columns / 2) * TILE_SIZE - HOUSE_SIZE.width / 2 + CHIMNEY_TOP.x,
        y: (area.house.row + area.house.rows) * TILE_SIZE - HOUSE_SIZE.height + CHIMNEY_TOP.y,
    };

    function update(player: PlayerState, seconds: number, dt: number): void {
        const easing = 1 - Math.exp(-10 * dt);
        for (const plant of plants) {
            const dx = plant.sprite.x - player.x;
            const dy = plant.sprite.y - player.y;
            const closeness = Math.max(0, 1 - Math.hypot(dx, dy) / BRUSH_DISTANCE);
            plant.push += (Math.sign(dx || 1) * closeness * 0.9 - plant.push) * easing;
            plant.sprite.skew.x = -plant.push - Math.sin(seconds * 1.8 + plant.phase) * 0.07;
        }
        const windTurn = seconds * 0.8 + Math.sin(seconds * 0.35) * 0.9;
        for (const { sprite, frames } of windmills) {
            sprite.texture = frames[Math.floor((windTurn / QUARTER_TURN) * frames.length) % frames.length];
        }
        for (const canopy of canopies) {
            canopy.sprite.skew.x = Math.sin(seconds * 1.1 + canopy.phase) * 0.025;
        }
        for (const cover of covers) {
            const isPlayerHidden =
                player.y < cover.baseY &&
                player.y > cover.top + 8 &&
                Math.abs(player.x - cover.x) < cover.width / 2 - 2;
            for (const sprite of cover.sprites) {
                sprite.alpha += ((isPlayerHidden ? HIDDEN_PLAYER_ALPHA : 1) - sprite.alpha) * easing;
            }
        }
    }

    return { shadows, objects, chimney, update };
}
