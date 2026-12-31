import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../../core/grid";
import type { PondDef, Season } from "../../core/types";
import { SEASONS } from "../../data/seasons";
import { brushTexture, dab } from "../art/brush";
import { spriteTexture } from "../art/pixels";
import { WATER_LILY } from "../tokens/plants";
import { createGlints } from "./glints";

const LILY_PAD = { width: 12, height: 7 };
const DUCK_ROWS = [
    "......ooo.....",
    ".....owwwo....",
    ".....owewyy...",
    ".....owwwo....",
    "oo..oowwwo....",
    "owoowwwwwwo...",
    "owwwwwWWwwo...",
    ".owwwWWwwwo...",
    "..oooooooo....",
];

export function createPond(pond: PondDef, season: Season) {
    const isFrozen = SEASONS[season].isSnowy;
    const container = new Container();
    const left = pond.column * TILE_SIZE;
    const top = pond.row * TILE_SIZE;
    const width = pond.columns * TILE_SIZE;
    const height = pond.rows * TILE_SIZE;
    const centerX = left + width / 2;
    const centerY = top + height / 2 + 4;

    const glints = createGlints(pond);
    container.addChild(glints.container);

    const padTexture = lilyPadTexture();
    for (const { x, y } of isFrozen ? [] : pond.lilyPads) {
        const pad = new Sprite(padTexture);
        pad.position.set(left + x, top + y);
        container.addChild(pad);
    }

    const duck = new Sprite(
        spriteTexture(DUCK_ROWS, { o: "#5B4A3F", w: "#FFFDF5", W: "#DDD5C4", e: "#2B1A12", y: "#F2A33D" }),
    );
    duck.anchor.set(0.5, 1);
    duck.visible = pond.hasDuck === true && !isFrozen;
    container.addChild(duck);

    function update(seconds: number): void {
        glints.update(seconds);
        const swim = seconds * 0.28;
        duck.position.set(centerX + Math.cos(swim) * 27, centerY + 4 + Math.sin(swim) * 11 + Math.sin(seconds * 2.4) * 0.6);
        duck.scale.x = Math.sin(swim) > 0 ? -1 : 1;
    }

    return { container, update };
}

const lilyPadTexture = () =>
    brushTexture(LILY_PAD.width, LILY_PAD.height, (brush) => {
        const { width, height } = LILY_PAD;
        for (const [color, inset] of [[WATER_LILY.dark, 0], [WATER_LILY.base, 0.5]] as const) {
            brush.fillStyle = color;
            brush.beginPath();
            brush.moveTo(width / 2, height / 2);
            brush.ellipse(width / 2, height / 2 - inset, width / 2 - inset, height / 2 - inset, 0, -0.2, Math.PI * 2 - 0.75);
            brush.fill();
        }
        dab(brush, width * 0.36, height * 0.34, width * 0.2, height * 0.1, WATER_LILY.light);
    });
