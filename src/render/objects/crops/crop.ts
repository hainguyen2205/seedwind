import type { Texture } from "pixi.js";
import type { CropKind, CropPlot, Season } from "../../../core/types";
import { brushTexture, dab, line, roundLight } from "../../art/brush";
import type { Brush } from "../../art/brush";
import { CROP_COLORS } from "../../tokens/crops";
import type { CropShades } from "../../tokens/crops";

type SamplePlot = Exclude<CropPlot, "wheat">;
type PaintCrop = (brush: Brush, shades: CropShades) => void;

const SIZE = { width: 16, height: 14 };
const MIDDLE = SIZE.width / 2;
const SOIL_LINE = SIZE.height - 1;

const SAMPLE_CROPS: Record<Season, Record<Exclude<SamplePlot, "sprout">, CropKind>> = {
    spring: { quick: "mustard_greens", slow: "strawberry" },
    summer: { quick: "water_spinach", slow: "watermelon" },
    autumn: { quick: "sweet_potato", slow: "pumpkin" },
    winter: { quick: "daikon", slow: "cabbage" },
};

const CROP_PAINTERS: Record<CropKind, PaintCrop> = {
    sprout: (brush, shades) => {
        line(brush, [[MIDDLE, SOIL_LINE], [MIDDLE, 9]], 0.8, shades.dark);
        paintLeaf(brush, MIDDLE, 9.4, 4.4, -2.7, shades);
        paintLeaf(brush, MIDDLE, 9.4, 4.4, -0.45, shades);
    },
    mustard_greens: (brush, shades) => {
        paintLeafFan(brush, shades, 9, 7.6, SOIL_LINE - 2);
        for (const lean of [-1.8, 0, 1.8]) line(brush, [[MIDDLE + lean * 0.4, SOIL_LINE], [MIDDLE + lean, 8]], 1.3, shades.fruit);
        paintLeafFan(brush, shades, 5, 5, SOIL_LINE - 3);
    },
    strawberry: (brush, shades) => {
        paintLeafFan(brush, shades, 9, 6.6, SOIL_LINE - 1.6);
        for (const [x, y] of [[4, 11.4], [11.6, 11.8], [8.2, 12]]) paintBerry(brush, x, y, shades);
    },
    water_spinach: (brush, shades) => {
        for (const lean of [-4, -1.5, 1.5, 4]) line(brush, [[MIDDLE + lean * 0.3, SOIL_LINE], [MIDDLE + lean, 4.5]], 0.8, shades.fruitDark);
        paintLeafFan(brush, shades, 11, 8.6, SOIL_LINE - 2.6);
    },
    watermelon: (brush, shades) => {
        paintLeafFan(brush, shades, 7, 7, SOIL_LINE - 1);
        paintMelon(brush, shades, 5.4, 4.4, 5);
    },
    sweet_potato: (brush, shades) => {
        for (const [x, angle] of [[5.4, 0.4], [10.8, -0.3]]) {
            dab(brush, x, 12, 2.6, 1.4, shades.fruitDark, angle);
            dab(brush, x - 0.3, 11.7, 2.1, 1, shades.fruit, angle);
        }
        paintLeafFan(brush, shades, 11, 7, SOIL_LINE - 2.4);
    },
    pumpkin: (brush, shades) => {
        paintLeafFan(brush, shades, 6, 7, SOIL_LINE - 2);
        paintMelon(brush, shades, 5.6, 4.2, 5);
        line(brush, [[MIDDLE, 5.2], [MIDDLE + 0.6, 3.6]], 1.2, shades.dark);
    },
    daikon: (brush, shades) => {
        dab(brush, MIDDLE, 11.2, 2.7, 2.4, shades.fruitDark);
        dab(brush, MIDDLE - 0.3, 10.9, 2.3, 2.1, shades.fruit);
        paintLeafFan(brush, shades, 8, 7.4, 9.6);
    },
    cabbage: (brush, shades) => {
        for (let index = 0; index < 8; index++) {
            const angle = (index / 8) * Math.PI * 2;
            dab(brush, MIDDLE + Math.cos(angle) * 4, 8 + Math.sin(angle) * 3, 2.9, 2.5, index > 0 && index < 4 ? shades.dark : shades.base);
        }
        dab(brush, MIDDLE, 7.8, 4.2, 3.7, shades.fruitDark);
        dab(brush, MIDDLE - 0.3, 7.4, 3.8, 3.2, shades.fruit);
        dab(brush, MIDDLE - 0.8, 6.7, 2.3, 1.8, shades.fruitLight);
        line(brush, [[MIDDLE - 2.4, 8.8], [MIDDLE, 7], [MIDDLE + 2.4, 8.8]], 0.5, shades.fruitDark);
    },
};

export function sampleCropTexture(plot: SamplePlot, season: Season): Texture {
    const kind = plot === "sprout" ? plot : SAMPLE_CROPS[season][plot];
    return brushTexture(SIZE.width, SIZE.height, (brush) => CROP_PAINTERS[kind](brush, CROP_COLORS[kind]));
}

function paintLeafFan(brush: Brush, shades: CropShades, count: number, length: number, baseY: number): void {
    const leaves = Array.from({ length: count }, (_, index) => (index / (count - 1)) * 2 - 1).sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const side of leaves) {
        paintLeaf(brush, MIDDLE + side, baseY, length * (1 - Math.abs(side) * 0.12), -Math.PI / 2 + side * 1.35, shades);
    }
}

function paintLeaf(brush: Brush, x: number, y: number, length: number, angle: number, { dark, base, light }: CropShades): void {
    const reachX = Math.cos(angle) * length;
    const reachY = Math.sin(angle) * length;
    const isSunny = reachX <= 0.5;
    dab(brush, x + reachX * 0.55, y + reachY * 0.55, length * 0.5, length * 0.25, dark, angle);
    dab(brush, x + reachX * 0.56, y + reachY * 0.56 - 0.25, length * 0.44, length * 0.19, base, angle);
    if (isSunny) dab(brush, x + reachX * 0.66 - 0.2, y + reachY * 0.66 - 0.5, length * 0.26, length * 0.1, light, angle);
    line(brush, [[x, y], [x + reachX * 0.8, y + reachY * 0.8]], 0.35, isSunny ? light : dark);
}

function paintBerry(brush: Brush, x: number, y: number, { dark, fruit, fruitDark, fruitLight }: CropShades): void {
    dab(brush, x, y, 1.55, 1.6, fruitDark);
    dab(brush, x - 0.15, y - 0.15, 1.3, 1.35, fruit);
    dab(brush, x - 0.5, y - 0.5, 0.4, 0.35, fruitLight);
    dab(brush, x, y - 1.4, 1, 0.4, dark);
}

function paintMelon(brush: Brush, { fruit, fruitDark, fruitLight }: CropShades, radiusX: number, radiusY: number, ribs: number): void {
    const y = SOIL_LINE - radiusY;
    dab(brush, MIDDLE, y, radiusX, radiusY, roundLight(brush, MIDDLE, y, radiusX, radiusY, [fruitLight, fruit, fruitDark]));
    brush.strokeStyle = fruitDark;
    brush.lineWidth = 0.5;
    for (let rib = 0; rib < ribs; rib++) {
        const width = Math.abs((rib / (ribs - 1)) * 2 - 1) * radiusX;
        brush.beginPath();
        brush.ellipse(MIDDLE, y, width, radiusY - 0.2, 0, rib < ribs / 2 ? Math.PI / 2 : -Math.PI / 2, rib < ribs / 2 ? Math.PI * 1.5 : Math.PI / 2);
        brush.stroke();
    }
}
