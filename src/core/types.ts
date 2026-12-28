export type Direction = "len" | "xuong" | "trai" | "phai";
export type AreaId = "nong_trai";

export interface PlayerState {
    area: AreaId;
    x: number;
    y: number;
    facing: Direction;
}

export interface GameState {
    player: PlayerState;
}
