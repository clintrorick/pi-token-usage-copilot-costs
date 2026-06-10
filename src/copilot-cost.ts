import type { UsageCost, UsageInfo } from "./types.js";

// ──────────────────────────────────────────────────────────────────────────────
// GitHub Copilot usage-based billing cost fallback
// ──────────────────────────────────────────────────────────────────────────────
// Pi currently ships GitHub Copilot model definitions with zero token costs, so
// Copilot sessions can persist usage.cost = 0 even when token counts are present.
// These rates come from GitHub's published "Models and pricing for GitHub
// Copilot" table. Values are USD per 1M tokens.
// Docs: https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing

type CopilotRate = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
};

type TieredCopilotRate = {
  thresholdInputTokens: number;
  defaultRate: CopilotRate;
  longContextRate: CopilotRate;
};

const TOKENS_PER_MILLION = 1_000_000;

const COPILOT_FIXED_RATES = new Map<string, CopilotRate>([
  // Anthropic — includes cache write pricing.
  ["claude-haiku-4.5", { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 }],
  ["claude-sonnet-4", { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 }],
  ["claude-sonnet-4.5", { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 }],
  ["claude-sonnet-4.6", { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 }],
  ["claude-opus-4.5", { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 }],
  ["claude-opus-4.6", { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 }],
  ["claude-opus-4.7", { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 }],
  ["claude-opus-4.8", { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 }],
  ["claude-fable-5", { input: 10, output: 50, cacheRead: 1, cacheWrite: 12.5 }],

  // OpenAI — no separate cache write price in GitHub's Copilot table.
  ["gpt-5-mini", { input: 0.25, output: 2, cacheRead: 0.025, cacheWrite: 0 }],
  ["gpt-5.3-codex", { input: 1.75, output: 14, cacheRead: 0.175, cacheWrite: 0 }],
  ["gpt-5.4-mini", { input: 0.75, output: 4.5, cacheRead: 0.075, cacheWrite: 0 }],
  ["gpt-5.4-nano", { input: 0.2, output: 1.25, cacheRead: 0.02, cacheWrite: 0 }],

  // Google — no separate cache write price in GitHub's Copilot table.
  ["gemini-2.5-pro", { input: 1.25, output: 10, cacheRead: 0.125, cacheWrite: 0 }],
  ["gemini-3-flash-preview", { input: 0.5, output: 3, cacheRead: 0.05, cacheWrite: 0 }],
  ["gemini-3-flash", { input: 0.5, output: 3, cacheRead: 0.05, cacheWrite: 0 }],
  ["gemini-3.5-flash", { input: 1.5, output: 9, cacheRead: 0.15, cacheWrite: 0 }],

  // Published under Microsoft/Fine-tuned GitHub tables. Included for future
  // session compatibility even if the current pi build doesn't expose them.
  ["raptor-mini", { input: 0.25, output: 2, cacheRead: 0.025, cacheWrite: 0 }],
  ["mai-code-1-flash", { input: 0.75, output: 4.5, cacheRead: 0.075, cacheWrite: 0 }],
]);

const COPILOT_TIERED_RATES = new Map<string, TieredCopilotRate>([
  [
    "gpt-5.4",
    {
      thresholdInputTokens: 272_000,
      defaultRate: { input: 2.5, output: 15, cacheRead: 0.25, cacheWrite: 0 },
      longContextRate: { input: 5, output: 22.5, cacheRead: 0.5, cacheWrite: 0 },
    },
  ],
  [
    "gpt-5.5",
    {
      thresholdInputTokens: 272_000,
      defaultRate: { input: 5, output: 30, cacheRead: 0.5, cacheWrite: 0 },
      longContextRate: { input: 10, output: 45, cacheRead: 1, cacheWrite: 0 },
    },
  ],
  [
    "gemini-3.1-pro-preview",
    {
      thresholdInputTokens: 200_000,
      defaultRate: { input: 2, output: 12, cacheRead: 0.2, cacheWrite: 0 },
      longContextRate: { input: 4, output: 18, cacheRead: 0.4, cacheWrite: 0 },
    },
  ],
  [
    "gemini-3.1-pro",
    {
      thresholdInputTokens: 200_000,
      defaultRate: { input: 2, output: 12, cacheRead: 0.2, cacheWrite: 0 },
      longContextRate: { input: 4, output: 18, cacheRead: 0.4, cacheWrite: 0 },
    },
  ],
]);

const MODEL_ALIASES = new Map<string, string>([
  // Be forgiving of date/dash variants that appear in older provider IDs.
  ["claude-haiku-4-5", "claude-haiku-4.5"],
  ["claude-sonnet-4-5", "claude-sonnet-4.5"],
  ["claude-sonnet-4-6", "claude-sonnet-4.6"],
  ["claude-opus-4-5", "claude-opus-4.5"],
  ["claude-opus-4-6", "claude-opus-4.6"],
  ["claude-opus-4-7", "claude-opus-4.7"],
  ["claude-opus-4-8", "claude-opus-4.8"],
  ["gpt-5-4", "gpt-5.4"],
  ["gpt-5-4-mini", "gpt-5.4-mini"],
  ["gpt-5-4-nano", "gpt-5.4-nano"],
  ["gpt-5-5", "gpt-5.5"],
  ["gpt-5-3-codex", "gpt-5.3-codex"],
  ["gemini-3-1-pro-preview", "gemini-3.1-pro-preview"],
  ["gemini-3-5-flash", "gemini-3.5-flash"],
]);

function normalizeModelId(model: string): string {
  const raw = String(model ?? "")
    .trim()
    .toLowerCase();
  const withoutProvider = raw.replace(/^github-copilot[/:]/, "");
  return MODEL_ALIASES.get(withoutProvider) ?? withoutProvider;
}

function inputLikeTokens(usage: UsageInfo): number {
  return (usage.input ?? 0) + (usage.cacheRead ?? 0) + (usage.cacheWrite ?? 0);
}

function roundUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000_000_000) / 1_000_000_000_000;
}

function computeCostFromRate(usage: UsageInfo, rate: CopilotRate): Required<UsageCost> {
  const input = roundUsd(((usage.input ?? 0) * rate.input) / TOKENS_PER_MILLION);
  const output = roundUsd(((usage.output ?? 0) * rate.output) / TOKENS_PER_MILLION);
  const cacheRead = roundUsd(((usage.cacheRead ?? 0) * rate.cacheRead) / TOKENS_PER_MILLION);
  const cacheWrite = roundUsd(((usage.cacheWrite ?? 0) * rate.cacheWrite) / TOKENS_PER_MILLION);

  return {
    input,
    output,
    cacheRead,
    cacheWrite,
    total: roundUsd(input + output + cacheRead + cacheWrite),
  };
}

function normalizeStoredCost(cost: UsageCost | undefined): Required<UsageCost> {
  const input = cost?.input ?? 0;
  const output = cost?.output ?? 0;
  const cacheRead = cost?.cacheRead ?? 0;
  const cacheWrite = cost?.cacheWrite ?? 0;
  const componentTotal = input + output + cacheRead + cacheWrite;
  const total = cost?.total && cost.total > 0 ? cost.total : componentTotal;

  return {
    input: roundUsd(input),
    output: roundUsd(output),
    cacheRead: roundUsd(cacheRead),
    cacheWrite: roundUsd(cacheWrite),
    total: roundUsd(total),
  };
}

export function resolveUsageCost(model: string, provider: string, usage: UsageInfo): Required<UsageCost> {
  if (String(provider ?? "").toLowerCase() !== "github-copilot") {
    return normalizeStoredCost(usage.cost);
  }

  const modelId = normalizeModelId(model);
  const tiered = COPILOT_TIERED_RATES.get(modelId);
  if (tiered) {
    const rate = inputLikeTokens(usage) > tiered.thresholdInputTokens ? tiered.longContextRate : tiered.defaultRate;
    return computeCostFromRate(usage, rate);
  }

  const fixed = COPILOT_FIXED_RATES.get(modelId);
  if (fixed) {
    return computeCostFromRate(usage, fixed);
  }

  // Unknown Copilot model: preserve any cost pi may have recorded rather than
  // guessing. Current pi versions record zero because model costs are zero.
  return normalizeStoredCost(usage.cost);
}
