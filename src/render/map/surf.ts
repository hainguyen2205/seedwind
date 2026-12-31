import { Container, Sprite } from "pixi.js";
import { TILE_SIZE } from "../../core/grid";
import type { AreaDef, SeaDef, Season } from "../../core/types";
import { brushTexture, dab } from "../art/brush";
import { smoothNoise } from "../art/random";
import { SURF } from "../tokens/coast";
import { GROUND_COLORS } from "../tokens/ground";
import { riverMouths, seaDepth } from "./sea";

const SURF_DENSITY = 2;
const STEP = 3;

export function createSurf(area: AreaDef, sea: SeaDef, season: Season) {
    const container = new Container();
    const waves = Array.from({ length: SURF.waves }, (_, index) => {
        const sprite = new Sprite(waveTexture(area, sea, season, index));
        container.addChild(sprite);
        return { sprite, start: index / SURF.waves };
    });

    function update(seconds: number): void {
        for (const { sprite, start } of waves) {
            const along = (start + seconds * SURF.speed) % 1;
            sprite.y = (1 - along) * SURF.reach;
            sprite.alpha = Math.sin(along * Math.PI) * SURF.alpha;
        }
    }

    return { container, update };
}

function waveTexture(area: AreaDef, sea: SeaDef, season: Season, seed: number) {
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const depthAt = seaDepth(sea);
    const toRiver = riverMouths(area, width, height);
    const rows = sea.shore.map(([, row]) => row * TILE_SIZE);
    return brushTexture(width, height, (brush) => {
        for (let x = 0; x < width; x += STEP) {
            const strength = smoothNoise(x / 34, seed * 7 + 2);
            if (strength < 0.34) continue;
            let y = Math.min(...rows) - TILE_SIZE;
            while (depthAt(x, y) < 3) y++;
            if (toRiver(x, y) < TILE_SIZE / 2) continue;
            dab(brush, x, y, STEP, 0.6 + strength * 0.8, GROUND_COLORS[season].water.foam);
        }
    }, SURF_DENSITY);
}
