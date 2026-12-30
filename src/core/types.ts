export type Direction = "up" | "down" | "left" | "right";
export type AreaId = "farm";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Weather = "sunny" | "rain" | "snow";

export interface PlayerState {
    area: AreaId;
    x: number;
    y: number;
    facing: Direction;
}

export interface GameState {
    season: Season;
    weather: Weather;
    player: PlayerState;
}
