import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../../core/grid";
import type { AreaDef, Season } from "../../core/types";
import { spriteTexture } from "../art/pixels";
import type { Palette } from "../art/pixels";
import { between } from "../art/random";

interface Drifting {
    rows: string[];
    palettes: Palette[];
    count: number;
    fallSpeed: [number, number];
    driftSpeed: [number, number];
}

const DRIFTING: Record<Season, Drifting | null> = {
    spring: {
        rows: [".p.", "ppP"],
        palettes: [{ p: "#FBD0DF", P: "#E58FB2" }],
        count: 34,
        fallSpeed: [9, 17],
        driftSpeed: [8, 18],
    },
    summer: {
        rows: ["w.w", ".w.", ".g."],
        palettes: [{ w: "#FFFDF0", g: "#D9C98A" }],
        count: 16,
        fallSpeed: [2, 5],
        driftSpeed: [6, 13],
    },
    autumn: {
        rows: ["..a.", ".aA.", "aAa.", "b..."],
        palettes: [
            { a: "#EE8A3C", A: "#D9622B", b: "#7A4B2A" },
            { a: "#F2C548", A: "#E0A52E", b: "#7A4B2A" },
            { a: "#C9503A", A: "#9A3626", b: "#5A2A1E" },
        ],
        count: 44,
        fallSpeed: [12, 22],
        driftSpeed: [12, 26],
    },
    winter: null,
};

export function createDrifting(area: AreaDef, season: Season) {
    const container = new Container();
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const drifting = DRIFTING[season];
    const pieces = drifting ? scatter(drifting) : [];

    function scatter({ rows, palettes, count, fallSpeed, driftSpeed }: Drifting) {
        const textures = palettes.map((palette) => spriteTexture(rows, palette));
        return Array.from({ length: count }, (_, index) => {
            const sprite = new Sprite(textures[index % textures.length]);
            sprite.anchor.set(0.5);
            sprite.position.set(between(0, width), between(0, height));
            container.addChild(sprite);
            return { sprite, fallSpeed: between(...fallSpeed), driftSpeed: between(...driftSpeed), phase: between(0, 6) };
        });
    }

    function update(seconds: number, dt: number): void {
        for (const piece of pieces) {
            const sway = Math.sin(seconds * 1.6 + piece.phase);
            piece.sprite.x += (piece.driftSpeed + sway * 10) * dt;
            piece.sprite.y += piece.fallSpeed * dt;
            piece.sprite.rotation = sway * 0.9;
            if (piece.sprite.x > width) piece.sprite.x = 0;
            if (piece.sprite.y > height) piece.sprite.y = 0;
        }
    }

    return { container, update };
}
