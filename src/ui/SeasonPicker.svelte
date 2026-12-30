<script lang="ts">
    import { changeSeason, seasonAfter, toggleWeather } from "../core/season";
    import type { GameState, Season } from "../core/types";
    import { SEASON_ORDER, SEASONS } from "../data/seasons";

    let { game }: { game: GameState } = $props();

    const WEATHER_NAMES = { sunny: "Nắng", rain: "Mưa", snow: "Tuyết" };

    // The game loop owns the state and Svelte cannot see it change, so the picker keeps its own copy to show.
    const readShown = () => ({ season: game.season, weather: game.weather });
    let shown = $state(readShown());
    const wetWeather = $derived(SEASONS[shown.season].precipitation);

    function pickSeason(season: Season): void {
        changeSeason(game, season);
        shown = readShown();
    }

    function switchWeather(): void {
        toggleWeather(game);
        shown = readShown();
    }

    function handleKey(event: KeyboardEvent): void {
        if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.code === "KeyM") pickSeason(seasonAfter(game.season));
        if (event.code === "KeyT") switchWeather();
    }
</script>

<svelte:window onkeydown={handleKey} />

<div class="picker">
    <div class="group" role="group" aria-label="Mùa">
        {#each SEASON_ORDER as season (season)}
            <button aria-pressed={shown.season === season} onclick={() => pickSeason(season)}>
                {SEASONS[season].name}
            </button>
        {/each}
        <kbd>M</kbd>
    </div>
    <div class="group" role="group" aria-label="Thời tiết">
        {#each ["sunny", wetWeather] as const as weather (weather)}
            <button aria-pressed={shown.weather === weather} onclick={() => shown.weather !== weather && switchWeather()}>
                {WEATHER_NAMES[weather]}
            </button>
        {/each}
        <kbd>T</kbd>
    </div>
</div>

<style>
    .picker {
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
        border: 3px solid #4a2f1e;
        box-shadow: inset 0 -3px 0 #d9bf90;
    }

    button {
        padding: 7px 10px;
        font: inherit;
        color: #4a2f1e;
        background: transparent;
        border: 0;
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

    kbd {
        padding: 4px 7px;
        font: inherit;
        font-size: 12px;
        color: #6b4f3a;
        border: 2px solid #cdb48a;
    }
</style>
