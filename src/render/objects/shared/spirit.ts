import type { Brush } from "../../art/brush";
import { dab } from "../../art/brush";
import type { Spirit } from "../../tokens/spirits";

export const SPIRIT_BOX = 24;

interface Figure {
    outline: string;
    eyes: [x: number, y: number, radius: number][];
}

interface Paint {
    fill: string | CanvasGradient;
    outline: string;
    outlineWidth: number;
}

const FIGURES: Record<Spirit, Figure> = {
    fox: {
        outline: `M15 22.5C21 23.5 24 18 22 12C21.5 9.5 19.5 8.5 18.5 10C20 13 18 17 14 18Z
            M6.5 22.5C6.5 17 8 13 10 11C14 11 16.8 15 16.5 22.5Z
            M2.6 9.8L7 6.5L7.2 2L9.8 5L12.4 2.4L12.8 8C12.8 11 10.5 12.8 8.5 12.2C6.5 11.8 5 10.8 2.6 9.8Z`,
        eyes: [[7.6, 8.4, 0.7]],
    },
    fish: {
        outline: `M2 13.5C6 9 12 9.4 18 14.5C13 18.6 6 18 2 13.5Z
            M16.4 14L23 9L20.8 14.8L23 20.5L16.4 15.5Z
            M7.6 11.5C9 5.5 13.5 2.2 18.6 1.6C17.2 6 14.8 10 12 12.6Z
            M9 16C10 19.4 12.5 22 16 22.6C15.6 19.8 14.4 17.6 13 15.8Z`,
        eyes: [[5.4, 13, 0.8]],
    },
    deer: {
        outline: `M8 10.6C12 9.8 17 10.2 19.4 11.8L19.8 16C16 17.8 11 17.8 8.4 16.6Z
            M5.8 6.5L9.2 5.8L12 11.5L8 15Z
            M2 9L5.2 5.6L8.8 5L9 8.2L5.5 9.8Z
            M8.8 15L11 15L10.8 23L9 23Z M11.8 16L13.4 16L13.2 23L11.6 23Z
            M16 16L18 15.6L18 23L16.4 23Z M18.2 15L20 14.5L20.6 23L19 23Z
            M7 5.8L6 2.9L3.4 1.4L3.9 0.4L6.4 1.7L6.8 0L8 0.2L7.9 2.8L8.3 5.4Z
            M8.2 5.6L9.5 3L9 0.6L10.2 0.3L10.8 2.2L13 0.6L13.8 1.6L11 4L9.4 6Z
            M19 11.6L21.6 13L19.4 14.6Z`,
        eyes: [[5.7, 7.2, 0.6]],
    },
    owl: {
        outline: `M6.5 9C5.5 17 8 23 12 23C16 23 18.5 17 17.5 9Z
            M5.4 2L8.6 4C10.6 3.2 13.4 3.2 15.4 4L18.6 2C19.2 6 18.4 11.4 12 12C5.6 11.4 4.8 6 5.4 2Z
            M6.4 9.5C3 13 3.4 18.4 6.8 21C7.8 17 7.8 13 6.4 9.5Z
            M17.6 9.5C21 13 20.6 18.4 17.2 21C16.2 17 16.2 13 17.6 9.5Z`,
        eyes: [[9.3, 7.2, 1.6], [14.7, 7.2, 1.6]],
    },
};

export function paintSpirit(brush: Brush, spirit: Spirit, x: number, y: number, size: { width: number; height: number }, paint: Paint): void {
    const { outline, eyes } = FIGURES[spirit];
    const figure = new Path2D(outline);
    brush.save();
    brush.translate(x, y);
    brush.scale(size.width / SPIRIT_BOX, size.height / SPIRIT_BOX);
    brush.strokeStyle = paint.outline;
    brush.lineWidth = paint.outlineWidth;
    brush.stroke(figure);
    brush.fillStyle = paint.fill;
    brush.fill(figure);
    for (const [eyeX, eyeY, radius] of eyes) dab(brush, eyeX, eyeY, radius, radius, paint.outline);
    brush.restore();
}
