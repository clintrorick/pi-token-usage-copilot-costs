import type { ModelStats, Totals, UsageInfo } from "./types.js";
export declare class StatsAccumulator {
    private stats;
    sessions: number;
    errors: number;
    addSession(): void;
    addError(count?: number): void;
    addAssistantMessage(model: string, provider: string, usage: UsageInfo): void;
    getRows(): ModelStats[];
    getTotals(): Totals;
}
//# sourceMappingURL=aggregators.d.ts.map