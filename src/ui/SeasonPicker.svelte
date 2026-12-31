<script lang="ts">
    import { seasonAfter } from "../core/environment";
    import type { Game } from "../core/game";
    import { SEASON_ORDER, SEASONS } from "../data/seasons";
    import { i18n } from "../i18n/i18n";

    let { game }: { game: Game } = $props();

    // The game loop owns the state and Svelte cannot see it change, so the picker keeps its own copy to show.
    const readShown = () => ({ ...game.state.environment });
    let shown = $state(readShown());
    const wetWeather = $derived(SEASONS[shown.season].precipitation);

    $effect(() => game.subscribe(() => (shown = readShown())));

    function toggleWeather(): void {
        game.dispatch({ type: "toggleWeather" });
    }

    function handleKey(event: KeyboardEvent): void {
        if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.code === "KeyM") game.dispatch({ type: "changeSeason", season: seasonAfter(shown.season) });
        if (event.code === "KeyT") toggleWeather();
    }
</script>

<svelte:window onkeydown={handleKey} />

<div class="picker">
    <div class="group" role="group" aria-label={i18n.text.seasonLabel}>
        {#each SEASON_ORDER as season (season)}
            <button aria-pressed={shown.season === season} onclick={() => game.dispatch({ type: "changeSeason", season })}>
                {i18n.text.seasons[season]}
            </button>
        {/each}
        <kbd>M</kbd>
    </div>
    <div class="group" role="group" aria-label={i18n.text.weatherLabel}>
        {#each ["sunny", wetWeather] as const as weather (weather)}
            <button aria-pressed={shown.weather === weather} onclick={() => shown.weather !== weather && toggleWeather()}>
                {i18n.text.weathers[weather]}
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
