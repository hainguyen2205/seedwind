import { farm } from "../data/areas/farm";
import { applyAction } from "./actions";
import { buildObstacles } from "./collision";
import { movePlayer } from "./movement";
import type { MoveInput } from "./movement";
import { createState } from "./state";
import type { Action, AreaDef, DeepReadonly, GameEvent, GameState } from "./types";

type Listener = (event: GameEvent) => void;

export type Game = ReturnType<typeof createGame>;

export function createGame(area: AreaDef = farm) {
    const state = createState(area);
    const obstacles = buildObstacles(area);
    const listeners = new Set<Listener>();

    function dispatch(action: Action): void {
        for (const event of applyAction(state, action)) {
            for (const listener of listeners) listener(event);
        }
    }

    function subscribe(listener: Listener): () => void {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }

    function advance(input: MoveInput, dt: number): void {
        movePlayer(state.player, input, dt, obstacles);
    }

    return { state: state as DeepReadonly<GameState>, dispatch, subscribe, advance };
}
