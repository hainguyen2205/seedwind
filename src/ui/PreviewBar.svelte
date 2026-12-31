<script lang="ts">
    import { seasonAfter } from "../core/environment";
    import type { Game } from "../core/game";
    import type { Gender, OutfitSet, Wind } from "../core/types";
    import { OUTFITS } from "../data/appearance";
    import { SEASON_ORDER, SEASONS } from "../data/seasons";
    import { COMPASS_POINTS, WIND_LEVELS } from "../data/wind";
    import { i18n } from "../i18n/i18n";

    const GENDERS: Gender[] = ["female", "male"];
    const OUTFIT_SETS = Object.keys(OUTFITS) as OutfitSet[];

    let { game }: { game: Game } = $props();

    // The game loop owns the state and Svelte cannot see it change, so the bar keeps its own copy to show.
    const readShown = () => {
        const { gender, outfit } = game.state.player.appearance;
        return { ...game.state.environment, gender, outfit: OUTFIT_SETS.find((set) => OUTFITS[set] === outfit) };
    };
    let shown = $state(readShown());
    const wetWeather = $derived(SEASONS[shown.season].precipitation);

    $effect(() => game.subscribe(() => (shown = readShown())));

    function toggleWeather(): void {
        game.dispatch({ type: "toggleWeather" });
    }

    function changeWind(wind: Partial<Wind>): void {
        game.dispatch({ type: "changeWind", wind });
    }

    function next<T>(options: T[], current: T): T {
        return options[(options.indexOf(current) + 1) % options.length];
    }

    function changeGender(gender: Gender): void {
        game.dispatch({ type: "changeGender", gender });
    }

    function changeOutfit(set: OutfitSet): void {
        game.dispatch({ type: "changeOutfit", outfit: OUTFITS[set] });
    }

    function handleKey(event: KeyboardEvent): void {
        if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.code === "KeyN") game.dispatch({ type: "changeSeason", season: seasonAfter(shown.season) });
        if (event.code === "KeyT") toggleWeather();
        if (event.code === "KeyV") changeWind({ level: next(WIND_LEVELS, shown.wind.level) });
        if (event.code === "KeyH") changeWind({ from: next(COMPASS_POINTS, shown.wind.from) });
        if (event.code === "KeyG") changeGender(shown.gender === "female" ? "male" : "female");
        if (event.code === "KeyO") changeOutfit(shown.outfit === "farm_work" ? "kite_festival" : "farm_work");
    }
</script>

<svelte:window onkeydown={handleKey} />

<div class="bar">
    <div class="group" role="group" aria-label={i18n.text.seasonLabel}>
        {#each SEASON_ORDER as season (season)}
            <button aria-pressed={shown.season === season} onclick={() => game.dispatch({ type: "changeSeason", season })}>
                {i18n.text.seasons[season]}
            </button>
        {/each}
        <kbd>N</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.weatherLabel}>
        {#each ["sunny", wetWeather] as const as weather (weather)}
            <button aria-pressed={shown.weather === weather} onclick={() => shown.weather !== weather && toggleWeather()}>
                {i18n.text.weathers[weather]}
            </button>
        {/each}
        <kbd>T</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.windLabel}>
        <span>{i18n.text.windLabel}</span>
        {#each WIND_LEVELS as level (level)}
            <button aria-pressed={shown.wind.level === level} onclick={() => changeWind({ level })}>
                {i18n.text.windLevels[level]}
            </button>
        {/each}
        <kbd>V</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.windFromLabel}>
        <span>{i18n.text.windFromLabel}</span>
        {#each COMPASS_POINTS as from (from)}
            <button aria-pressed={shown.wind.from === from} onclick={() => changeWind({ from })}>
                {i18n.text.compass[from]}
            </button>
        {/each}
        <kbd>H</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.genderLabel}>
        {#each GENDERS as gender (gender)}
            <button aria-pressed={shown.gender === gender} onclick={() => changeGender(gender)}>
                {i18n.text.genders[gender]}
            </button>
        {/each}
        <kbd>G</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.outfitLabel}>
        {#each OUTFIT_SETS as set (set)}
            <button aria-pressed={shown.outfit === set} onclick={() => changeOutfit(set)}>
                {i18n.text.outfits[set]}
            </button>
        {/each}
        <kbd>O</kbd>
    </div>
</div>

<style>
    .bar {
        position: fixed;
        bottom: 12px;
        left: 12px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        font: 600 14px/1 system-ui, sans-serif;
        user-select: none;
    }

    .group {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 5px;
        background: #f6e9cb;
        border: 2px solid #6b4a30;
        border-radius: 12px;
        box-shadow: 0 3px 10px #1c2a2a55;
    }

    button {
        padding: 7px 10px;
        font: inherit;
        color: #4a2f1e;
        background: transparent;
        border: 0;
        border-radius: 7px;
        cursor: pointer;
    }

    button:hover {
        background: #e8d5b0;
    }

    button:focus-visible {
        outline: 2px solid #356a95;
    }

    button[aria-pressed="true"] {
        color: #fff8e6;
        background: #8a5a34;
    }

    span {
        padding-left: 7px;
        color: #8a6a4c;
    }

    kbd {
        padding: 4px 7px;
        font: inherit;
        font-size: 12px;
        color: #6b4f3a;
        border: 1px solid #cdb48a;
        border-radius: 5px;
    }
</style>
