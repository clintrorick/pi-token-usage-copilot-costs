import { createReadStream, statSync } from "node:fs";
import { stat, readdir } from "node:fs/promises";
import { join, extname } from "node:path";
import readline from "node:readline";
import { StatsAccumulator } from "./aggregators.js";
// ──────────────────────────────────────────────────────────────────────────────
// Type guards
// ──────────────────────────────────────────────────────────────────────────────
function isSessionEntry(entry) {
    return entry.type === "session";
}
function isMessageEntry(entry) {
    return entry.type === "message";
}
function isAssistantMessage(msg) {
    return msg.role === "assistant";
}
// ──────────────────────────────────────────────────────────────────────────────
// JSONL parsing
// ──────────────────────────────────────────────────────────────────────────────
export async function parseJsonlFile(filePath, acc, sinceMs) {
    // Filter by mtime if a time window was requested
    if (sinceMs !== null) {
        try {
            const s = statSync(filePath);
            if (s.mtimeMs < sinceMs)
                return;
        }
        catch {
            return;
        }
    }
    let rl;
    try {
        rl = readline.createInterface({
            input: createReadStream(filePath),
            crlfDelay: Infinity,
        });
    }
    catch {
        acc.addError();
        return;
    }
    let sessionProvider = "unknown";
    let counted = false;
    try {
        for await (const line of rl) {
            if (!line.trim())
                continue;
            let entry;
            try {
                entry = JSON.parse(line);
            }
            catch {
                acc.addError();
                continue;
            }
            if (isSessionEntry(entry)) {
                if (!counted) {
                    acc.addSession();
                    counted = true;
                }
                if (entry.provider)
                    sessionProvider = entry.provider;
                continue;
            }
            if (!isMessageEntry(entry))
                continue;
            if (!isAssistantMessage(entry.message))
                continue;
            const msg = entry.message;
            if (!msg.usage)
                continue;
            const model = msg.model ?? "unknown";
            const provider = msg.provider ?? sessionProvider;
            acc.addAssistantMessage(model, provider, msg.usage);
        }
    }
    catch {
        acc.addError();
    }
    finally {
        rl.close();
    }
}
// ──────────────────────────────────────────────────────────────────────────────
// Directory walking
// ──────────────────────────────────────────────────────────────────────────────
export async function collectJsonlFiles(dirPath) {
    const files = [];
    let entries;
    try {
        entries = await readdir(dirPath, { withFileTypes: true });
    }
    catch {
        return files;
    }
    for (const e of entries) {
        const full = join(dirPath, e.name);
        if (e.isDirectory()) {
            const sub = await collectJsonlFiles(full);
            files.push(...sub);
        }
        else if (e.isFile() && extname(e.name) === ".jsonl") {
            files.push(full);
        }
    }
    return files;
}
// ──────────────────────────────────────────────────────────────────────────────
// High-level: collect & parse all files for a given target
// ──────────────────────────────────────────────────────────────────────────────
export async function scanAndAggregate(targetPath, sinceMs) {
    const pathStat = await stat(targetPath);
    let files;
    if (pathStat.isFile()) {
        files = extname(targetPath) === ".jsonl" ? [targetPath] : [];
    }
    else {
        files = await collectJsonlFiles(targetPath);
    }
    const acc = new StatsAccumulator();
    for (const f of files) {
        await parseJsonlFile(f, acc, sinceMs);
    }
    return { acc, fileCount: files.length };
}
//# sourceMappingURL=parser.js.map