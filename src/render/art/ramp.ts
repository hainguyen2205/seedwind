export type Ramp = (level: number) => string;

export function createRamp(stops: string[], steps: number): Ramp {
    const channels = stops.map((stop) => [1, 3, 5].map((start) => Number.parseInt(stop.slice(start, start + 2), 16)));
    const colors = Array.from({ length: steps }, (_, step) => {
        const position = (step / (steps - 1)) * (stops.length - 1);
        const from = Math.min(stops.length - 2, Math.floor(position));
        const mixed = channels[from].map((low, index) => {
            const value = Math.round(low + (channels[from + 1][index] - low) * (position - from));
            return value.toString(16).padStart(2, "0");
        });
        return `#${mixed.join("")}`;
    });
    return (level) => colors[Math.min(steps - 1, Math.max(0, Math.floor(level * steps)))];
}
