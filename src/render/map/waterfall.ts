import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import { RISE_HEIGHT, TILE_SIZE } from "../../core/grid";
import { createRandom } from "../../core/rng";
import type { Season, WaterfallDef } from "../../core/types";
import { SEASONS } from "../../data/seasons";
import { brushTexture, dab, line, ring, roundLight } from "../art/brush";
import type { Brush } from "../art/brush";
import { GROUND_COLORS } from "../tokens/ground";
import { MOSS, SNOW, STONE } from "../tokens/materials";
import { WATERFALL } from "../tokens/motion";

const SIDE = 16;
const LIP = 6;
const POOL = 22;
const STREAK = { width: 3, height: 11 };
const TOP_ROCKS = [
    { inward: -4.5, y: 2.5, radius: 5 },
    { inward: -2, y: 12, radius: 6.6 },
];
const FOOT_ROCKS = [
    { inward: -6, y: -1, radius: 5.4 },
    { inward: 1.5, y: 1, radius: 7.6 },
    { inward: 9, y: 5.5, radius: 3.6 },
];

export function createWaterfall({ column, row, columns, rise }: WaterfallDef, season: Season) {
    const { foam } = GROUND_COLORS[season].water;
    const isFrozen = SEASONS[season].isSnowy;
    const width = columns * TILE_SIZE;
    const drop = RISE_HEIGHT[rise];
    const random = createRandom(column * 7 + row);
    const container = new Container({ x: column * TILE_SIZE, y: row * TILE_SIZE });

    const curtain = new Sprite(curtainTexture(width, drop, season));
    curtain.position.set(-SIDE, -LIP);
    const streakTexture = brushTexture(STREAK.width, STREAK.height, (brush) =>
        dab(brush, STREAK.width / 2, STREAK.height / 2, 0.75, STREAK.height / 2, foam),
    );
    const streaks = Array.from({ length: isFrozen ? 0 : WATERFALL.streaks }, (_, index) => {
        const sprite = new Sprite(streakTexture);
        sprite.anchor.set(0.5);
        sprite.x = ((index + 0.5) / WATERFALL.streaks) * (width - 8) + 4 + (random() - 0.5) * 2;
        return { sprite, start: random(), speed: WATERFALL.speed * (0.8 + random() * 0.4) };
    });
    const puffTexture = brushTexture(14, 9, (brush) => dab(brush, 7, 4.5, 6.4, 3.9, foam));
    const puffs = Array.from({ length: isFrozen ? 0 : WATERFALL.puffs }, (_, index) => {
        const sprite = new Sprite(puffTexture);
        sprite.anchor.set(0.5);
        sprite.position.set(((index + 0.5) / WATERFALL.puffs) * (width - 4) + 2, drop + 1 + random() * 3);
        return { sprite, phase: random() * 6 };
    });
    const rippleTexture = brushTexture(width, 14, (brush) => ring(brush, width / 2, 7, width / 2 - 3, 5.4, 1, foam));
    const ripples = Array.from({ length: isFrozen ? 0 : WATERFALL.ripples }, (_, index) => {
        const sprite = new Sprite(rippleTexture);
        sprite.anchor.set(0.5);
        sprite.x = width / 2;
        return { sprite, start: index / WATERFALL.ripples };
    });
    const rocks = new Sprite(rocksTexture(width, drop, isFrozen));
    rocks.position.set(-SIDE, -LIP);
    container.addChild(...ripples.map(({ sprite }) => sprite), curtain, ...[...streaks, ...puffs].map(({ sprite }) => sprite), rocks);

    function update(seconds: number): void {
        for (const { sprite, start, speed } of streaks) {
            const fallen = (start + seconds * speed) % 1;
            sprite.y = fallen * fallen * drop;
            sprite.alpha = Math.sin(fallen * Math.PI) * 0.8;
        }
        for (const { sprite, phase } of puffs) {
            sprite.scale.set(1 + Math.sin(seconds * WATERFALL.churn + phase) * 0.14);
            sprite.alpha = 0.72 + Math.sin(seconds * WATERFALL.churn * 0.7 + phase) * 0.16;
        }
        for (const { sprite, start } of ripples) {
            const spread = (start + seconds * WATERFALL.rippleSpeed) % 1;
            sprite.y = drop + 5 + spread * 11;
            sprite.scale.set(0.74 + spread * 0.18, 0.6 + spread * 0.5);
            sprite.alpha = Math.sin(spread * Math.PI) * 0.45;
        }
    }

    return { container, update };
}

function curtainTexture(width: number, drop: number, season: Season): Texture {
    const { foam, shallow, base, deep } = GROUND_COLORS[season].water;
    const height = LIP + drop;
    return brushTexture(width + SIDE * 2, height + POOL, (brush) => {
        const random = createRandom(29);
        const falling = brush.createLinearGradient(0, 0, 0, height);
        falling.addColorStop(0, base);
        falling.addColorStop(LIP / height, shallow);
        falling.addColorStop(0.42, base);
        falling.addColorStop(0.8, shallow);
        falling.addColorStop(1, foam);
        brush.fillStyle = falling;
        brush.beginPath();
        brush.moveTo(SIDE - 2, LIP - 3);
        brush.quadraticCurveTo(SIDE + width / 2, LIP + 1.5, SIDE + width + 2, LIP - 3);
        brush.lineTo(SIDE + width + 1, height);
        brush.quadraticCurveTo(SIDE + width / 2, height + 5, SIDE - 1, height);
        brush.fill();
        for (let x = SIDE; x < SIDE + width; x += 1.5 + random() * 1.6) {
            const from = LIP + random() * 7;
            const to = from + 7 + random() * 12;
            const sway = (random() - 0.5) * 1.2;
            const tone = random();
            brush.globalAlpha = 0.35 + random() * 0.45;
            line(brush, [[x, from], [x + sway, Math.min(height + 1, to)]], 0.7 + random() * 1.2, tone > 0.62 ? foam : tone > 0.28 ? shallow : deep);
        }
        brush.globalAlpha = 0.5;
        line(brush, archedLip(width), 0.8, foam);
        brush.globalAlpha = 1;
        paintFoam(brush, width, height, foam, random);
    });
}

function archedLip(width: number): [number, number][] {
    return Array.from({ length: 13 }, (_, index) => {
        const along = index / 12;
        return [SIDE + along * width, LIP - 1.4 + Math.sin(along * Math.PI) * 2.2];
    });
}

function paintFoam(brush: Brush, width: number, height: number, foam: string, random: () => number): void {
    for (let index = 0; index < 26; index++) {
        const along = random();
        const bulge = Math.sin(along * Math.PI) * 4.5;
        brush.globalAlpha = 0.4 + random() * 0.45;
        dab(brush, SIDE + along * width, height + bulge * random() + 0.5, 2.2 + random() * 3.2, 1.3 + random() * 1.6, foam);
    }
    brush.globalAlpha = 1;
}

function rocksTexture(width: number, drop: number, isSnowy: boolean): Texture {
    return brushTexture(width + SIDE * 2, LIP + drop + POOL, (brush) => {
        const rocks = [...TOP_ROCKS.filter(({ y }) => y < drop / 2 + 2), ...FOOT_ROCKS.map((rock) => ({ ...rock, y: rock.y + drop }))];
        for (const side of [-1, 1]) {
            for (const { inward, y, radius } of rocks) {
                const x = side < 0 ? SIDE + inward : SIDE + width - inward;
                paintRock(brush, x, LIP + y, radius, isSnowy);
            }
        }
    });
}

function paintRock(brush: Brush, x: number, y: number, radius: number, isSnowy: boolean): void {
    const cover = isSnowy ? { dark: SNOW.shade, base: SNOW.light } : MOSS;
    dab(brush, x, y + 0.4, radius, radius * 0.78, STONE.outline);
    dab(brush, x, y, radius - 0.6, radius * 0.72, roundLight(brush, x, y, radius, radius * 0.75, [STONE.light, STONE.base, STONE.deep]));
    if (radius < 5) return;
    dab(brush, x - 0.6, y - radius * 0.42, radius * 0.6, radius * 0.24, cover.dark);
    dab(brush, x - 0.9, y - radius * 0.48, radius * 0.48, radius * 0.18, cover.base);
}
