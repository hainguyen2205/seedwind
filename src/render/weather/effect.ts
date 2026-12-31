import type { Container } from "pixi.js";
import type { Environment } from "../../core/types";
import type { WindFlow } from "../objects/shared/wind";

const CHANGE_SPEED = 2.2;
const CLOSE_UP_AREA = 480 * 300;

export interface View {
    left: number;
    top: number;
    width: number;
    height: number;
}

export interface WeatherFrame {
    environment: Environment;
    wind: WindFlow;
    view: View;
    seconds: number;
    dt: number;
}

export interface WeatherEffect {
    container: Container;
    update(frame: WeatherFrame): void;
}

export function amountToFill(view: View, amountInCloseUp: number): number {
    return Math.round((amountInCloseUp * view.width * view.height) / CLOSE_UP_AREA);
}

export function fadeTo(container: Container, alpha: number, dt: number): void {
    container.alpha += (alpha - container.alpha) * (1 - Math.exp(-CHANGE_SPEED * dt));
}

export function wrap(value: number, span: number): number {
    return ((value % span) + span) % span;
}
