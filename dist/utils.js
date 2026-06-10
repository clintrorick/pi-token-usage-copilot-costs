import { homedir } from "node:os";
import { resolve } from "node:path";
// ──────────────────────────────────────────────────────────────────────────────
// Number formatting
// ──────────────────────────────────────────────────────────────────────────────
export function fmt(n, decimals = 0) {
    return n.toLocaleString(undefined, { maximumFractionDigits: decimals });
}
export function fmtUsd(n) {
    if (n === 0)
        return "$0.00";
    if (n < 0.001)
        return `$${n.toFixed(6)}`;
    return `$${n.toFixed(4)}`;
}
// ──────────────────────────────────────────────────────────────────────────────
// CSV quoting
// ──────────────────────────────────────────────────────────────────────────────
export function csvQuote(value) {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}
export function fmtDaysSuffix(daysArg) {
    return daysArg !== null ? ` (last ${daysArg} day${daysArg === 1 ? "" : "s"})` : "";
}
export function fmtDaysLabel(daysArg) {
    return daysArg !== null ? `last ${daysArg} day${daysArg === 1 ? "" : "s"}` : null;
}
// ──────────────────────────────────────────────────────────────────────────────
// Argument parsing
// ──────────────────────────────────────────────────────────────────────────────
export const DEFAULT_PI_CODING_AGENT_DIR = () => {
    const configuredDir = process.env.PI_CODING_AGENT_DIR?.trim();
    return configuredDir ? resolve(configuredDir) : resolve(homedir(), ".pi", "agent");
};
export const DEFAULT_SESSIONS_DIR = () => resolve(DEFAULT_PI_CODING_AGENT_DIR(), "sessions");
export const DEFAULT_SESSIONS_DESC = () => process.env.PI_CODING_AGENT_DIR?.trim() ? DEFAULT_SESSIONS_DIR() : "~/.pi/agent/sessions";
const VALID_FORMATS = ["table", "csv", "json", "markdown"];
function normalizeFormat(raw) {
    const lower = raw.toLowerCase();
    if (VALID_FORMATS.includes(lower))
        return lower;
    if (lower === "md")
        return "markdown";
    return null;
}
export function parseArgs(rawArgs, cwd) {
    const tokens = rawArgs.trim().split(/\s+/).filter(Boolean);
    let daysArg = null;
    let targetPath = null;
    let targetDesc = null;
    let format = "table";
    let savePath = null;
    let i = 0;
    while (i < tokens.length) {
        const tok = tokens[i];
        if (tok === "--format" || tok === "-f") {
            const next = tokens[++i];
            if (!next)
                throw new Error("--format requires a value (table|csv|json|markdown)");
            const f = normalizeFormat(next);
            if (!f)
                throw new Error(`Invalid format: "${next}". Use table, csv, json, or markdown.`);
            format = f;
        }
        else if (tok === "--save" || tok === "-s") {
            const next = tokens[++i];
            if (!next)
                throw new Error("--save requires a file path");
            savePath = resolve(cwd, next);
        }
        else if (tok.startsWith("--format=")) {
            const val = tok.slice("--format=".length);
            const f = normalizeFormat(val);
            if (!f)
                throw new Error(`Invalid format: "${val}". Use table, csv, json, or markdown.`);
            format = f;
        }
        else if (/^\d+$/.test(tok)) {
            daysArg = parseInt(tok, 10);
        }
        else {
            // Positional: treat as path
            if (targetPath !== null) {
                throw new Error(`Unexpected argument: "${tok}". Only one path argument is allowed.`);
            }
            targetPath = resolve(cwd, tok);
            targetDesc = tok;
        }
        i++;
    }
    if (!targetPath) {
        targetPath = DEFAULT_SESSIONS_DIR();
        targetDesc = DEFAULT_SESSIONS_DESC();
    }
    if (!targetDesc)
        targetDesc = targetPath;
    return { daysArg, targetPath, targetDesc, format, savePath };
}
//# sourceMappingURL=utils.js.map