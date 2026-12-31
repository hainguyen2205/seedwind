import { bottomCenterOf } from "../../core/grid";
import type { PropDef, PropKind } from "../../core/types";
import { chicken } from "../objects/animals/chicken";
import { cow } from "../objects/animals/cow";
import { windmill } from "../objects/buildings/windmill";
import { barrel } from "../objects/decor/barrel";
import { flowerBed } from "../objects/decor/flower-bed";
import { hay } from "../objects/decor/hay";
import { lampPost } from "../objects/decor/lamp-post";
import { mailbox } from "../objects/decor/mailbox";
import { noticeBoard } from "../objects/decor/notice-board";
import { pinwheel } from "../objects/decor/pinwheel";
import { rock } from "../objects/decor/rock";
import { scarecrow } from "../objects/decor/scarecrow";
import { sign } from "../objects/decor/sign";
import { well } from "../objects/decor/well";
import { windPillar } from "../objects/decor/wind-pillar";
import { bush } from "../objects/plants/bush";
import { pineTree } from "../objects/plants/pine";
import { stump } from "../objects/plants/stump";
import { cherryTree, oakTree } from "../objects/plants/tree";
import type { PlaceProp, PropBuilder } from "../objects/shared/prop";
import type { Stage } from "../objects/shared/stage";

const PROP_BUILDERS: Record<PropKind, PropBuilder> = {
    cherry_tree: cherryTree,
    oak_tree: oakTree,
    pine_tree: pineTree,
    bush,
    rock,
    stump,
    mailbox,
    barrel,
    sign,
    scarecrow,
    hay,
    cow,
    chicken,
    windmill,
    pinwheel,
    lamp_post: lampPost,
    flower_bed: flowerBed,
    well,
    notice_board: noticeBoard,
    fox_pillar: windPillar("fox"),
    fish_pillar: windPillar("fish"),
    deer_pillar: windPillar("deer"),
    owl_pillar: windPillar("owl"),
};

export function addProps(stage: Stage, props: PropDef[]): void {
    const placers = new Map<PropKind, PlaceProp>();
    props.forEach((prop, index) => {
        const place = placers.get(prop.kind) ?? PROP_BUILDERS[prop.kind](stage);
        placers.set(prop.kind, place);
        place(bottomCenterOf(prop), index + 11);
    });
}
