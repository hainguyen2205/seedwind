import type { Texture } from "pixi.js";
import { smoothTexture } from "../art/pixels";
import type { Palette } from "../art/pixels";

export type FarmerSide = "front" | "back" | "side";

export interface FarmerFrames {
    idle: Texture[];
    walk: Texture[];
}

interface Pose {
    legs: string[];
    bodyDrop: number;
    leftArm: { x: number; y: number };
    rightArm: { x: number; y: number };
}

const SIZE = { width: 16, height: 25 };
const LEGS_TOP = 19;
const ARMS_TOP = 14;

const PALETTE: Palette = {
    o: "#5C3B30",
    h: "#F7DB82",
    H: "#DDAA47",
    r: "#D14B40",
    R: "#A5342F",
    b: "#7A4424",
    B: "#5A301A",
    s: "#F8CFA2",
    S: "#E3A577",
    c: "#F09A86",
    e: "#2B1A12",
    w: "#FBF5E6",
    W: "#D8CDB5",
    u: "#4A7CC4",
    U: "#345C99",
    y: "#FFD86B",
    k: "#7B4A2C",
    K: "#54301C",
};

const HAT = [
    "................",
    ".....oooooo.....",
    "....ohhhhhHo....",
    "....ohhhhhHo....",
    "....orrrrrRo....",
    ".oooohhhhhHoooo.",
    "ohhhhhhhhhhHHHHo",
    ".ooHHHHHHHHHHoo.",
];

const BODY: Record<FarmerSide, string[]> = {
    front: [
        ...HAT,
        "...obbssssbbo...",
        "...obssssssbo...",
        "...osesssseso...",
        "...osesssseso...",
        "...oscsSSscso...",
        "....oossssoo....",
        "....owuwwuwo....",
        "....ouuuuuuo....",
        "....ouyuuyuo....",
        "....ouuUUuuo....",
        "....ouuuuuuo....",
    ],
    back: [
        ...HAT,
        "...obbbbbbbbo...",
        "...obbbbbbbbo...",
        "...obBbbbbBbo...",
        "...oBbbbbbbBo...",
        "....oBBBBBBo....",
        "....oossssoo....",
        "....owuwwuwo....",
        "....owwuuwwo....",
        "....ouuuuuuo....",
        "....ouUuuUuo....",
        "....ouuuuuuo....",
    ],
    side: [
        ...HAT,
        "...obbbbssso....",
        "...obbbsssso....",
        "...oBbbsseso....",
        "...oBbSsseso....",
        "...oBbssscso....",
        "....oosssso.....",
        ".....owuwwo.....",
        ".....ouuuuo.....",
        ".....ouuuuo.....",
        ".....oUuuuo.....",
        ".....oUuuuo.....",
    ],
};

const STANDING_LEGS = [
    "....ouuuuuuo....",
    "....oUuooUuo....",
    "....okkookko....",
    "....oKkooKko....",
    ".....oo..oo.....",
];
const LEFT_LEG_UP = [
    "....ouuuuuuo....",
    "....okkooUuo....",
    "....oKkookko....",
    ".....oo.oKko....",
    ".........oo.....",
];
const RIGHT_LEG_UP = [
    "....ouuuuuuo....",
    "....oUuookko....",
    "....okkooKko....",
    "....oKko.oo.....",
    ".....oo.........",
];
const SIDE_STANDING_LEGS = [
    ".....ouuuuo.....",
    ".....oUuuuo.....",
    ".....okkkoo.....",
    ".....oKkkkko....",
    "......ooooo.....",
];
const SIDE_STRIDE_LEGS = [
    ".....ouuuuo.....",
    "....oUuouuuo....",
    "...oKkooookko...",
    "...oKKo..okkko..",
    "....oo....ooo...",
];

const ARM = [".o.", "owo", "owo", "oso", ".o."];
const SIDE_ARM = ["oWwo", "oWwo", "oSso", ".oo."];
const STILL = { x: 0, y: 0 };

function straightPose(legs: string[], leftLift: number, rightLift: number): Pose {
    return {
        legs,
        bodyDrop: leftLift || rightLift ? 1 : 0,
        leftArm: { x: 0, y: -leftLift },
        rightArm: { x: 0, y: -rightLift },
    };
}

const WALK_POSES: Pose[] = [
    straightPose(LEFT_LEG_UP, 0, 2),
    straightPose(STANDING_LEGS, 0, 0),
    straightPose(RIGHT_LEG_UP, 2, 0),
    straightPose(STANDING_LEGS, 0, 0),
];

const SIDE_WALK_POSES: Pose[] = [
    { legs: SIDE_STRIDE_LEGS, bodyDrop: 1, leftArm: { x: 2, y: -1 }, rightArm: STILL },
    { legs: SIDE_STANDING_LEGS, bodyDrop: 0, leftArm: STILL, rightArm: STILL },
    { legs: SIDE_STRIDE_LEGS, bodyDrop: 1, leftArm: { x: -2, y: -1 }, rightArm: STILL },
    { legs: SIDE_STANDING_LEGS, bodyDrop: 0, leftArm: STILL, rightArm: STILL },
];

export function createFarmerFrames(side: FarmerSide): FarmerFrames {
    const legs = side === "side" ? SIDE_STANDING_LEGS : STANDING_LEGS;
    const resting: Pose = { legs, bodyDrop: 0, leftArm: STILL, rightArm: STILL };
    const poses = side === "side" ? SIDE_WALK_POSES : WALK_POSES;
    return {
        idle: [resting, { ...resting, bodyDrop: 1 }].map((pose) => paintPose(side, pose)),
        walk: poses.map((pose) => paintPose(side, pose)),
    };
}

function paintPose(side: FarmerSide, pose: Pose): Texture {
    return smoothTexture(SIZE.width, SIZE.height, (painter) => {
        painter.sprite(pose.legs, PALETTE, 0, LEGS_TOP + 1);
        const armsTop = ARMS_TOP + pose.bodyDrop;
        if (side !== "side") {
            painter.sprite(ARM, PALETTE, 2 + pose.leftArm.x, armsTop + pose.leftArm.y);
            painter.sprite(ARM, PALETTE, 11 + pose.rightArm.x, armsTop + pose.rightArm.y);
        }
        painter.sprite(BODY[side], PALETTE, 0, pose.bodyDrop);
        if (pose.bodyDrop === 0) painter.sprite([BODY[side][18]], PALETTE, 0, 19);
        if (side === "side") painter.sprite(SIDE_ARM, PALETTE, 6 + pose.leftArm.x, armsTop + 1 + pose.leftArm.y);
    });
}
