import { Text, Container } from "@earendil-works/pi-tui";
// ──────────────────────────────────────────────────────────────────────────────
// Line styling for TUI overlay
// ──────────────────────────────────────────────────────────────────────────────
export function styleLine(line, theme) {
    if (line.startsWith("Token Usage Report"))
        return theme.bold(theme.fg("accent", line));
    if (line.startsWith("─"))
        return theme.fg("dim", line);
    if (line.startsWith("TOTAL"))
        return theme.bold(line);
    return line;
}
export function createTuiComponent(report, theme, done) {
    const container = new Container();
    const lines = report.split("\n");
    for (const line of lines) {
        container.addChild(new Text(styleLine(line, theme), 0, 0));
    }
    container.addChild(new Text(theme.fg("dim", "  [press any key to close]"), 0, 0));
    return {
        render: (w) => container.render(w),
        invalidate: () => container.invalidate(),
        handleInput: () => {
            done();
        },
    };
}
export async function showTuiOverlay(report, ctx) {
    await ctx.ui.custom((_tui, theme, _kb, done) => {
        return createTuiComponent(report, theme, done);
    });
}
//# sourceMappingURL=ui.js.map