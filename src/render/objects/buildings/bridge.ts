import { toBox } from "../../../core/grid";
import type { TileRect } from "../../../core/types";
import { paintTexture } from "../../art/pixels";
import type { PixelPainter } from "../../art/pixels";
import { hash } from "../../art/random";
import { WOOD } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import type { Stage } from "../shared/stage";

const PLANK_WIDTH = 5;
const DECK_THICKNESS = 5;

export function addBridge(stage: Stage, bridge: TileRect): void {
    const { x, y, width, height } = toBox(bridge);
    const centerX = x + width / 2;
    const deck = stage.place(deckTexture(width, height), centerX, y + height + DECK_THICKNESS);
    deck.zIndex = 0;
    const railing = stage.withSnow(railingTexture(width), 1);
    stage.place(railing, centerX, y + 2);
    stage.place(railing, centerX, y + height + 2);
}

function deckTexture(width: number, height: number) {
    return paintTexture(width, height + DECK_THICKNESS, (painter) => {
        painter.rect(0, height, width, DECK_THICKNESS, WOOD.outline);
        painter.rect(0, height, width, DECK_THICKNESS - 1.5, WOOD.dark);
        for (let x = 0; x < width; x += PLANK_WIDTH) paintPlank(painter, x, height);
    });
}

function paintPlank(painter: PixelPainter, x: number, height: number): void {
    const tone = hash(x, 5);
    painter.rect(x, 0, PLANK_WIDTH, height, WOOD.outline);
    painter.rect(x, 0.5, PLANK_WIDTH - 0.5, height - 1, tone > 0.75 ? WOOD.light : WOOD.base);
    painter.rect(x, 0.5, 0.5, height - 1, WOOD.light);
    painter.rect(x + 1.5 + tone * 2, 3 + tone * 20, 0.5, 8, WOOD.dark);
    for (const nailY of [3, height - 4]) painter.rect(x + 2, nailY, 1, 1, WOOD.outline);
}

function railingTexture(width: number) {
    return paintTexture(width, HEIGHT.fence, (painter) => {
        for (const y of [1, HEIGHT.fence * 0.5]) {
            painter.rect(0, y, width, 3, WOOD.outline);
            painter.rect(0.5, y + 0.5, width - 1, 2, WOOD.base);
            painter.rect(0.5, y + 0.5, width - 1, 0.5, WOOD.light);
        }
        for (let x = 0; x <= width - 4; x += (width - 4) / 5) {
            painter.box(x, 0, 4, HEIGHT.fence, WOOD.outline, WOOD.base, 0.5);
            painter.rect(x + 0.5, 0.5, 1, HEIGHT.fence - 1, WOOD.light);
        }
    });
}
