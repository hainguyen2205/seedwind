import type { Texture } from "pixi.js";
import { toBox } from "../../../core/grid";
import type { DeckDef, DeckLook, Season } from "../../../core/types";
import { brushTexture, curve, dab, line, shape } from "../../art/brush";
import type { Brush, CurveStep, Point } from "../../art/brush";
import { hash } from "../../art/random";
import { DEEP_SHADOW } from "../../tokens/coast";
import { COMPASS, GROUND_COLORS } from "../../tokens/ground";
import { AGED_WOOD, MOSS, SANDSTONE, WOOD } from "../../tokens/materials";
import { SPIRIT_COLORS } from "../../tokens/spirits";
import { paintSpirit } from "../shared/spirit";
import type { Stage } from "../shared/stage";

const MARGIN = 6;
const PLANK = 5.4;
const PILE = { spacing: 36, height: 15 };
const QUAY_WALL = 9;
const QUAY_RINGS = [
    { from: 0.8, to: 0.985, stones: 28 },
    { from: 0.58, to: 0.79, stones: 20 },
];

type DeckPainter = (brush: Brush, width: number, height: number, season: Season) => void;

const PAINTERS: Record<DeckLook, DeckPainter> = { pier: paintPier, causeway: paintCauseway, round_quay: paintRoundQuay };

export function addDeck(stage: Stage, deck: DeckDef): void {
    const { x, y, width, height } = toBox(deck);
    const sprite = stage.place(stage.withSnow(deckTexture(deck.look, width, height, stage.season), 0), x + width / 2, y + height + MARGIN + PILE.height);
    sprite.zIndex = 0;
}

function deckTexture(look: DeckLook, width: number, height: number, season: Season): Texture {
    return brushTexture(width + MARGIN * 2, height + MARGIN * 2 + PILE.height, (brush) => {
        brush.translate(MARGIN, MARGIN);
        PAINTERS[look](brush, width, height, season);
    });
}

function paintPier(brush: Brush, width: number, height: number, season: Season): void {
    const isLong = height > width;
    brush.fillStyle = DEEP_SHADOW;
    brush.globalAlpha = 0.28;
    brush.fillRect(4, 10, width, height + 4);
    brush.globalAlpha = 1;
    if (!isLong) {
        for (let x = 6; x < width; x += PILE.spacing) {
            shape(brush, [[x - 2.6, height], [x + 2.6, height], [x + 2.6, height + PILE.height], [x - 2.6, height + PILE.height]], AGED_WOOD.base, AGED_WOOD.outline, 0.7);
            dab(brush, x, height + PILE.height, 4.4, 1.3, GROUND_COLORS[season].water.foam);
        }
    }
    const length = isLong ? height : width;
    for (let from = 0; from < length; from += PLANK) {
        const to = Math.min(length, from + PLANK);
        const board: Point[] = isLong ? [[0, from], [width, from], [width, to], [0, to]] : [[from, 0], [to, 0], [to, height], [from, height]];
        shape(brush, board, hash(Math.round(from), 3) > 0.7 ? WOOD.light : WOOD.base, WOOD.outline, 0.45);
    }
    if (isLong) {
        for (let y = 24; y < height - 8; y += PILE.spacing * 1.1) {
            for (const x of [0, width]) {
                shape(brush, [[x - 2.4, y - 9], [x + 2.4, y - 9], [x + 2.4, y + 4], [x - 2.4, y + 4]], WOOD.base, WOOD.outline, 0.7);
                dab(brush, x, y - 9, 2.4, 1.1, WOOD.light);
            }
        }
        return;
    }
    shape(brush, [[0, height], [width, height], [width, height + 4], [0, height + 4]], WOOD.dark, WOOD.outline, 0.7);
}

function paintCauseway(brush: Brush, width: number, height: number): void {
    let top = 0;
    for (let row = 0; top < height - 4; row++) {
        const slabHeight = Math.min(height - top, 8 + hash(row, 71) * 3);
        const cuts = hash(row, 72) < 0.35 ? [0, 1] : [0, 0.35 + hash(row, 73) * 0.3, 1];
        for (let index = 1; index < cuts.length; index++) {
            const left = width * cuts[index - 1] + (hash(row, 74) - 0.5) * 3 + 0.8;
            const slabWidth = width * (cuts[index] - cuts[index - 1]) - 1.6;
            paintSlab(brush, left, top + 1.2, slabWidth, slabHeight - 1, SANDSTONE.outline);
            paintSlab(brush, left, top, slabWidth, slabHeight - 1.4, stoneShade(hash(row * 3 + index, 75)));
        }
        top += slabHeight;
    }
    for (let index = 0; index < 8; index++) {
        dab(brush, 2 + hash(index, 76) * (width - 4), 3 + hash(index, 77) * (height - 6), 2.4, 1.2, index % 2 ? MOSS.base : MOSS.dark);
    }
}

function paintSlab(brush: Brush, x: number, y: number, width: number, height: number, color: string): void {
    brush.beginPath();
    brush.roundRect(x, y, width, height, 2.6);
    brush.fillStyle = color;
    brush.fill();
}

function stoneShade(tone: number): string {
    if (tone < 0.3) return SANDSTONE.light;
    return tone < 0.78 ? SANDSTONE.base : SANDSTONE.dark;
}

function paintRoundQuay(brush: Brush, width: number, height: number, season: Season): void {
    const middleX = width / 2;
    const middleY = height / 2;
    const pointAt = (reach: number, angle: number): Point => [middleX + Math.cos(angle) * middleX * reach, middleY + Math.sin(angle) * middleY * reach];
    const disc = (reach: number, color: string, drop = 0) => dab(brush, middleX, middleY + drop, middleX * reach, middleY * reach, color);

    brush.globalAlpha = 0.3;
    disc(1.05, DEEP_SHADOW, QUAY_WALL + 5);
    brush.globalAlpha = 1;
    disc(1.04, GROUND_COLORS[season].water.foam, QUAY_WALL + 2);
    disc(1, SANDSTONE.outline, QUAY_WALL);
    disc(0.985, SANDSTONE.deep, QUAY_WALL - 1);
    for (let index = 0; index < 26; index++) {
        const [x, y] = pointAt(0.99, (index / 26) * Math.PI);
        line(brush, [[x, y], [x, y + QUAY_WALL - 1]], 0.6, SANDSTONE.outline);
    }
    disc(1, SANDSTONE.outline);
    disc(0.985, SANDSTONE.deep);
    for (const { from, to, stones } of QUAY_RINGS) {
        for (let stone = 0; stone < stones; stone++) {
            if (hash(stone, stones) > 0.93) continue;
            const start = (stone / stones) * Math.PI * 2;
            const end = ((stone + 1) / stones) * Math.PI * 2;
            const middle = (start + end) / 2;
            const outline = [pointAt(from, start), pointAt(to, start), pointAt(to, middle), pointAt(to, end), pointAt(from, end), pointAt(from, middle)];
            shape(brush, outline, stoneShade(hash(stone * 7 + stones, 2)), SANDSTONE.outline, 0.7);
        }
    }
    disc(0.57, SANDSTONE.outline);
    disc(0.555, COMPASS.disc.light);
    paintWindSpiral(brush, pointAt);
    disc(0.22, COMPASS.groove);
    disc(0.205, SPIRIT_COLORS.fish.base);
    const emblem = { width: 21, height: 18 };
    paintSpirit(brush, "fish", middleX - emblem.width / 2, middleY - emblem.height / 2, emblem, { fill: COMPASS.disc.light, outline: SPIRIT_COLORS.fish.dark, outlineWidth: 1.2 });
    for (let index = 0; index < 20; index++) {
        const [x, y] = pointAt(0.95, hash(index, 41) * Math.PI * 2);
        dab(brush, x, y, 2 + hash(index, 42) * 4, 1.4 + hash(index, 43) * 1.6, index % 2 ? MOSS.base : MOSS.dark);
    }
}

function paintWindSpiral(brush: Brush, pointAt: (reach: number, angle: number) => Point): void {
    for (let arm = 0; arm < 3; arm++) {
        const steps = Array.from({ length: 31 }, (_, index): CurveStep => {
            const along = index / 30;
            return pointAt(0.2 + along * 0.33, (arm * Math.PI * 2) / 3 + along * 2.6);
        });
        curve(brush, steps, 3.4, COMPASS.wind.light);
        curve(brush, steps, 1, COMPASS.wind.dark);
    }
}
