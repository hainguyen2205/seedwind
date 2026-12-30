import type { RoofShades, SeasonLook } from "../../data/seasons";
import { paintTexture, spriteTexture } from "./pixels";
import type { PixelPainter } from "./pixels";

export const HOUSE_SIZE = { width: 108, height: 100 };
export const CHIMNEY_TOP = { x: 82, y: 2 };

export const WOOD = { outline: "#4A2F1E", dark: "#8A5A34", base: "#B07A45", light: "#D19A5C" };
export const WALL = { outline: "#6B4F3A", dark: "#CDB48A", base: "#E8D5B0", light: "#F6E9CB" };
export const STONE = { outline: "#4A4F5C", dark: "#7D8492", base: "#A3A9B5", light: "#C6CBD4" };

export const houseTexture = ({ roof, windowBox }: SeasonLook) =>
    paintTexture(HOUSE_SIZE.width, HOUSE_SIZE.height, (painter) => {
        paintWalls(painter);
        paintWindow(painter, windowBox, 13, 69);
        paintWindow(painter, windowBox, 62, 69);
        paintWindow(painter, windowBox, 82, 69);
        paintDoor(painter);
        paintChimney(painter);
        paintRoof(painter, roof);
    });

function paintWalls(painter: PixelPainter): void {
    painter.rect(6, 54, 96, 46, WALL.outline);
    painter.rect(7, 54, 94, 40, WALL.base);
    for (let y = 58; y < 92; y += 5) painter.rect(7, y, 94, 1, WALL.dark);
    for (let y = 59; y < 92; y += 5) painter.rect(7, y, 94, 1, WALL.light);
    painter.rect(7, 60, 94, 4, "#A98D68");
    painter.rect(7, 64, 94, 1, WALL.dark);

    for (const x of [6, 97]) {
        painter.rect(x, 60, 5, 34, WOOD.outline);
        painter.rect(x + 1, 60, 3, 34, WOOD.base);
        painter.rect(x + 1, 60, 1, 34, WOOD.light);
    }

    painter.rect(6, 92, 96, 8, STONE.outline);
    for (let x = 7; x < 101; x += 8) {
        painter.rect(x, 93, 7, 3, STONE.base);
        painter.rect(x, 93, 6, 1, STONE.light);
        painter.rect(Math.min(x + 4, 95), 96, 6, 3, STONE.dark);
        painter.rect(x, 97, 3, 2, STONE.base);
    }
}

function paintWindow(painter: PixelPainter, windowBox: SeasonLook["windowBox"], x: number, y: number): void {
    painter.rect(x, y, 14, 14, WOOD.outline);
    painter.rect(x + 1, y + 1, 12, 12, WOOD.light);
    painter.rect(x + 2, y + 2, 10, 10, "#5FA3C7");
    painter.rect(x + 2, y + 2, 10, 4, "#9AD3EA");
    painter.rect(x + 3, y + 3, 2, 5, "#E3F6FC");
    painter.rect(x + 6, y + 2, 2, 10, WOOD.light);
    painter.rect(x + 2, y + 6, 10, 1, WOOD.light);
    painter.rect(x - 1, y + 14, 16, 5, WOOD.outline);
    painter.rect(x, y + 15, 14, 3, WOOD.base);
    painter.rect(x, y + 12, 14, 3, windowBox.leaves);
    windowBox.flowers.forEach((color, index) => {
        painter.rect(x + 1 + index * 3, y + 11 + (index % 2), 2, 2, color);
    });
}

function paintDoor(painter: PixelPainter): void {
    painter.rect(36, 66, 20, 34, WOOD.outline);
    painter.rect(37, 67, 18, 31, WOOD.light);
    painter.rect(39, 69, 14, 29, WOOD.outline);
    painter.rect(40, 70, 12, 28, "#4F7F5B");
    for (const x of [40, 44, 48]) {
        painter.rect(x, 70, 1, 28, "#74A67B");
        painter.rect(x + 3, 70, 1, 28, "#38613F");
    }
    painter.rect(43, 73, 6, 6, WOOD.outline);
    painter.rect(44, 74, 4, 4, "#FFE08A");
    painter.rect(49, 85, 2, 2, "#FFD86B");
    painter.rect(35, 97, 22, 3, STONE.outline);
    painter.rect(36, 97, 20, 2, STONE.light);
}

function paintChimney(painter: PixelPainter): void {
    painter.rect(75, 4, 14, 32, STONE.outline);
    painter.rect(76, 8, 12, 28, STONE.base);
    for (let y = 9; y < 34; y += 5) {
        painter.rect(76, y + 4, 12, 1, STONE.dark);
        painter.rect(y % 2 ? 81 : 84, y, 1, 4, STONE.dark);
        painter.rect(77, y, 3, 1, STONE.light);
    }
    painter.rect(74, 3, 16, 5, STONE.outline);
    painter.rect(75, 4, 14, 3, STONE.light);
    painter.rect(77, 3, 10, 2, "#2F2A2E");
}

function paintRoof(painter: PixelPainter, roof: RoofShades): void {
    const top = 14;
    const bottom = 61;
    for (let y = top; y <= bottom; y++) {
        const inset = Math.round(((bottom - y) / (bottom - top)) * 14);
        const width = HOUSE_SIZE.width - inset * 2;
        painter.rect(inset, y, width, 1, roof.outline);
        if (y === top || y === bottom) continue;

        const course = Math.floor((y - top) / 6);
        const line = (y - top) % 6;
        painter.rect(inset + 1, y, width - 2, 1, [roof.shine, roof.light, roof.base, roof.base, roof.base, roof.dark][line]);
        if (line === 0) continue;
        for (let x = (course % 2) * 4; x < HOUSE_SIZE.width; x += 8) {
            if (x > inset + 1 && x < inset + width - 2) painter.rect(x, y, 1, 1, roof.dark);
        }
    }
    painter.rect(12, 11, 84, 5, roof.outline);
    painter.rect(13, 12, 82, 3, roof.dark);
    painter.rect(13, 12, 82, 1, roof.shine);
    painter.rect(0, 59, HOUSE_SIZE.width, 4, WOOD.outline);
    painter.rect(1, 60, HOUSE_SIZE.width - 2, 2, WOOD.base);
    painter.rect(1, 60, HOUSE_SIZE.width - 2, 1, WOOD.light);
}

export const fenceRailTexture = () =>
    paintTexture(16, 18, (painter) => {
        for (const y of [4, 10]) {
            painter.rect(0, y, 16, 4, WOOD.outline);
            painter.rect(0, y + 1, 16, 2, WOOD.base);
            painter.rect(0, y + 1, 16, 1, WOOD.light);
        }
        paintPost(painter);
    });

export const fenceEndTexture = () => paintTexture(16, 18, paintPost);

export const fencePostTexture = () =>
    paintTexture(16, 26, (painter) => {
        painter.rect(6, 8, 4, 18, WOOD.outline);
        painter.rect(7, 8, 2, 18, WOOD.base);
        paintPost(painter);
    });

function paintPost(painter: PixelPainter): void {
    painter.rect(5, 0, 6, 18, WOOD.outline);
    painter.rect(6, 1, 4, 16, WOOD.base);
    painter.rect(6, 1, 2, 16, WOOD.light);
    painter.rect(6, 1, 4, 1, "#E9BC80");
}

export const mailboxTexture = (grass: string) =>
    spriteTexture(
        [
            "...oooooo...",
            "..orrrrrro.y",
            ".orppprrRRoy",
            ".orprrrrRRoo",
            ".orrrrrrRRo.",
            ".orwwwrrRRo.",
            ".oRRRRRRRRo.",
            "..oooooooo..",
            "....obBo....",
            "....obBo....",
            "....obBo....",
            "....obBo....",
            "....obBo....",
            "...ogbBgo...",
        ],
        { o: "#4A2F1E", r: "#4E8FC0", p: "#9AD3EA", R: "#356A95", w: "#F6E9CB", y: "#F2B33D", b: "#B07A45", B: "#8A5A34", g: grass },
    );

export const barrelTexture = () =>
    spriteTexture(
        [
            "...oooooooo...",
            ".oowwwwwwwwoo.",
            "owwwWWwwwwwwwo",
            "owwwwwwWWwwwwo",
            "osoowwwwwwooso",
            "obsssoooosssDo",
            "oblbbsssssbbDo",
            "omlmmmmmmmmmMo",
            "oblbbdbbdbbdDo",
            "oblbbdbbdbbdDo",
            "oblbbdbbdbbdDo",
            "omlmmmmmmmmmMo",
            "oblbbdbbdbbdDo",
            ".obbbdbbdbbDo.",
            "..oooooooooo..",
        ],
        { o: "#4A2F1E", w: "#6DB6DE", W: "#CFEFF8", s: "#D19A5C", b: "#B07A45", l: "#D19A5C", d: "#8A5A34", D: "#75492A", m: "#8D94A1", M: "#676E7C" },
    );

export const signTexture = (grass: string) =>
    spriteTexture(
        [
            ".ooooooooooo...",
            "ollllllllllloo.",
            "olbbbbbbbbbbblo",
            "olbddbdddbddbbo",
            "olbbbbbbbbbbblo",
            "obbbbbbbbbbboo.",
            ".ooooooooooo...",
            ".....obBo......",
            ".....obBo......",
            ".....obBo......",
            ".....obBo......",
            "....ogbBgo.....",
        ],
        { o: "#4A2F1E", l: "#E9BC80", b: "#C68F54", d: "#6E4A2A", B: "#8A5A34", g: grass },
    );

export const scarecrowTexture = () =>
    spriteTexture(
        [
            ".........ooooo.........",
            "........oyyyyyo........",
            "........oyyyyYo........",
            "........orrrrRo........",
            ".....ooooyyyyYoooo.....",
            "....oyyyyyyyyyyYYYo....",
            ".....oooossssSoooo.....",
            "........osksksSo.......",
            "........osssssSo.......",
            "........oskkkSo........",
            ".........ossso.........",
            "yoooooooooRRRooooooooy.",
            "yyobbpbbbbRRRbbbbpbBoyy",
            "yyobbbbbbbbRbbbbbbbBoyy",
            "yoooooobbpbbbbBooooooy.",
            "......obbbbbbpBo.......",
            "......obpbbbbbBo.......",
            "......obbbbpbbBo.......",
            "......oBBBBBBBBo.......",
            ".......oyoyoyoy........",
            ".........olDo..........",
            ".........olDo..........",
            ".........olDo..........",
            ".........olDo..........",
            "........oolDoo.........",
        ],
        { o: "#4A2F1E", y: "#F2CF6B", Y: "#D9A441", r: "#C8453B", R: "#C8453B", s: "#EBD3A0", S: "#CDB07A", k: "#4A2F1E", b: "#5577B5", B: "#3D5890", p: "#F2B33D", l: "#D19A5C", D: "#8A5A34" },
    );
