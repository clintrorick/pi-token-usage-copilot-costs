import { StatsAccumulator } from "./aggregators.js";
export declare function parseJsonlFile(filePath: string, acc: StatsAccumulator, sinceMs: number | null): Promise<void>;
export declare function collectJsonlFiles(dirPath: string): Promise<string[]>;
export declare function scanAndAggregate(targetPath: string, sinceMs: number | null): Promise<{
    acc: StatsAccumulator;
    fileCount: number;
}>;
//# sourceMappingURL=parser.d.ts.map