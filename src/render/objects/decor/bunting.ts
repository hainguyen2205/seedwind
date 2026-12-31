import { bottomCenterOf } from "../../../core/grid";
import type { BuntingDef, PixelPoint } from "../../../core/types";
import { brushTexture, line, shape } from "../../art/brush";
import type { Point } from "../../art/brush";
import { KITE, WOOD } from "../../tokens/materials";
import { GUST } from "../../tokens/motion";
import { HEIGHT } from "../../tokens/scale";
import type { Stage } from "../shared/stage";
import { createGustMeter } from "../shared/wind";
import { LAMP_POST_OFFSET } from "./lamp-post";

const FLAG = { width: 7, height: 8 };
const FLAG_GAP = 9;
const SAG = 9;
const MARGIN = 2;

export function addBunting(stage: Stage, { from, to }: BuntingDef): void {
    const start = topOfLampPost(bottomCenterOf(from));
    const end = topOfLampPost(bottomCenterOf(to));
    const baseY = Math.max(start.y, end.y) + HEIGHT.lampPost;
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const pointAt = (along: number): PixelPoint => ({
        x: start.x + (end.x - start.x) * along,
        y: start.y + (end.y - start.y) * along + Math.sin(along * Math.PI) * SAG,
    });

    const left = Math.min(start.x, end.x) - MARGIN;
    const top = Math.min(start.y, end.y) - MARGIN;
    const width = Math.abs(end.x - start.x) + MARGIN * 2;
    const height = Math.abs(end.y - start.y) + SAG + MARGIN * 2;
    const ropePoints = Array.from({ length: 25 }, (_, index): Point => {
        const { x, y } = pointAt(index / 24);
        return [x - left, y - top];
    });
    const rope = stage.place(brushTexture(width, height, (brush) => line(brush, ropePoints, 0.8, WOOD.outline)), left + width / 2, baseY);
    rope.y = top + height;

    const flags = [KITE.rose, KITE.gold, KITE.sky, KITE.cream].map(flagTexture);
    const count = Math.floor(length / FLAG_GAP);
    for (let index = 1; index < count; index++) {
        const { x, y } = pointAt(index / count);
        const flag = stage.place(flags[index % flags.length], x, baseY);
        flag.anchor.set(0.5, 0);
        flag.y = y - 0.3;
        const gustAt = createGustMeter(x, y);
        stage.animate(({ seconds }) => {
            flag.skew.x = gustAt(seconds) * GUST.lean;
        });
    }
}

function topOfLampPost({ x, y }: PixelPoint): PixelPoint {
    return { x: x + LAMP_POST_OFFSET, y: y - HEIGHT.lampPost + 3 };
}

function flagTexture(color: string) {
    return brushTexture(FLAG.width, FLAG.height, (brush) =>
        shape(brush, [[0.5, 0.4], [FLAG.width - 0.5, 0.4], [FLAG.width / 2, FLAG.height - 0.6]], color, WOOD.outline, 0.4),
    );
}
