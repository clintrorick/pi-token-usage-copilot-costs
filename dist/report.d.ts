import type { ParsedArgs, ReportMeta } from "./types.js";
import type { ExtensionCommandContext } from "@earendil-works/pi-coding-agent";
/**
 * Convert a "last N days" argument into an epoch-millisecond cutoff,
 * or `null` when no time filter is requested.
 */
export declare function computeSinceMs(daysArg: number | null): number | null;
export interface ReportData {
    report: string;
    meta: ReportMeta;
}
/**
 * Build the standard `ReportMeta` from a scan result plus the original
 * parsed arguments.
 */
export declare function buildReportMeta(acc: {
    sessions: number;
    errors: number;
}, fileCount: number, parsed: ParsedArgs): ReportMeta;
export declare class NoFilesError extends Error {
    constructor();
}
export declare class PathNotFoundError extends Error {
    constructor(path: string);
}
/**
 * End-to-end pipeline: validate args → scan files → aggregate → render.
 *
 * Throws `PathNotFoundError` / `NoFilesError` for the two expected
 * user-facing error states so callers can decide how to present them.
 */
export declare function generateReport(parsed: ParsedArgs): Promise<ReportData>;
export declare function handleReport(args: string, ctx: ExtensionCommandContext): Promise<void>;
//# sourceMappingURL=report.d.ts.map