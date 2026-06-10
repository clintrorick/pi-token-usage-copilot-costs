import { fmtDaysLabel } from "../utils.js";
export function renderJson(rows, totals, meta) {
    const report = {
        meta: {
            target: meta.targetDesc,
            window: fmtDaysLabel(meta.daysArg),
            sessionCount: meta.sessionCount,
            fileCount: meta.fileCount,
            errorCount: meta.errorCount,
        },
        models: rows,
        totals,
    };
    return JSON.stringify(report, null, 2);
}
//# sourceMappingURL=json.js.map