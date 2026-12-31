import { bottomCenterOf } from "../../core/grid";
import type { PropDef, PropKind } from "../../core/types";
import { chicken } from "../objects/animals/chicken";
import { cow } from "../objects/animals/cow";
import { barrel } from "../objects/decor/barrel";
import { cart } from "../objects/decor/cart";
import { crates } from "../objects/decor/crates";
import { flowerBed } from "../objects/decor/flower-bed";
import { hay } from "../objects/decor/hay";
import { lampPost } from "../objects/decor/lamp-post";
import { mailbox } from "../objects/decor/mailbox";
import { noticeBoard } from "../objects/decor/notice-board";
import { pinwheel } from "../objects/decor/pinwheel";
import { rock } from "../objects/decor/rock";
import { brokenPillar, fallenPillar, ruinSide, ruinStub, ruinWall } from "../objects/decor/ruin";
import { scarecrow } from "../objects/decor/scarecrow";
import { sign } from "../objects/decor/sign";
import { stuckKite } from "../objects/decor/stuck-kite";
import { well } from "../objects/decor/well";
import { windHarp } from "../objects/decor/wind-harp";
import { windPillar } from "../objects/decor/wind-pillar";
import { bush } from "../objects/plants/bush";
import { pineTree } from "../objects/plants/pine";
import { strangeSeed } from "../objects/plants/strange-seed";
import { stump } from "../objects/plants/stump";
import { cherryTree, mapleTree, oakTree } from "../objects/plants/tree";
import type { PlaceProp, PropBuilder } from "../objects/shared/prop";
import type { Stage } from "../objects/shared/stage";

const PROP_BUILDERS: Record<PropKind, PropBuilder> = {
    cherry_tree: cherryTree,
    oak_tree: oakTree,
    pine_tree: pineTree,
    maple_tree: mapleTree,
    bush,
    rock,
    stump,
    mailbox,
    barrel,
    cart,
    crates,
    sign,
    scarecrow,
    hay,
    cow,
    chicken,
    pinwheel,
    lamp_post: lampPost,
    flower_bed: flowerBed,
    well,
    notice_board: noticeBoard,
    fox_pillar: windPillar("fox"),
    fish_pillar: windPillar("fish"),
    deer_pillar: windPillar("deer"),
    owl_pillar: windPillar("owl"),
    strange_seed: strangeSeed,
    ruin_wall: ruinWall,
    ruin_stub: ruinStub,
    ruin_side: ruinSide,
    broken_pillar: brokenPillar,
    fallen_pillar: fallenPillar,
    wind_harp: windHarp,
    stuck_kite: stuckKite,
};

export function addProps(stage: Stage, props: PropDef[]): void {
    const placers = new Map<PropKind, PlaceProp>();
    props.forEach((prop, index) => {
        const place = placers.get(prop.kind) ?? PROP_BUILDERS[prop.kind](stage);
        placers.set(prop.kind, place);
        place(bottomCenterOf(prop), index + 11);
    });
}
