import { bottomCenterOf } from "../../core/grid";
import type { PropDef, PropKind } from "../../core/types";
import { chicken } from "../objects/animals/chicken";
import { cow } from "../objects/animals/cow";
import { fishRack } from "../objects/coast/fish-rack";
import { driftwood } from "../objects/coast/driftwood";
import { duneGrass } from "../objects/coast/dune-grass";
import { giantConch } from "../objects/coast/giant-conch";
import { mooringPost } from "../objects/coast/mooring-post";
import { flyingFish, gull, seaTurtle } from "../objects/coast/sea-life";
import { boulder, seaRock, seaStack } from "../objects/coast/sea-rock";
import { shellChimes } from "../objects/coast/shell-chimes";
import { stoneWings } from "../objects/coast/stone-wings";
import { tidePools } from "../objects/coast/tide-pools";
import { windsock } from "../objects/coast/windsock";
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
import { mineCart } from "../objects/mine/mine-cart";
import { mineEntrance } from "../objects/mine/mine-entrance";
import { mineLamp } from "../objects/mine/mine-lamp";
import { saltCrystals } from "../objects/mine/salt-crystals";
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
    mooring_post: mooringPost,
    fish_rack: fishRack,
    windsock,
    sea_rock: seaRock,
    sea_stack: seaStack,
    boulder,
    driftwood,
    dune_grass: duneGrass,
    tide_pools: tidePools,
    shell_chimes: shellChimes,
    giant_conch: giantConch,
    stone_wings: stoneWings,
    flying_fish: flyingFish,
    sea_turtle: seaTurtle,
    gull,
    mine_entrance: mineEntrance,
    mine_cart: mineCart,
    mine_lamp: mineLamp,
    salt_crystals: saltCrystals,
};

export function addProps(stage: Stage, props: PropDef[]): void {
    const placers = new Map<PropKind, PlaceProp>();
    props.forEach((prop, index) => {
        const place = placers.get(prop.kind) ?? PROP_BUILDERS[prop.kind](stage);
        placers.set(prop.kind, place);
        place(bottomCenterOf(prop), index + 11);
    });
}
