export type PropKind =
    | "cherry_tree"
    | "oak_tree"
    | "bush"
    | "rock"
    | "stump"
    | "mailbox"
    | "barrel"
    | "sign"
    | "scarecrow"
    | "windmill";

export interface PropDef {
    kind: PropKind;
    column: number;
    row: number;
}

export const PROP_FOOTPRINT: Record<PropKind, { width: number; height: number }> = {
    cherry_tree: { width: 10, height: 6 },
    oak_tree: { width: 10, height: 6 },
    bush: { width: 16, height: 6 },
    rock: { width: 12, height: 6 },
    stump: { width: 12, height: 6 },
    mailbox: { width: 6, height: 4 },
    barrel: { width: 12, height: 6 },
    sign: { width: 10, height: 4 },
    scarecrow: { width: 6, height: 4 },
    windmill: { width: 44, height: 22 },
};
