import type { Texture } from "pixi.js";
import { createRandom } from "../../core/rng";
import type { CropKind } from "../../data/areas";
import type { LeafShades, SeasonLook } from "../../data/seasons";
import { paintTexture, spriteTexture } from "./pixels";
import type { PixelPainter } from "./pixels";

export const CANOPY_SIZE = { width: 56, height: 50 };

export function canopyTexture(leaves: LeafShades, seed: number): Texture {
    return paintTexture(CANOPY_SIZE.width, CANOPY_SIZE.height, (painter) => {
        paintLeaves(painter, leaves, seed, { x: 28, y: 25, radiusX: 21, radiusY: 18, leaf: 5.5, count: 95 });
    });
}

export function bushTexture({ bushLeaves, bushBerries }: SeasonLook, seed: number): Texture {
    return paintTexture(26, 20, (painter) => {
        paintLeaves(painter, bushLeaves, seed, { x: 13, y: 11, radiusX: 8, radiusY: 5, leaf: 3.6, count: 34 });
        const random = createRandom(seed);
        for (let i = 0; i < 6; i++) {
            const x = 5 + Math.floor(random() * 15);
            const y = 6 + Math.floor(random() * 8);
            painter.rect(x, y, 2, 2, bushBerries.color);
            painter.rect(x, y, 1, 1, bushBerries.shine);
        }
    });
}

const TRUNK_THICKNESS = 4;

interface Twig {
    x: number;
    y: number;
    thickness: number;
}

export function bareCanopyTexture(seed: number): Texture {
    const random = createRandom(seed);
    const twigs: Twig[] = [];

    function grow(x: number, y: number, angle: number, length: number, thickness: number): void {
        let direction = angle;
        for (let step = 0; step < length; step++) {
            twigs.push({ x, y, thickness });
            direction += (random() - 0.5) * 0.22;
            x += Math.cos(direction);
            y += Math.sin(direction);
        }
        if (thickness === 1) return;
        const spread = 0.5 + random() * 0.3;
        grow(x, y, direction - spread, length * 0.8, thickness - 1);
        grow(x, y, direction + spread, length * 0.8, thickness - 1);
        if (thickness === TRUNK_THICKNESS) grow(x, y, direction, length * 0.95, thickness - 1);
    }

    grow(28, 49, -Math.PI / 2, 12, TRUNK_THICKNESS);
    return paintTexture(CANOPY_SIZE.width, CANOPY_SIZE.height, (painter) => {
        for (const { x, y, thickness } of twigs) {
            painter.rect(x - thickness / 2 - 1, y - 1, thickness + 2, 3, "#3E2A1C");
        }
        for (const { x, y, thickness } of twigs) painter.rect(x - thickness / 2, y, thickness, 1, "#6E4A2A");
        for (const { x, y, thickness } of twigs) {
            if (thickness > 1) painter.rect(x - thickness / 2, y, 1, 1, "#8E6438");
        }
    });
}

interface LeafShape {
    x: number;
    y: number;
    radiusX: number;
    radiusY: number;
    leaf: number;
    count: number;
}

function paintLeaves(painter: PixelPainter, palette: LeafShades, seed: number, shape: LeafShape): void {
    const random = createRandom(seed);
    const [outline, ...shades] = palette;
    const leaves = Array.from({ length: shape.count }, () => {
        const angle = random() * Math.PI * 2;
        const reach = Math.sqrt(random());
        const offsetX = Math.cos(angle) * reach;
        const offsetY = Math.sin(angle) * reach;
        const light = -offsetX * 0.4 - offsetY * 0.75 + (random() - 0.5) * 0.35;
        return { x: shape.x + offsetX * shape.radiusX, y: shape.y + offsetY * shape.radiusY, light };
    }).sort((a, b) => a.light - b.light);

    for (const leaf of leaves) painter.disc(leaf.x, leaf.y, shape.leaf + 1, shape.leaf + 1, outline);
    for (const leaf of leaves) {
        const shade = Math.min(3, Math.max(0, Math.floor((leaf.light + 0.85) * 2.4)));
        painter.disc(leaf.x, leaf.y, shape.leaf, shape.leaf - 0.5, shades[Math.max(0, shade - 1)]);
        painter.disc(leaf.x - 0.6, leaf.y - 0.9, shape.leaf - 1.2, shape.leaf - 1.6, shades[shade]);
        if (leaf.light > 0.15) painter.rect(leaf.x - 2, leaf.y - 3, 2, 1, shades[Math.min(4, shade + 1)]);
    }
}

export const trunkTexture = () =>
    paintTexture(20, 26, (painter) => {
        const outline = "#3E2A1C";
        painter.rect(6, 0, 8, 24, outline);
        painter.rect(4, 21, 12, 4, outline);
        painter.rect(2, 23, 16, 2, outline);
        painter.rect(7, 0, 6, 23, "#6E4A2A");
        painter.rect(5, 22, 10, 2, "#6E4A2A");
        painter.rect(7, 0, 2, 22, "#8E6438");
        painter.rect(11, 0, 2, 23, "#543721");
        painter.rect(9, 9, 2, 3, "#543721");
        painter.rect(7, 0, 6, 5, "#4A301D");
    });

export const rockTexture = () =>
    spriteTexture(
        [
            ".....oooooo.....",
            "...oohhhhmmoo...",
            "..ohhhhhmmmmdo..",
            ".ohhhhmmmmmmddo.",
            ".ohhmmmmmddmmdo.",
            "ohmmmmmmmmdddddo",
            "ommmmddmmmmddddo",
            "ommmdddddddddddo",
            ".oodddddddddooo.",
            "...oooooooooo...",
        ],
        { o: "#4A4F5C", h: "#C9CED6", m: "#9EA5B1", d: "#767D8C" },
    );

export const stumpTexture = () =>
    spriteTexture(
        [
            "....oooooooo....",
            "..oolllllllloo..",
            ".ollrrrrrrrrllo.",
            ".olrllllllllrlo.",
            ".olrlrrrrrrlrlo.",
            ".ollrrrrrrrrllo.",
            ".oboollllllooDo.",
            ".obbboooooobDDo.",
            ".obBbbbBbbbBDDo.",
            "oobbbBbbbBbbDDoo",
            "obbooobbbbooDDDo",
            ".oo..oooooo.ooo.",
        ],
        { o: "#3E2A1C", l: "#E2BD84", r: "#BD9157", b: "#8E6438", B: "#6E4A2A", D: "#543721" },
    );

export const grassTuftTexture = ({ light, dark }: SeasonLook["tuft"]) =>
    spriteTexture(
        ["...g.....", ".g.gg..g.", ".gg.g.gg.", "g.gggg.gg", "ggGgGggG.", ".GGgGGGG.", "..GGGGG.."],
        { g: light, G: dark },
    );

export function flowerTexture(petal: string, center: string, stem: string): Texture {
    return spriteTexture(
        [".p...", "pcp.p", ".p.pc", ".g..p", ".gg.g", "g.ggg", ".ggg."],
        { p: petal, c: center, g: stem },
    );
}

export const lilyPadTexture = () =>
    spriteTexture(
        ["...oooooo...", ".oolllllloo.", "olllllll...o", "olllll..oooo", "ommlllllllmo", ".oommmmmmoo.", "...oooooo..."],
        { o: "#2D6B4A", l: "#5DB568", m: "#43975A" },
    );

export const reedTexture = ({ head, light, dark }: SeasonLook["reed"]) =>
    spriteTexture(
        [
            "..b.......",
            "..b....b..",
            "..b....b..",
            "..b.b..b..",
            "..g.b..b..",
            "..g.b..g..",
            "g.g.g..g.g",
            "g.g.g.gg.g",
            ".gg.g.gg.g",
            ".gggg.ggg.",
            "..gGgGgG..",
            "..GGGGGG..",
        ],
        { b: head, g: light, G: dark },
    );

const CROP_ROWS: Record<CropKind, { rows: string[]; palette: Record<string, string> }> = {
    sprout: {
        rows: [".ll...ll.", "llhl.lhll", ".llhlhll.", "...ldl...", "....d....", "...ddd..."],
        palette: { l: "#6FC04D", h: "#A9E57A", d: "#47853A" },
    },
    mustard_greens: {
        rows: [
            "....oo..oo....",
            "...ohho.hho...",
            ".oo.ohlolho.o.",
            "ohho.lhhllohho",
            "ohlhoollloohlo",
            ".ollhlwwlhllo.",
            "ooollhwwhllooo",
            "ohhlllwwlllhho",
            ".ollllwwllllo.",
            "..oollwwlloo..",
            "....owwwwo....",
        ],
        palette: { o: "#2F6E35", h: "#A3E070", l: "#5DB551", w: "#E6F3CF" },
    },
    strawberry: {
        rows: [
            "....ogggo.....",
            "..ogghhggggo..",
            ".oghhggwghhgo.",
            "oghggggwyghggo",
            "ogggrrggwggggo",
            "oggrprrgggrrgo",
            ".ogrrrRggrprro",
            "..ogrRgogrrrRo",
            "....oo...orRo.",
            "..........oo..",
        ],
        palette: { o: "#2F6E35", g: "#4FA548", h: "#86CF62", r: "#E2403F", R: "#A9282F", p: "#FFB3A8", w: "#FFFFFF", y: "#FFD86B" },
    },
    water_spinach: {
        rows: [
            "...o......o...",
            "..oho.oo.oho..",
            "..olo.oho.olo.",
            ".oolloolloollo",
            "ohooldollodloo",
            "ollo.dlldodo..",
            ".ollodddoohho.",
            "..oodoldodllo.",
            "ohhododdodoo..",
            ".olloddddo....",
            "..ooooooo.....",
        ],
        palette: { o: "#1F5B33", h: "#9BE07A", l: "#4FB052", d: "#BFE39A" },
    },
    watermelon: {
        rows: [
            "....oooooo....",
            "..oohlmhlmoo..",
            ".ohhlmhhlmllo.",
            "ohhlmmhllmmldo",
            "ohllmhhllmmldo",
            "ohllmhlllmmldo",
            "ollmmhlldmmddo",
            ".ollmmlldmddoo",
            ".goollmddmoogo",
            "gGg.oooooooGgo",
            ".g..........g.",
        ],
        palette: { o: "#173F2A", g: "#5DB551", G: "#2F7D32", h: "#A4DE6E", l: "#74BE4E", m: "#1F6B36", d: "#4A9A40" },
    },
    sweet_potato: {
        rows: [
            "...oo....oo...",
            "..ohlo..ohlo..",
            ".ohlllooolllo.",
            ".olpllohlplo..",
            "..olpohllplloo",
            ".oohloplllphlo",
            "ohllploplpollo",
            "ollpooopooooo.",
            ".oooorRrorRo..",
            "...orRRoorRo..",
            "....ooo..oo...",
        ],
        palette: { o: "#3F3A1E", h: "#A8B84A", l: "#6E8F3A", p: "#8A4A6B", r: "#D9688A", R: "#A83F66" },
    },
    pumpkin: {
        rows: [
            "......oso.....",
            ".oo..osso.oo..",
            "oggo.oso.oggo.",
            ".oggoooooggo..",
            "..oolhlldloo..",
            ".olhdlhldlldo.",
            "olhldlhldlldRo",
            "olhldlhldlldRo",
            "ollldllldlldRo",
            ".oldRdldRddRo.",
            "..ooooooooooo.",
        ],
        palette: { o: "#6B2F14", s: "#7A8F3A", g: "#6E8F3A", l: "#F08A2C", h: "#FFB657", d: "#D26A1E", R: "#B5521A" },
    },
    daikon: {
        rows: [
            "..oo..oo..oo..",
            ".ohlo.oho.olo.",
            "..oloohloolho.",
            ".oolhollolhoo.",
            "ohlollhlolollo",
            ".oo.ollllo.oo.",
            "....ogwggo....",
            "...owwwwwSo...",
            "...owwwwwSo...",
            "...owwwwSSo...",
            "....oooooo....",
        ],
        palette: { o: "#3C5B46", h: "#A8D98A", l: "#5FA35A", g: "#BFE0A0", w: "#FFFFFF", S: "#CBD8DE" },
    },
    cabbage: {
        rows: [
            "....oooooo....",
            "..oollllllloo.",
            ".olhhlwwlhhllo",
            "olhlwhhhhwlhlo",
            "ollwhhwwhhwllo",
            "olwhhwhhwhhwlo",
            "olwhwhhhhwhwlo",
            "ollwhhhhhhwllo",
            ".oldwwwwwwdlo.",
            "..ooddddddoo..",
            "....oooooo....",
        ],
        palette: { o: "#3B7A48", l: "#7CC476", h: "#CDEFB0", w: "#A6DC94", d: "#5BA564" },
    },
};

export function cropTexture(kind: CropKind): Texture {
    return spriteTexture(CROP_ROWS[kind].rows, CROP_ROWS[kind].palette);
}
