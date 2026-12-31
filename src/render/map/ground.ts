import { Sprite } from "pixi.js";
import { bottomCenterOf, curveDistance, elevationsOf, isGrassAround, isInside, isWaterAt, plazaDistance, pondDistance, TILE_SIZE, tileKindAt, toBox } from "../../core/grid";
import { createRandom } from "../../core/rng";
import { blendAll, distanceToBox } from "../../core/shapes";
import type { Distance } from "../../core/shapes";
import type { AreaDef, PropDef, Season, ZoneDef } from "../../core/types";
import { blade, brushTexture, dab, line } from "../art/brush";
import type { Brush } from "../art/brush";
import { smoothNoise } from "../art/random";
import { paintWash } from "../art/wash";
import { EDGE, OLD_PAVING, PLAZA, ROUNDING, SAND_DRIFT, SCATTER, SLOPE } from "../tokens/detail";
import { GROUND_COLORS, SHELLS } from "../tokens/ground";
import type { GroundColors } from "../tokens/ground";
import { FALLEN_LEAVES } from "../tokens/plants";
import { GROUND_DENSITY } from "../tokens/scale";
import { paintPlazaMarks } from "./plaza-marks";
import { paintRails } from "./rails";
import { createRelief } from "./relief";
import type { Passage, Relief } from "./relief";
import { paintSea } from "./sea";
import { bankPainter, cutStonePainter, cuttingPainter, meadowPainter, pathShader, sandBankPainter, waterPainter, ZONE_SHADERS } from "./shaders";
import { reachingMapEdge, sampled } from "./shapes";

const BANK_REACH = 5.6;

interface Terrain {
    colorAt(x: number, y: number): string;
    grassDepthAt(x: number, y: number): number;
}

export function createGround(area: AreaDef, props: PropDef[], season: Season): Sprite {
    const colors = GROUND_COLORS[season];
    const width = area.columns * TILE_SIZE;
    const height = area.rows * TILE_SIZE;
    const relief = createRelief(area, colors, width, height);
    const terrain = createTerrain(area, colors, relief, width, height);
    const texture = brushTexture(width, height, (brush) => {
        brush.drawImage(paintWash(terrain.colorAt, width, height), 0, 0, width, height);
        for (const zone of area.zones.filter(({ ground }) => ground === "plaza")) paintPlazaMarks(brush, zone, props);
        relief.paintLight(brush);
        paintGrassMarks(brush, area, colors);
        paintFringe(brush, terrain, colors, width, height);
        paintFallenLeaves(brush, area, props, season);
        const sands = area.zones.filter(({ ground }) => ground === "sand");
        const toSand = sandBelowCliffs(sands, area);
        for (const zone of sands) {
            paintBlownSand(brush, area, zone, toSand, colors);
            paintShells(brush, area, zone, sands, toSand);
        }
        if (area.sea) paintSea(brush, area, area.sea, season);
        for (const rail of area.rails ?? []) paintRails(brush, rail);
    }, GROUND_DENSITY);
    return new Sprite(texture);
}

function sandBelowCliffs(sands: ZoneDef[], area: AreaDef): Distance {
    const distances = sands.map((zone) => sandDistance(zone, area));
    const uplands = elevationsOf(area);
    return (x, y) => {
        const toSand = Math.min(...distances.map((distance) => distance(x, y)));
        return Math.max(toSand, ...uplands.map(({ distance }) => -distance(x, y)));
    };
}

function zoneDistance(zone: ZoneDef, area: AreaDef): Distance {
    if (zone.ground === "plaza") return plazaDistance(zone);
    if (zone.ground === "sand") return sandDistance(zone, area);
    if (zone.ground === "old_paving") return oldPavingDistance(zone);
    return distanceToBox(toBox(reachingMapEdge(zone, area)), zone.ground === "soil" ? ROUNDING.field : ROUNDING.yard);
}

function oldPavingDistance(zone: ZoneDef): Distance {
    const toBoxEdge = distanceToBox(toBox(zone), OLD_PAVING.rounding);
    return (x, y) => toBoxEdge(x, y) + (smoothNoise(x / 13, y / 11 + 6) - 0.35) * OLD_PAVING.raggedness;
}

function sandDistance(zone: ZoneDef, area: AreaDef): Distance {
    const isAtMapEnd = zone.row + zone.rows === area.rows;
    const rows = zone.rows + (isAtMapEnd ? SAND_DRIFT.rowsPastMapEnd : 0);
    const toBoxEdge = distanceToBox(toBox({ ...zone, rows }), SAND_DRIFT.rounding);
    return (x, y) => toBoxEdge(x, y) + (smoothNoise(x / 38, y / 30 + 12) - 0.35) * SAND_DRIFT.reach;
}

function createTerrain(area: AreaDef, colors: GroundColors, relief: Relief, width: number, height: number): Terrain {
    const pathDistance = sampled(blendAll(area.paths.map(curveDistance), EDGE.pathBlend), width, height);
    const sands = area.zones.filter(({ ground }) => ground === "sand");
    const toSand = sampled(sandBelowCliffs(sands, area), width, height);
    const zones = area.zones.filter((zone) => zone.ground !== "sand" || zone === sands[0]).map((zone) => ({
        ground: zone.ground,
        distance: zone.ground === "sand" ? toSand : zoneDistance(zone, area),
        shade: ZONE_SHADERS[zone.ground](colors, zone),
        widensPaths: zone.ground !== "sand" && zone.ground !== "old_paving",
        kerb: zone.ground === "plaza" ? PLAZA.kerb : 0,
    }));
    const kerbAt = cutStonePainter(PLAZA.kerb);
    const waters = [
        ...area.ponds.map((pond) => ({ distance: pondDistance(pond), reach: (Math.min(pond.columns, pond.rows) / 2) * TILE_SIZE })),
        ...area.streams.map((stream) => ({ distance: curveDistance(stream), reach: (stream.width / 2) * TILE_SIZE })),
    ].map(({ distance, reach }) => ({ distance: sampled(distance, width, height), waterAt: waterPainter(colors.water, reach) }));
    const shadePath = pathShader(colors.path);
    const grassAt = meadowPainter(colors.grass);
    const grassBankAt = bankPainter(colors);
    const sandBankAt = sandBankPainter(colors);
    const cuttingAt = cuttingPainter(colors);

    const wobbleAt = (x: number, y: number) => (smoothNoise(x / 7, y / 7) - 0.5) * 5 + (smoothNoise(x / 2.4, y / 2.4) - 0.5) * 1.6;
    const shoreAt = (x: number, y: number) => wobbleAt(x, y) * 0.5 + (smoothNoise(x / 34, y / 34) - 0.5) * 8;
    const turfShadeOf = (distanceAbove: number) => Math.min(1, Math.max(0, 1 + distanceAbove / EDGE.turfHeight));

    function colorAt(x: number, y: number): string {
        let toEdge = Infinity;
        let toNearestWater = BANK_REACH;
        let distanceAbove = Infinity;
        let nearestWaterAt: ReturnType<typeof waterPainter> | undefined;
        for (const { distance, waterAt } of waters) {
            const roughly = distance(x, y);
            if (roughly > BANK_REACH + 10) continue;
            const shore = shoreAt(x, y);
            const toWater = roughly + shore;
            toEdge = Math.min(toEdge, toWater - BANK_REACH);
            if (toWater >= BANK_REACH) continue;
            distanceAbove = Math.min(distanceAbove, distance(x, y - EDGE.bankHeight) + shore);
            if (toWater >= toNearestWater) continue;
            toNearestWater = toWater;
            nearestWaterAt = waterAt;
        }
        if (nearestWaterAt) {
            const isBank = toNearestWater > 0 || distanceAbove > 0;
            if (!isBank) return nearestWaterAt(x, y, toNearestWater, distanceAbove);
            const bankAt = isSandAt(x, y) ? sandBankAt : grassBankAt;
            return bankAt(x, y, toNearestWater, distanceAbove);
        }

        const wobble = wobbleAt(x, y);
        const wall = relief.wallAt(x, y, wobble);
        const passage = relief.passageAt(x, y, pathDistance(x, y) + wobble * 0.7);
        if (passage && (wall || passage.toSide < 0)) return passageColor(x, y, passage);
        if (wall) return wall;
        toEdge = Math.min(toEdge, relief.distanceToWall(x, y, wobble));
        let toZone = Infinity;
        for (const { distance, shade, widensPaths, kerb } of zones) {
            const inside = distance(x, y) + wobble * 0.4;
            if (inside < 0) return shade(x, y, inside, turfShadeOf(distance(x, y - EDGE.turfHeight) + wobble * 0.4));
            const toFoot = kerb > 0 ? distance(x, y - kerb) + wobble * 0.4 : inside;
            if (toFoot < 0) return kerbAt(x, y, Math.min(1, inside / kerb));
            if (widensPaths) toZone = Math.min(toZone, inside, toFoot);
            else toEdge = Math.min(toEdge, inside);
        }

        const toPath = pathDistance(x, y) + wobble * 0.7;
        const isJunction = toPath < EDGE.junctionReach && toZone < EDGE.junctionReach && toPath + toZone < EDGE.junctionReach + 2;
        if (isJunction) return shadePath(x, y, -EDGE.junctionReach, 0);
        if (toPath < 0) return shadePath(x, y, toPath, turfShadeOf(pathDistance(x, y - EDGE.turfHeight) + wobble * 0.7));
        return grassAt(x, y, Math.min(toEdge, toZone, toPath), relief.lipGlowAt(x, y, wobble));
    }

    function isSandAt(x: number, y: number): boolean {
        const isUpland = relief.wallAt(x, y, 0) !== undefined;
        return !isUpland && zones.some(({ ground, distance }) => ground === "sand" && distance(x, y) < 0);
    }

    function driftedSandAt(x: number, y: number): string | undefined {
        const reach = SLOPE.sandReach * smoothNoise(x / 6, y / 4);
        const sand = zones.find(({ ground, distance }) => ground === "sand" && distance(x, y) < reach);
        return sand?.shade(x, y, -EDGE.softness, 0);
    }

    function passageColor(x: number, y: number, { look, along, toSide, bank }: Passage): string {
        const steepness = Math.sin(Math.PI * along);
        if (look === "old_stone") return grassAt(x, y, 0, -steepness * 0.1);
        if (toSide >= 0) return grassAt(x, y, toSide, -steepness * 0.12);
        const driftedSand = driftedSandAt(x, y);
        if (driftedSand) return driftedSand;
        if (toSide > -bank) {
            const isFacingSun = pathDistance(x + 1, y) > pathDistance(x - 1, y);
            return cuttingAt(x, y, 1 + toSide / bank, isFacingSun);
        }
        const sag = (toSide * toSide) / 60 + (smoothNoise(x / 6, y / 9) - 0.5) * 5;
        const ridge = ((((y + sag) / SLOPE.ridgeGap) % 1) + 1) % 1;
        const ridgeShade = look === "slope" ? Math.max(0, 1 - ridge * 3.2) * steepness * SLOPE.ridgeShade : 0;
        return shadePath(x, y, toSide + bank, steepness * SLOPE.shade + ridgeShade);
    }

    function grassDepthAt(x: number, y: number): number {
        const wobble = wobbleAt(x, y);
        const toWater = Math.min(...waters.map(({ distance }) => distance(x, y))) + shoreAt(x, y) - BANK_REACH;
        const nearestZone = (isWidening: boolean) =>
            Math.min(...zones.filter(({ widensPaths }) => widensPaths === isWidening).map(({ distance, kerb }) => Math.min(distance(x, y), distance(x, y - kerb)))) + wobble * 0.4;
        const toZone = nearestZone(true);
        const toPath = pathDistance(x, y) + wobble * 0.7;
        const isJunction = toPath + toZone < EDGE.junctionReach + 2;
        const passage = relief.passageAt(x, y, toPath);
        if (passage && (passage.toSide < 0 || relief.wallAt(x, y, wobble))) return passage.toSide;
        return isJunction ? -1 : Math.min(toWater, toZone, nearestZone(false), toPath, relief.distanceToWall(x, y, wobble));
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
        if (prop.kind !== "cherry_tree" && prop.kind !== "oak_tree" && prop.kind !== "maple_tree") continue;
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

function paintBlownSand(brush: Brush, area: AreaDef, zone: ZoneDef, distance: Distance, { sand }: GroundColors): void {
    const random = createRandom(71);
    const { x: left, y: top, width, height } = toBox(zone);
    const reach = SAND_DRIFT.blownReach;
    const margin = reach + SAND_DRIFT.reach / 2;
    for (let index = 0; index < zone.columns * zone.rows * SAND_DRIFT.blownPerTile; index++) {
        const x = left - margin + random() * (width + margin * 2);
        const y = top - margin + random() * (height + margin);
        const size = 0.3 + random() * 0.6;
        const nearness = 1 - distance(x, y) / reach;
        if (nearness > 1.05 || random() > nearness ** 2 || !isGrassOrSand(area, x, y)) continue;
        brush.globalAlpha = 0.3 + nearness * 0.4;
        dab(brush, x, y, size * 1.5, size * 0.7, sand.base);
    }
    brush.globalAlpha = 1;
}

function isGrassOrSand(area: AreaDef, x: number, y: number): boolean {
    const ground = tileKindAt(area, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
    return ground === "grass" || ground === "sand";
}

function paintShells(brush: Brush, area: AreaDef, zone: ZoneDef, sands: ZoneDef[], distance: Distance): void {
    const random = createRandom(67);
    const { x: left, y: top, width, height } = toBox(zone);
    for (let index = 0; index < zone.columns * zone.rows * SAND_DRIFT.shellsPerTile; index++) {
        const x = left + random() * width;
        const y = top + random() * height;
        const angle = random() * Math.PI;
        const { shade, base } = SHELLS[index % SHELLS.length];
        const isInEarlierSand = sands.find((sand) => isInside(sand, x / TILE_SIZE, y / TILE_SIZE)) !== zone;
        if (isInEarlierSand || distance(x, y) > -TILE_SIZE / 2 || isWaterAt(area, x, y, TILE_SIZE / 2)) continue;
        dab(brush, x + 0.3, y + 0.5, 1.9, 1.4, shade, angle);
        dab(brush, x, y, 1.5, 1.1, base, angle);
        for (const spread of [-0.5, 0, 0.5]) line(brush, [[x, y], [x + Math.cos(angle + spread) * 1.3, y + Math.sin(angle + spread) * 1.3]], 0.25, shade);
    }
}
