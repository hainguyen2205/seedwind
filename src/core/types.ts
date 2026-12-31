export type Direction = "up" | "down" | "left" | "right";
export type AreaId = "farm" | "village" | "beach";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Weather = "sunny" | "rain" | "snow";

export interface TilePoint {
    column: number;
    row: number;
}

export interface PixelPoint {
    x: number;
    y: number;
}

export type Gender = "female" | "male";
export type HairStyle = "braids" | "short";

export interface Outfit {
    hat: "straw_hat" | "feather_cap" | null;
    neckwear: "red_scarf" | "gold_scarf" | null;
    top: "cream_shirt" | "kite_tunic";
    bottom: "denim_dungarees" | "linen_trousers";
    shoes: "leather_boots" | "rope_sandals";
}

export type OutfitSet = "farm_work" | "kite_festival";

export interface Appearance {
    readonly gender: Gender;
    readonly hair: HairStyle;
    readonly outfit: Readonly<Outfit>;
}

export interface PlayerState extends PixelPoint {
    area: AreaId;
    facing: Direction;
    appearance: Appearance;
}

export type WindLevel = "calm" | "gentle" | "moderate" | "strong";
export type Compass = "north" | "east" | "south" | "west";

export interface Wind {
    readonly level: WindLevel;
    readonly from: Compass;
}

export interface Environment {
    season: Season;
    weather: Weather;
    wind: Wind;
}

export interface GameState {
    environment: Environment;
    player: PlayerState;
}

export type Action =
    | { type: "changeSeason"; season: Season }
    | { type: "toggleWeather" }
    | { type: "changeWind"; wind: Partial<Wind> }
    | { type: "changeGender"; gender: Gender }
    | { type: "changeOutfit"; outfit: Readonly<Outfit> };

export type GameEvent =
    | { type: "seasonChanged"; season: Season }
    | { type: "weatherChanged"; weather: Weather }
    | { type: "windChanged"; wind: Wind }
    | { type: "appearanceChanged"; appearance: Appearance };

export type DeepReadonly<T> = { readonly [Key in keyof T]: DeepReadonly<T[Key]> };

export interface SeasonDef {
    precipitation: Exclude<Weather, "sunny">;
    isSnowy: boolean;
    windFrom: Compass;
}

export type ZoneGround = "soil" | "stone" | "plaza" | "yard" | "pasture" | "sand" | "old_paving";
export type TileKind = "grass" | "path" | "water" | "bridge" | "deck" | "cliff" | "stairs" | ZoneGround;
export type CropKind =
    | "sprout"
    | "mustard_greens"
    | "strawberry"
    | "water_spinach"
    | "watermelon"
    | "sweet_potato"
    | "pumpkin"
    | "daikon"
    | "cabbage";
export type CropPlot = "quick" | "slow" | "sprout" | "wheat";

export interface TileRect extends TilePoint {
    columns: number;
    rows: number;
}

export interface ZoneDef extends TileRect {
    ground: ZoneGround;
}

export type BuildingKind =
    | "farmhouse"
    | "coop"
    | "barn"
    | "windmill"
    | "great_windmill"
    | "shop"
    | "carpenter_house"
    | "storyteller_house"
    | "beekeeper_house"
    | "fisher_house";

export interface BuildingDef extends TileRect {
    kind: BuildingKind;
}

export interface PondDef extends TileRect {
    hasDuck?: boolean;
    lilyPads: PixelPoint[];
    reeds: PixelPoint[];
}

export interface CropRow extends TileRect {
    plot: CropPlot;
}

export type PropKind =
    | "cherry_tree"
    | "oak_tree"
    | "pine_tree"
    | "maple_tree"
    | "bush"
    | "rock"
    | "stump"
    | "mailbox"
    | "barrel"
    | "cart"
    | "crates"
    | "sign"
    | "scarecrow"
    | "hay"
    | "cow"
    | "chicken"
    | "pinwheel"
    | "lamp_post"
    | "flower_bed"
    | "well"
    | "notice_board"
    | "fox_pillar"
    | "fish_pillar"
    | "deer_pillar"
    | "owl_pillar"
    | "strange_seed"
    | "ruin_wall"
    | "ruin_stub"
    | "ruin_side"
    | "broken_pillar"
    | "fallen_pillar"
    | "wind_harp"
    | "stuck_kite"
    | "mooring_post"
    | "fish_rack"
    | "windsock"
    | "sea_rock"
    | "sea_stack"
    | "boulder"
    | "driftwood"
    | "dune_grass"
    | "tide_pools"
    | "shell_chimes"
    | "giant_conch"
    | "stone_wings"
    | "flying_fish"
    | "sea_turtle"
    | "gull"
    | "mine_entrance"
    | "mine_cart"
    | "mine_lamp"
    | "salt_crystals";

export interface PropDef extends TilePoint {
    kind: PropKind;
}

export interface CurveDef {
    width: number;
    points: [column: number, row: number][];
}

export interface StreamDef extends CurveDef {
    carriesLeaves: boolean;
}

export type RiseKind = "cliff" | "terrace" | "ledge";

export interface UplandDef extends TileRect {
    rise: RiseKind;
    level: number;
}

export type StairsLook = "slope" | "log_steps" | "old_stone" | "cut_stone";

export interface StairsDef extends TileRect {
    rise: RiseKind;
    look: StairsLook;
}

export interface WaterfallDef extends TilePoint {
    rise: RiseKind;
    columns: number;
}

export interface BuntingDef {
    from: TilePoint;
    to: TilePoint;
}

export interface FenceDef extends TileRect {
    gates: TilePoint[];
}

export interface WoodsDef extends TileRect {
    trees: PropKind[];
}

export type BridgeLook = "planks" | "stepping_stones";

export interface BridgeDef extends TileRect {
    look: BridgeLook;
}

export type DeckLook = "pier" | "causeway" | "round_quay";

export interface DeckDef extends TileRect {
    look: DeckLook;
}

export interface MooredBoatDef extends TilePoint {
    posts: TilePoint[];
}

export interface SeaDef {
    shore: [column: number, row: number][];
    lagoon: TileRect;
    shoal: TileRect;
    decks: DeckDef[];
    boats: MooredBoatDef[];
}

export type Destination = AreaId | "sea_mine" | "red_forest" | "wind_hill" | "flower_valley";

export interface ExitDef extends TilePoint {
    leadsTo: Destination;
}

export interface AreaDef {
    id: AreaId;
    columns: number;
    rows: number;
    start: TilePoint;
    exits: ExitDef[];
    paths: CurveDef[];
    streams: StreamDef[];
    waterfalls: WaterfallDef[];
    bridges: BridgeDef[];
    uplands: UplandDef[];
    stairs: StairsDef[];
    zones: ZoneDef[];
    fences: FenceDef[];
    ponds: PondDef[];
    woods: WoodsDef[];
    buildings: BuildingDef[];
    props: PropDef[];
    crops: CropRow[];
    buntings: BuntingDef[];
    tallGrass: TileRect[];
    flowerFields: TileRect[];
    butterflies: TilePoint[];
    sea?: SeaDef;
    rails?: CurveDef[];
}
