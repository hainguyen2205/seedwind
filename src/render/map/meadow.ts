import { bottomCenterOf, isGrassAround, isInside, TILE_SIZE } from "../../core/grid";
import { createRandom } from "../../core/rng";
import type { AreaDef, PropDef } from "../../core/types";
import { smoothNoise } from "../art/random";
import { flowerTextures, tinyFlowerTextures } from "../objects/plants/flower";
import { grassBladeTextures } from "../objects/plants/tuft";
import type { Stage } from "../objects/shared/stage";
import { plantSwaying } from "../objects/shared/swaying";
import { MEADOW, SCATTER } from "../tokens/detail";

export function addMeadow(stage: Stage, area: AreaDef, props: PropDef[]): void {
    const random = createRandom(21);
    const blades = grassBladeTextures(stage.season);
    const flowers = flowerTextures(stage.season);
    const tinyFlowers = tinyFlowerTextures(stage.season);
    const spotCount = area.columns * area.rows * SCATTER.plantsPerTile;

    for (let spot = 0; spot < spotCount; spot++) {
        const x = Math.round(TILE_SIZE + random() * (area.columns - 2) * TILE_SIZE);
        const y = Math.round(TILE_SIZE * 1.5 + random() * (area.rows - 2.5) * TILE_SIZE);
        const choice = random();
        const variety = random();
        if (!isOpenGrass(area, props, x, y)) continue;

        const drift = smoothNoise(x / 58 + 40, y / 46);
        if (flowers.length > 0 && drift > MEADOW.flowerDrift && choice < MEADOW.flowers) {
            const mainColor = Math.floor(smoothNoise(x / 130, y / 110 + 20) * flowers.length);
            const color = (mainColor + (variety > 0.75 ? 1 : 0)) % flowers.length;
            plantSwaying(stage, choice < MEADOW.tallFlowers ? flowers[color] : tinyFlowers[color], x, y);
            continue;
        }
        const thickness = smoothNoise(x / 44, y / 38 + 70);
        if (thickness < MEADOW.thickGrass || choice < MEADOW.bareSpots) continue;
        plantSwaying(stage, blades[Math.floor(variety * blades.length)], x, y);
    }
}

function isOpenGrass(area: AreaDef, props: PropDef[], x: number, y: number): boolean {
    const column = Math.floor(x / TILE_SIZE);
    const row = Math.floor(y / TILE_SIZE);
    const isUnderBuilding = area.buildings.some((building) => isInside(building, column, row));
    return !isUnderBuilding && !isNearProp(props, x, y) && isGrassAround(area, x, y);
}

function isNearProp(props: PropDef[], x: number, baseY: number): boolean {
    return props.some((prop) => {
        const foot = bottomCenterOf(prop);
        const dy = foot.y - baseY;
        return Math.abs(foot.x - x) < 18 && dy > -9 && dy < 14;
    });
}
