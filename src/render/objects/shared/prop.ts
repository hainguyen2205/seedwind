import type { Texture } from "pixi.js";
import type { PixelPoint, Season } from "../../../core/types";
import type { Stage } from "./stage";

export type PlaceProp = (foot: PixelPoint, seed: number) => void;
export type PropBuilder = (stage: Stage) => PlaceProp;

export function simpleProp(snowDepth: number, paint: (season: Season) => Texture): PropBuilder {
    return (stage) => {
        const texture = stage.withSnow(paint(stage.season), snowDepth);
        return ({ x, y }) => {
            stage.castRoundShadow(x + 1, y - 1, texture.width * 0.45, 3);
            stage.place(texture, x, y, 1);
        };
    };
}
