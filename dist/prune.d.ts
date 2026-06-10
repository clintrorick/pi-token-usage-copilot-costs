/**
 * Token Prune Command
 *
 * /token-prune <days> [--dry-run] [--force] [--path <dir>]
 *
 * Deletes .jsonl session files older than <days> days (based on modification time).
 * Also removes empty .jsonl files (0 bytes) regardless of age.
 *
 * Examples:
 *   /token-prune 30              — delete sessions older than 30 days
 *   /token-prune 30 --dry-run    — preview what would be deleted
 *   /token-prune 60 --force      — skip confirmation prompt
 *   /token-prune 60 --path /custom/dir — prune a specific directory
 */
import type { ExtensionCommandContext } from "@earendil-works/pi-coding-agent";
export interface PruneOptions {
    days: number;
    targetPath: string;
    dryRun: boolean;
    force: boolean;
}
export interface PruneResult {
    deletedFiles: string[];
    deletedEmptyFiles: string[];
    errors: string[];
    scannedFiles: number;
    bytesFreed: number;
}
/**
 * Parse prune arguments
 */
export declare function parsePruneArgs(rawArgs: string, cwd: string): PruneOptions;
/**
 * Execute the prune operation
 */
export declare function pruneSessions(options: PruneOptions): Promise<PruneResult>;
/**
 * Generate a human-readable report of the prune operation
 */
export declare function formatPruneReport(result: PruneResult, options: PruneOptions): string;
export declare function handlePrune(args: string, ctx: ExtensionCommandContext): Promise<void>;
//# sourceMappingURL=prune.d.ts.map