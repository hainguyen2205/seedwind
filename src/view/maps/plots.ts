import { Container, Graphics, Text } from "pixi.js";
import { toBox } from "../../core/grid";
import type { BuildingDef } from "../../core/types";
import { EMPTY_PLOT_OUTLINE } from "../../render/tokens/light";

const PLOT_OUTLINE = { width: 1.5, color: EMPTY_PLOT_OUTLINE };
const LABEL_STYLE = { fontFamily: "sans-serif", fontSize: 8, fill: EMPTY_PLOT_OUTLINE };
const LABEL_RESOLUTION = 6;

export function drawPlots(plots: BuildingDef[]): Container {
    const container = new Container();
    const outlines = new Graphics();
    container.addChild(outlines);
    for (const plot of plots) {
        const { x, y, width, height } = toBox(plot);
        outlines.rect(x, y, width, height).stroke(PLOT_OUTLINE);
        const label = new Text({ text: plot.kind.replaceAll("_", " "), style: LABEL_STYLE, resolution: LABEL_RESOLUTION });
        label.anchor.set(0.5);
        label.position.set(x + width / 2, y + height / 2);
        container.addChild(label);
    }
    return container;
}
