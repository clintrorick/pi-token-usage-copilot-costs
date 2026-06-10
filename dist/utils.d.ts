import type { ParsedArgs } from "./types.js";
export declare function fmt(n: number, decimals?: number): string;
export declare function fmtUsd(n: number): string;
export declare function csvQuote(value: string): string;
export declare function fmtDaysSuffix(daysArg: number | null): string;
export declare function fmtDaysLabel(daysArg: number | null): string | null;
export declare const DEFAULT_PI_CODING_AGENT_DIR: () => string;
export declare const DEFAULT_SESSIONS_DIR: () => string;
export declare const DEFAULT_SESSIONS_DESC: () => string;
export declare function parseArgs(rawArgs: string, cwd: string): ParsedArgs;
//# sourceMappingURL=utils.d.ts.map