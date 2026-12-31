import { brushTexture, line, shape } from "../../art/brush";
import type { Brush } from "../../art/brush";
import { hash } from "../../art/random";
import { CRYSTAL_GLOW, SALT_CRYSTALS } from "../../tokens/mine";
import type { PropBuilder } from "../shared/prop";

const SIZE = { width: 36, height: 30 };
const HALO = 10;
const VARIANTS = 3;
const SPREAD = [-0.42, 0.42, -0.26, 0.28, -0.1, 0.13, 0];

interface Crystal {
    x: number;
    y: number;
    width: number;
    height: number;
    lean: number;
    tint: number;
}

export const saltCrystals: PropBuilder = (stage) => {
    const textures = Array.from({ length: VARIANTS }, (_, variant) => clusterTexture(variant));
    return ({ x, y }, seed) => {
        stage.castRoundShadow(x + 1, y - 1, SIZE.width * 0.45, 3.5);
        stage.place(textures[seed % VARIANTS], x, y, 4);
    };
};

const clusterTexture = (variant: number) =>
    brushTexture(SIZE.width + HALO * 2, SIZE.height + HALO + 4, (brush) => {
        const { width, height } = SIZE;
        const middle = width / 2 + HALO;
        const foot = height + HALO;
        const halo = brush.createRadialGradient(middle, foot - height * 0.4, 2, middle, foot - height * 0.4, width * 0.7);
        halo.addColorStop(0, `${CRYSTAL_GLOW}80`);
        halo.addColorStop(1, `${CRYSTAL_GLOW}00`);
        brush.fillStyle = halo;
        brush.fillRect(0, 0, width + HALO * 2, height + HALO + 4);
        SPREAD.forEach((spread, index) => {
            paintCrystal(brush, {
                x: middle + spread * width,
                y: foot - (index > 4 ? 0 : 1),
                width: width * (0.15 + hash(variant, index) * 0.07),
                height: height * (0.95 - Math.abs(spread) * 1.15 + hash(variant, index + 9) * 0.12),
                lean: spread * width * 0.45,
                tint: variant + index,
            });
        });
    });

export function paintCrystal(brush: Brush, { x, y, width, height, lean, tint }: Crystal): void {
    const { light, base, dark } = SALT_CRYSTALS[tint % SALT_CRYSTALS.length];
    const half = width / 2;
    const shoulder = lean * 0.7;
    shape(brush, [[x - half, y], [x - half + shoulder, y - height * 0.72], [x + lean, y - height], [x + half + shoulder, y - height * 0.66], [x + half, y]], base, dark, 0.7);
    shape(brush, [[x - half + 0.4, y], [x - half + shoulder + 0.3, y - height * 0.7], [x + lean, y - height + 1], [x + lean * 0.4, y - height * 0.5], [x, y]], light);
    line(brush, [[x + width * 0.05, y], [x + lean * 0.6, y - height * 0.55], [x + lean, y - height]], 0.5, dark);
}
