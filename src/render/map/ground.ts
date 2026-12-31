import { Sprite } from "pixi.js";
import { bottomCenterOf, CLIFF_HEIGHT, curveDistance, isGrassAround, plazaDistance, pondDistance, TILE_SIZE, tileKindAt, toBox, uplandDistance } from "../../core/grid";
import { createRandom } from "../../core/rng";
import { distanceToBox } from "../../core/shapes";
import type { Distance } from "../../core/shapes";
import type { AreaDef, PropDef, Season, ZoneDef } from "../../core/types";
import { blade, brushTexture, dab } from "../art/brush";
import type { Brush } from "../art/brush";
import { createCanvas } from "../art/canvas";
import { smoothNoise } from "../art/random";
import { CLIFF, EDGE, ROUNDING, SCATTER } from "../tokens/detail";
import { GROUND_COLORS } from "../tokens/ground";
import type { GroundColors } from "../tokens/ground";
import { FALLEN_LEAVES } from "../tokens/plants";
import { GROUND_DENSITY } from "../tokens/scale";
import { bankPainter, cliffPainter, meadowPainter, pathShader, waterPainter, ZONE_SHADERS } from "./shaders";
import { blendAll, reachingMapEdge, sampled } from "./shapes";

const BANK_REACH = 5.6;
const WASH_DENSITY = 2;

interface Terrain {
    colorAt(x: number, y: number): string;
    grassDepthAt(x: number, y: number): number;
}

export function createGround(area: AreaDef, props: PropDef[], season: Season): Sprite {
    const colors = GROUND_COLORS[season];
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const terrain = createTerrain(area, colors, width, height);
    const texture = brushTexture(width, height, (brush) => {
        brush.drawImage(paintTerrain(terrain, width, height), 0, 0, width, height);
        paintGrassMarks(brush, area, colors);
        paintFringe(brush, terrain, colors, width, height);
        paintFallenLeaves(brush, area, props, season);
    }, GROUND_DENSITY);
    return new Sprite(texture);
}

function paintTerrain({ colorAt }: Terrain, width: number, height: number): HTMLCanvasElement {
    const { canvas, context } = createCanvas(width * WASH_DENSITY, height * WASH_DENSITY);
    const image = context.createImageData(canvas.width, canvas.height);
    const pixels = new Uint32Array(image.data.buffer);
    const packed = new Map<string, number>();
    for (let y = 0; y < image.height; y++) {
        for (let x = 0; x < image.width; x++) {
            const color = colorAt((x + 0.5) / WASH_DENSITY, (y + 0.5) / WASH_DENSITY);
            const pixel = packed.get(color) ?? packColor(color);
            packed.set(color, pixel);
            pixels[y * image.width + x] = pixel;
        }
    }
    context.putImageData(image, 0, 0);
    return canvas;
}

function packColor(color: string): number {
    const value = Number.parseInt(color.slice(1), 16);
    return ((255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
}

function zoneDistance(zone: ZoneDef, area: AreaDef): Distance {
    if (zone.ground === "plaza") return plazaDistance(zone);
    return distanceToBox(toBox(reachingMapEdge(zone, area)), zone.ground === "soil" ? ROUNDING.field : ROUNDING.yard);
}

function createTerrain(area: AreaDef, colors: GroundColors, width: number, height: number): Terrain {
    const pathDistance = sampled(blendAll(area.paths.map(curveDistance)), width, height);
    const zones = area.zones.map((zone) => ({
        distance: zoneDistance(zone, area),
        shade: ZONE_SHADERS[zone.ground](colors, zone),
    }));
    const waters = [
        ...area.ponds.map((pond) => ({ distance: pondDistance(pond), reach: (Math.min(pond.columns, pond.rows) / 2) * TILE_SIZE })),
        ...area.streams.map((stream) => ({ distance: curveDistance(stream), reach: (stream.width / 2) * TILE_SIZE })),
    ].map(({ distance, reach }) => ({ distance: sampled(distance, width, height), waterAt: waterPainter(colors.water, reach) }));
    const shadePath = pathShader(colors.path);
    const grassAt = meadowPainter(colors.grass);
    const bankAt = bankPainter(colors);
    const cliffAt = cliffPainter(colors);
    const upland = sampled(uplandDistance(area), width, height);
    const hasUpland = area.uplands.length > 0;

    const wobbleAt = (x: number, y: number) => (smoothNoise(x / 7, y / 7) - 0.5) * 5 + (smoothNoise(x / 2.4, y / 2.4) - 0.5) * 1.6;
    const shoreAt = (x: number, y: number) => wobbleAt(x, y) * 0.5 + (smoothNoise(x / 34, y / 34) - 0.5) * 8;
    const turfShadeOf = (distanceAbove: number) => Math.min(1, Math.max(0, 1 + distanceAbove / EDGE.turfHeight));

    function colorAt(x: number, y: number): string {
        let toEdge = Infinity;
        for (const { distance, waterAt } of waters) {
            const roughly = distance(x, y);
            if (roughly > BANK_REACH + 10) continue;
            const shore = shoreAt(x, y);
            const toWater = roughly + shore;
            toEdge = Math.min(toEdge, toWater - BANK_REACH);
            if (toWater >= BANK_REACH) continue;
            const distanceAbove = distance(x, y - EDGE.bankHeight) + shore;
            const isBank = toWater > 0 || distanceAbove > 0;
            return isBank ? bankAt(x, y, toWater, distanceAbove) : waterAt(x, y, toWater, distanceAbove);
        }

        const wobble = wobbleAt(x, y);
        let glow = 0;
        if (hasUpland) {
            const toUpland = upland(x, y) + wobble * 0.5;
            const toFoot = upland(x, y - CLIFF_HEIGHT) + wobble * 0.5;
            if (toUpland >= 0 && toFoot < 0) return cliffAt(x, y, Math.min(1, toUpland / CLIFF_HEIGHT));
            if (toUpland < 0) glow = Math.max(0, 1 + toUpland / CLIFF.lip) * CLIFF.lipGlow;
            else toEdge = Math.min(toEdge, toFoot);
        }
        let toZone = Infinity;
        for (const { distance, shade } of zones) {
            const inside = distance(x, y) + wobble * 0.4;
            if (inside < 0) return shade(x, y, inside, turfShadeOf(distance(x, y - EDGE.turfHeight) + wobble * 0.4));
            toZone = Math.min(toZone, inside);
        }

        const toPath = pathDistance(x, y) + wobble * 0.7;
        const isJunction = toPath < EDGE.junctionReach && toZone < EDGE.junctionReach && toPath + toZone < EDGE.junctionReach + 2;
        if (isJunction) return shadePath(x, y, -EDGE.junctionReach, 0);
        if (toPath < 0) return shadePath(x, y, toPath, turfShadeOf(pathDistance(x, y - EDGE.turfHeight) + wobble * 0.7));
        return grassAt(x, y, Math.min(toEdge, toZone, toPath), glow);
    }

    function grassDepthAt(x: number, y: number): number {
        const wobble = wobbleAt(x, y);
        const toWater = Math.min(...waters.map(({ distance }) => distance(x, y))) + shoreAt(x, y) - BANK_REACH;
        const toZone = Math.min(...zones.map(({ distance }) => distance(x, y))) + wobble * 0.4;
        const toPath = pathDistance(x, y) + wobble * 0.7;
        const isJunction = toPath + toZone < EDGE.junctionReach + 2;
        return isJunction ? -1 : Math.min(toWater, toZone, toPath, cliffDepthAt(x, y, wobble));
    }

    function cliffDepthAt(x: number, y: number, wobble: number): number {
        if (!hasUpland) return Infinity;
        const toUpland = upland(x, y) + wobble * 0.5;
        return toUpland < 0 ? -toUpland : upland(x, y - CLIFF_HEIGHT) + wobble * 0.5;
    }

    return { colorAt, grassDepthAt };
}

function paintGrassMarks(brush: Brush, area: AreaDef, { grass, tuft }: GroundColors): void {
    const random = createRandom(7);
    const markCount = area.columns * area.rows * SCATTER.grassMarksPerTile;
    for (let i = 0; i < markCount; i++) {
        const x = random() * area.columns * TILE_SIZE;
        const y = random() * area.rows * TILE_SIZE;
        const isLight = random() > 0.5;
        if (!isGrassAround(area, x, y)) continue;
        brush.globalAlpha = 0.3 + random() * 0.3;
        for (let index = 0; index < 4; index++) {
            blade(brush, {
                x: x + index * 0.9,
                y: y + random(),
                height: 2.4 + random() * 2.2,
                lean: (index - 1.2) * 0.7 + random() * 0.8,
                thickness: 0.8,
                color: isLight ? tuft.light : grass.edge,
            });
        }
    }
    brush.globalAlpha = 1;
}

function paintFringe(brush: Brush, { grassDepthAt }: Terrain, { grass, tuft }: GroundColors, width: number, height: number): void {
    const random = createRandom(19);
    const shades = [grass.cool, grass.dark, tuft.dark, grass.base];
    for (let row = 0; row < height; row += SCATTER.fringeSpacing) {
        for (let column = 0; column < width; column += SCATTER.fringeSpacing) {
            const x = column + random() * SCATTER.fringeSpacing;
            const y = row + random() * SCATTER.fringeSpacing;
            const depth = grassDepthAt(x, y);
            if (depth < 0 || depth > 2.6) continue;
            for (let index = 0; index < 3; index++) {
                blade(brush, {
                    x: x + (random() - 0.5) * 2.4,
                    y: y + 1,
                    height: 2.2 + random() * 2.4,
                    lean: (random() - 0.4) * 2.6,
                    thickness: 0.9,
                    color: shades[Math.floor(random() * shades.length)],
                });
            }
        }
    }
}

function paintFallenLeaves(brush: Brush, area: AreaDef, props: PropDef[], season: Season): void {
    const fallenLeaves = FALLEN_LEAVES[season];
    const random = createRandom(43);
    for (const prop of props) {
        if (prop.kind !== "cherry_tree" && prop.kind !== "oak_tree") continue;
        const colors = fallenLeaves[prop.kind];
        if (colors.length === 0) continue;
        const foot = bottomCenterOf(prop);
        for (let i = 0; i < fallenLeaves.countPerTree; i++) {
            const angle = random() * Math.PI * 2;
            const reach = random() * 38;
            const x = foot.x + Math.cos(angle) * reach;
            const y = foot.y + Math.sin(angle) * reach * 0.6;
            const ground = tileKindAt(area, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
            if (ground !== "grass" && ground !== "path") continue;
            dab(brush, x, y, 1, 0.6, colors[Math.floor(random() * colors.length)], random() * Math.PI);
        }
    }
}
