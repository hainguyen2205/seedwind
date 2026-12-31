import { spriteTexture } from "../../art/pixels";
import { simpleProp } from "../shared/prop";

export const scarecrow = simpleProp(1, () =>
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
        { o: "#6B4434", y: "#F2CF6B", Y: "#D9A441", r: "#C8453B", R: "#C8453B", s: "#EBD3A0", S: "#CDB07A", k: "#4A2F1E", b: "#5577B5", B: "#3D5890", p: "#F2B33D", l: "#D19A5C", D: "#8A5A34" },
    ),
);
