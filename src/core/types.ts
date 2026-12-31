export type Direction = "up" | "down" | "left" | "right";
export type AreaId = "farm" | "village";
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

export interface PlayerState extends PixelPoint {
    area: AreaId;
    facing: Direction;
}

export interface Environment {
    season: Season;
    weather: Weather;
}

export interface GameState {
    environment: Environment;
    player: PlayerState;
}

export type Action = { type: "changeSeason"; season: Season } | { type: "toggleWeather" };

export type GameEvent = { type: "seasonChanged"; season: Season } | { type: "weatherChanged"; weather: Weather };

export type DeepReadonly<T> = { readonly [Key in keyof T]: DeepReadonly<T[Key]> };

export interface SeasonDef {
    precipitation: Exclude<Weather, "sunny">;
    isSnowy: boolean;
}

export type ZoneGround = "soil" | "stone" | "plaza" | "yard" | "pasture" | "sand" | "old_paving";
export type TileKind = "grass" | "path" | "water" | "bridge" | "cliff" | "stairs" | ZoneGround;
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
    | "stuck_kite";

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

export type Destination = AreaId | "red_forest" | "beach" | "wind_hill" | "flower_valley";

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
    bridges: TileRect[];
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
}
