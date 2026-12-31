import type { MoveInput } from "../core/movement";

const LEFT_KEYS = ["KeyA", "ArrowLeft"];
const RIGHT_KEYS = ["KeyD", "ArrowRight"];
const UP_KEYS = ["KeyW", "ArrowUp"];
const DOWN_KEYS = ["KeyS", "ArrowDown"];

export const heldKeys = new Set<string>();

export function listenToKeyboard(): void {
    window.addEventListener("keydown", (event) => {
        // macOS sends no keyup for other keys while Cmd is held, so they would stay stuck in heldKeys.
        if (event.metaKey) {
            heldKeys.clear();
            return;
        }
        heldKeys.add(event.code);
    });
    window.addEventListener("keyup", (event) => heldKeys.delete(event.code));
    window.addEventListener("blur", () => heldKeys.clear());
}

export function onKeyPress(code: string, action: () => void): void {
    window.addEventListener("keydown", (event) => {
        const isShortcut = event.metaKey || event.ctrlKey || event.altKey;
        if (event.code === code && !event.repeat && !isShortcut) action();
    });
}

export function readMoveInput(): MoveInput {
    return { x: readAxis(LEFT_KEYS, RIGHT_KEYS), y: readAxis(UP_KEYS, DOWN_KEYS) };
}

function readAxis(negativeKeys: string[], positiveKeys: string[]): -1 | 0 | 1 {
    const negative = negativeKeys.some((code) => heldKeys.has(code));
    const positive = positiveKeys.some((code) => heldKeys.has(code));
    if (negative === positive) return 0;
    return negative ? -1 : 1;
}
