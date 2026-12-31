import { brushTexture, curvedShape, dab, line, shape } from "../../art/brush";
import type { Brush } from "../../art/brush";
import { CLIFF_WALL } from "../../tokens/ground";
import { MOSS, SOOT, WOOD } from "../../tokens/materials";
import { CRYSTAL_GLOW, RAIL } from "../../tokens/mine";
import type { PropBuilder } from "../shared/prop";
import { paintSpirit } from "../shared/spirit";
import { paintBeam } from "../shared/timber";
import { paintCrystal } from "./salt-crystals";

const SIZE = { width: 84, height: 68 };
const DOORWAY = { x: 19, y: 22, width: 46, height: 45 };
const ARCH_STONES = 17;

export const mineEntrance: PropBuilder = (stage) => {
    const texture = stage.withSnow(entranceTexture(), 1);
    return ({ x, y }) => {
        stage.place(texture, x, y, 1);
    };
};

const entranceTexture = () =>
    brushTexture(SIZE.width, SIZE.height, (brush) => {
        curvedShape(brush, [[8, 66], [4, 24, 24, 10], [42, -2, 62, 11], [82, 26, 76, 66]], CLIFF_WALL.deep);
        paintArch(brush);
        paintDoorway(brush);
        paintBeam(brush, [[20, 66], [21, 22]], 5.4);
        paintBeam(brush, [[64, 66], [63, 22]], 5.4);
        paintBeam(brush, [[12, 20], [72, 20]], 6.4);
        paintBeam(brush, [[21, 34], [30, 22]], 3);
        paintBeam(brush, [[63, 34], [54, 22]], 3);
        shape(brush, [[33, 11], [51, 11], [51, 18], [33, 18]], WOOD.light, WOOD.outline, 0.7);
        paintSpirit(brush, "fish", 38, 10.8, { width: 8, height: 7.4 }, { fill: WOOD.outline, outline: WOOD.outline, outlineWidth: 0.4 });
        dab(brush, 30, 8, 8, 2.6, MOSS.base);
        dab(brush, 58, 7, 6, 2.2, MOSS.dark);
    });

function paintArch(brush: Brush): void {
    for (let index = 0; index < ARCH_STONES; index++) {
        const angle = Math.PI * (1 + index / (ARCH_STONES - 1));
        const x = 42 + Math.cos(angle) * 34;
        const y = 46 + Math.sin(angle) * 36;
        dab(brush, x, y + 1.4, 7, 5.6, CLIFF_WALL.deep);
        dab(brush, x - 0.6, y - 0.4, 6, 4.6, index % 2 ? CLIFF_WALL.dark : CLIFF_WALL.base);
        dab(brush, x - 1.6, y - 2, 3, 1.6, CLIFF_WALL.light);
    }
    for (const x of [8, 76]) {
        for (let index = 0; index < 3; index++) dab(brush, x, 48 + index * 7, 6, 4.6, index % 2 ? CLIFF_WALL.base : CLIFF_WALL.dark);
    }
}

function paintDoorway(brush: Brush): void {
    const { x, y, width, height } = DOORWAY;
    brush.fillStyle = SOOT;
    brush.fillRect(x, y, width, height);
    const glow = brush.createRadialGradient(42, 50, 2, 42, 50, 30);
    glow.addColorStop(0, `${CRYSTAL_GLOW}B0`);
    glow.addColorStop(1, `${CRYSTAL_GLOW}00`);
    brush.fillStyle = glow;
    brush.fillRect(x, y, width, height);
    paintCrystal(brush, { x: 28, y: 60, width: 5, height: 12, lean: 2, tint: 0 });
    paintCrystal(brush, { x: 57, y: 60, width: 5, height: 13, lean: -2, tint: 2 });
    for (const railX of [35, 49]) line(brush, [[railX + (42 - railX) * 0.4, 40], [railX, 67]], 1.6, RAIL.base);
}
