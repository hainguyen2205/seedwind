import type { Texture } from "pixi.js";
import type { Season } from "../../../core/types";
import type { Brush, Point } from "../../art/brush";
import { brushTexture, dab, line, ring, shape, sideLight } from "../../art/brush";
import { glaze } from "../../art/glaze";
import { OUTLINE } from "../../tokens/detail";
import { BRASS, DARK_ROOM, DOOR_PAINT, FISHING, IRON, ROOF_COLORS, STONE, WOOD } from "../../tokens/materials";
import type { RoofShades } from "../../tokens/materials";
import { HEIGHT } from "../../tokens/scale";
import { block, gableWall, paintBoards, paintFooting, paintGableRoof, paintLantern, paintRoof, paintShade, paintTimber } from "../shared/facade";

const SIZE = { width: 124, height: HEIGHT.storehouse };
const GROUND = SIZE.height - 1;
const GABLE = { center: 40, apex: 30, reach: 37, slope: 0.8, ridgeDepth: 24, eaveDepth: 24 };
const HALF = 31;
const WALL_LEFT = GABLE.center - HALF;
const WALL_RIGHT = GABLE.center + HALF;
const LOFT_FLOOR = 68;
const DOOR = { halfWidth: 15, top: 73 };
const LINK = { ridge: 40, eave: 71 };
const PULLEY_Y = 41;

export const STOREHOUSE_WALL_LEFT = WALL_LEFT;

export function storehouseTexture(season: Season): Texture {
    return brushTexture(SIZE.width, SIZE.height, (brush) => {
        const roof = ROOF_COLORS[season];
        paintLinkToTower(brush, roof);
        paintFooting(brush, WALL_LEFT, WALL_RIGHT, LOFT_FLOOR, GROUND);
        paintBoards(brush, gableWall(GABLE, HALF, LOFT_FLOOR), WOOD, { spacing: 5, isUpright: true });
        paintTimber(brush, [[WALL_LEFT, LOFT_FLOOR], [WALL_RIGHT, LOFT_FLOOR]], 3.4);
        paintLoftHatch(brush);
        paintDoubleDoor(brush);
        paintRake(brush, WALL_LEFT + 5);
        paintShovel(brush, WALL_LEFT + 11);
        paintGableRoof(brush, GABLE, roof);
        paintHoist(brush);
        paintLantern(brush, WALL_RIGHT - 6, LOFT_FLOOR + 7);
        glaze(brush);
    });
}

function paintLinkToTower(brush: Brush, roof: RoofShades): void {
    const { width } = SIZE;
    paintFooting(brush, WALL_RIGHT - 2, width, LINK.eave - 2, GROUND);
    paintShade(brush, block(WALL_RIGHT - 2, LINK.eave - 2, width, GROUND), 1.6);
    paintRoof(brush, [[GABLE.center, LINK.ridge - 22], [width, LINK.ridge - 22], [width, LINK.eave], [GABLE.center, LINK.eave]], roof, 0.56);
}

function paintLoftHatch(brush: Brush): void {
    const { center } = GABLE;
    shape(brush, block(center - 8, 47, center + 8, LOFT_FLOOR - 2), WOOD.light, WOOD.outline, OUTLINE.building);
    shape(brush, block(center - 6, 49, center + 6, LOFT_FLOOR - 2), DARK_ROOM, WOOD.outline);
    for (const x of [center - 3.4, center + 2.6]) {
        dab(brush, x, LOFT_FLOOR - 4.4, 3, 3.4, FISHING.rope);
        dab(brush, x - 0.7, LOFT_FLOOR - 5.4, 1.6, 1.8, FISHING.net);
        line(brush, [[x - 1, LOFT_FLOOR - 7.8], [x + 1, LOFT_FLOOR - 7.8]], 0.9, WOOD.dark);
    }
}

function paintHoist(brush: Brush): void {
    const { center } = GABLE;
    paintTimber(brush, [[center, GABLE.apex + 3], [center, PULLEY_Y - 1]], 3.2);
    dab(brush, center, PULLEY_Y, 2.8, 2.8, WOOD.outline);
    ring(brush, center, PULLEY_Y, 1.5, 1.5, 1, STONE.light);
    line(brush, [[center + 2, PULLEY_Y + 1], [center + 2, 53]], 0.8, FISHING.rope);
    line(brush, [[center + 2, 53], [center + 2, 55], [center + 0.6, 56], [center - 0.4, 55]], 0.9, IRON);
}

function paintDoubleDoor(brush: Brush): void {
    const { center } = GABLE;
    const { halfWidth, top } = DOOR;
    const paint = DOOR_PAINT.green;
    shape(brush, block(center - halfWidth - 2.6, top - 2.6, center + halfWidth + 2.6, GROUND), WOOD.light, WOOD.outline, OUTLINE.building);
    for (const side of [-1, 1]) {
        const outer = center + side * halfWidth;
        const [left, right] = side < 0 ? [outer, center] : [center, outer];
        shape(brush, block(left, top, right, GROUND), sideLight(brush, left, right, [paint.light, paint.base, paint.dark]), paint.outline, OUTLINE.building);
        for (let seam = left + 3.5; seam < right - 1; seam += 3.5) line(brush, [[seam, top], [seam, GROUND]], OUTLINE.detail, paint.outline);
        const brace: Point[] = [[center + side * 1.8, GROUND - 4], [outer - side * 1.8, top + 4]];
        const rails: Point[][] = [brace, [[left + 1, top + 3], [right - 1, top + 3]], [[left + 1, GROUND - 3], [right - 1, GROUND - 3]]];
        for (const rail of rails) line(brush, rail, 3, paint.outline);
        for (const rail of rails) line(brush, rail, 2, paint.light);
        for (const y of [top + 3, GROUND - 3]) line(brush, [[outer, y], [outer - side * 4, y]], 1.2, IRON);
        dab(brush, center + side * 2.2, top + 15, 0.9, 0.9, BRASS);
    }
    paintShade(brush, block(center - halfWidth, top, center + halfWidth, top + 2.6));
}

function paintRake(brush: Brush, x: number): void {
    const top = LOFT_FLOOR + 7;
    line(brush, [[x, top], [x + 1, GROUND - 1]], 1.9, WOOD.outline);
    line(brush, [[x, top], [x + 1, GROUND - 1]], 1.1, WOOD.light);
    line(brush, [[x - 3, top], [x + 3, top]], 1.5, IRON);
    for (const tooth of [-3, -1, 1, 3]) line(brush, [[x + tooth, top], [x + tooth, top + 2.6]], 0.8, IRON);
}

function paintShovel(brush: Brush, x: number): void {
    const top = LOFT_FLOOR + 6;
    line(brush, [[x, top], [x - 0.6, GROUND - 7]], 1.9, WOOD.outline);
    line(brush, [[x, top], [x - 0.6, GROUND - 7]], 1.1, WOOD.light);
    shape(brush, [[x - 3.2, GROUND - 8], [x + 2, GROUND - 8], [x + 1.8, GROUND - 3], [x - 0.6, GROUND - 0.6], [x - 3, GROUND - 3]], STONE.light, STONE.outline);
}
