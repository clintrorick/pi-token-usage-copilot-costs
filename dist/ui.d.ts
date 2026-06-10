import type { ExtensionCommandContext } from "@earendil-works/pi-coding-agent";
import type { Theme } from "@earendil-works/pi-coding-agent";
export declare function styleLine(line: string, theme: Theme): string;
export interface TuiComponent {
    render: (width: number) => string[];
    invalidate: () => void;
    handleInput: () => void;
}
export declare function createTuiComponent(report: string, theme: Theme, done: () => void): TuiComponent;
export declare function showTuiOverlay(report: string, ctx: ExtensionCommandContext): Promise<void>;
//# sourceMappingURL=ui.d.ts.map