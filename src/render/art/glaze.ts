import { OBJECT_LIGHT } from "../tokens/light";
import type { Brush } from "./brush";

export function glaze(brush: Brush): void {
    const { width, height } = brush.canvas;
    const { sun, dusk, sunAlpha, duskAlpha } = OBJECT_LIGHT;
    brush.save();
    brush.resetTransform();
    brush.globalCompositeOperation = "source-atop";
    for (const [color, alpha, fromX, fromY] of [[sun, sunAlpha, 0.1, 0.05], [dusk, duskAlpha, 0.95, 1]] as const) {
        const gradient = brush.createRadialGradient(width * fromX, height * fromY, 0, width * fromX, height * fromY, Math.max(width, height) * 0.9);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, `${color}00`);
        brush.globalAlpha = alpha;
        brush.fillStyle = gradient;
        brush.fillRect(0, 0, width, height);
    }
    brush.restore();
}
