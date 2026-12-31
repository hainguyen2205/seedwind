import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../../core/grid";
import type { Environment, Season, TilePoint } from "../../core/types";
import { spriteTexture } from "../art/pixels";

const BUTTERFLY_SEASONS: Season[] = ["spring", "summer"];
const BUTTERFLY_COLORS = ["#FFFFFF", "#FFD86B", "#9AD3EA", "#F2A7C3"];
const BUTTERFLY_FRAMES = [
    ["ww.ww", "wwbww", ".wbw.", "w.b.w"],
    [".w.w.", ".wbw.", "..b..", "..b.."],
];

export function createButterflies(homes: TilePoint[]) {
    const container = new Container();
    const butterflies = homes.map((home, index) => {
        const color = BUTTERFLY_COLORS[index % BUTTERFLY_COLORS.length];
        const frames = BUTTERFLY_FRAMES.map((rows) => spriteTexture(rows, { w: color, b: "#4A2F1E" }));
        const sprite = new Sprite(frames[0]);
        sprite.anchor.set(0.5);
        container.addChild(sprite);
        return { sprite, frames, homeX: home.column * TILE_SIZE, homeY: home.row * TILE_SIZE, phase: index * 2 };
    });

    function update({ season, weather }: Environment, seconds: number): void {
        container.visible = weather === "sunny" && BUTTERFLY_SEASONS.includes(season);
        for (const butterfly of butterflies) {
            const time = seconds * 0.6 + butterfly.phase;
            butterfly.sprite.texture = butterfly.frames[Math.floor(seconds * 9 + butterfly.phase) % 2];
            butterfly.sprite.position.set(
                butterfly.homeX + Math.sin(time) * 34 + Math.sin(time * 2.7) * 8,
                butterfly.homeY + Math.sin(time * 1.4) * 18 + Math.sin(time * 5) * 3,
            );
        }
    }

    return { container, update };
}
