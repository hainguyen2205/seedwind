import { spriteTexture } from "../../art/pixels";
import { CHICKEN } from "../../tokens/animals";
import type { PropBuilder } from "../shared/prop";

const ROWS = [
    ".......rr...",
    "......orro..",
    ".....owwwo..",
    "oo...owewyy.",
    "owo..owwrro.",
    "owwoowwwo...",
    "owwwwwwwo...",
    ".owWWwwwo...",
    ".oowwwwoo...",
    "...ooooo....",
    "....y.y.....",
    "....yy.yy...",
];

export const chicken: PropBuilder = (stage) => {
    const { outline, feather, shade, comb, beak, eye } = CHICKEN;
    const texture = spriteTexture(ROWS, { o: outline, w: feather, W: shade, r: comb, y: beak, e: eye });
    return ({ x, y }, seed) => {
        stage.castRoundShadow(x, y - 0.5, 5, 1.8);
        stage.place(texture, x, y).scale.x = seed % 2 === 0 ? 1 : -1;
    };
};
