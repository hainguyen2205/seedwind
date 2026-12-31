import { bottomCenterOf } from "../../core/grid";
import type { PropDef, PropKind, ZoneDef } from "../../core/types";
import { dab, ring, shape } from "../art/brush";
import type { Brush, Point } from "../art/brush";
import { OUTLINE, PLAZA } from "../tokens/detail";
import { COMPASS } from "../tokens/ground";
import { SPIRIT_COLORS } from "../tokens/spirits";
import type { Spirit } from "../tokens/spirits";
import { middleOf } from "./shaders";

const SPIRIT_OF_PILLAR: Partial<Record<PropKind, Spirit>> = {
    fox_pillar: "fox",
    fish_pillar: "fish",
    deer_pillar: "deer",
    owl_pillar: "owl",
};
const MEDALLION = { width: 17, height: 14, liftFromFoot: 3 };
const RAY = { start: PLAZA.compass + 3, half: 4.6, notch: 4 };

export function paintPlazaMarks(brush: Brush, plaza: ZoneDef, props: PropDef[]): void {
    const middle = middleOf(plaza);
    const pillars = props.flatMap((prop) => {
        const spirit = SPIRIT_OF_PILLAR[prop.kind];
        const foot = bottomCenterOf(prop);
        return spirit ? [{ spirit, x: foot.x, y: foot.y - MEDALLION.liftFromFoot }] : [];
    });
    if (pillars.length === 0) return;

    const reach = Math.hypot(pillars[0].x - middle.x, pillars[0].y - middle.y);
    ring(brush, middle.x, middle.y, reach, reach, 2.4, COMPASS.groove);
    ring(brush, middle.x, middle.y, reach, reach, 1.2, COMPASS.disc.light);
    for (const { spirit, x, y } of pillars) {
        const { base, dark } = SPIRIT_COLORS[spirit];
        const angle = Math.atan2(y - middle.y, x - middle.x);
        const pointAt = (along: number, across: number): Point => [
            middle.x + Math.cos(angle) * along - Math.sin(angle) * across,
            middle.y + Math.sin(angle) * along + Math.cos(angle) * across,
        ];
        const { start, half, notch } = RAY;
        shape(brush, [pointAt(start, -half), pointAt(start + notch, 0), pointAt(start, half), pointAt(reach, half * 0.6), pointAt(reach, -half * 0.6)], base, COMPASS.groove, OUTLINE.object);
        shape(brush, [pointAt(start + notch, 0), pointAt(start, half), pointAt(reach, half * 0.6), pointAt(reach, 0)], dark);
        dab(brush, x, y, MEDALLION.width + 1.2, MEDALLION.height + 1.2, COMPASS.groove);
        dab(brush, x, y, MEDALLION.width, MEDALLION.height, COMPASS.disc.light);
        ring(brush, x, y, MEDALLION.width - 2.4, MEDALLION.height - 2.2, 1.5, base);
    }
}
