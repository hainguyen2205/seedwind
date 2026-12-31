import { TILE_SIZE } from "../../../core/grid";
import type { PixelPoint, Season, TileRect } from "../../../core/types";
import type { Brush } from "../../art/brush";
import { brushTexture } from "../../art/brush";
import { glaze } from "../../art/glaze";
import { fadeWhenHidingPlayer } from "./cover";
import type { Stage } from "./stage";

interface Cottage {
    size: { width: number; height: number };
    footprint: { left: number; right: number };
    chimney?: PixelPoint;
    paint: (brush: Brush, season: Season) => void;
}

export function cottage({ size, footprint, chimney, paint }: Cottage) {
    return (stage: Stage, plot: TileRect): { chimney?: PixelPoint } => {
        const x = (plot.column + plot.columns / 2) * TILE_SIZE;
        const baseY = (plot.row + plot.rows) * TILE_SIZE;
        const left = x - size.width / 2;
        const painted = brushTexture(size.width, size.height, (brush) => {
            paint(brush, stage.season);
            glaze(brush);
        });
        const texture = stage.withSnow(painted, 2);
        stage.castSilhouette(texture, x, baseY - 5);
        stage.castBoxShadow(left + footprint.left - 1, baseY - 6, footprint.right - footprint.left + 6, 10);
        const sprite = stage.place(texture, x, baseY, 1);
        fadeWhenHidingPlayer(stage, { sprites: [sprite], x, baseY, ...size });
        return { chimney: chimney && { x: left + chimney.x, y: baseY - size.height + chimney.y } };
    };
}
