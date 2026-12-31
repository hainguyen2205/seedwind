export const ART_DENSITY = 4;
export const GROUND_DENSITY = 3;

export const PERSON_HEIGHT = 25;

const people = (count: number) => Math.round(PERSON_HEIGHT * count);

export const HEIGHT = {
    door: people(1.25),
    barnDoor: people(1.8),
    fence: people(0.6),
    gatePost: people(0.8),
    sign: people(0.95),
    mailbox: people(0.8),
    oak: people(3.8),
    cherry: people(3.2),
    maple: people(3.5),
    pine: people(4.2),
    bush: people(0.8),
    cow: people(0.9),
    hay: people(0.7),
    pinwheel: people(1.05),
    lampPost: people(1.7),
    well: people(1.9),
    windPillar: people(2.4),
    villageHouse: people(5.4),
    storehouse: people(4.3),
    greatWindmill: people(10),
    noticeBoard: people(1.35),
    brokenPillar: people(1.9),
    windHarp: people(2.2),
};

export const RUIN = { wall: 70, stub: 28, side: 44 };
export const STONE_WINGS = { width: 140, height: 222, gap: 14 * 16 };
export const BOAT = { width: 176, height: 150 };
export const PERSON_CANVAS = { width: 26, height: 30, ground: 28 };
