# Copilot Costs Patch

This vendored package is based on `@alexanderfortin/pi-token-usage` and keeps the same pi commands:

- `/token-report`
- `/token-prune`

## Why this exists

Pi currently records GitHub Copilot model costs as zero because its built-in `github-copilot` model definitions have zero token pricing. That makes `/token-report` underreport usage for sessions using models such as `github-copilot/claude-opus-4.8`.

This package recalculates GitHub Copilot costs from recorded token counts at report time, so it fixes both old and new session files whose `usage.cost` values are zero.

## Pricing source

Rates are from GitHub's published **Models and pricing for GitHub Copilot** table:

https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing

Values are USD per 1M tokens. GitHub AI Credits are USD-based (`1 AI Credit = $0.01 USD`).

## Verified example

For `github-copilot/claude-opus-4.8`:

| Type | Tokens | Rate | Cost |
|---|---:|---:|---:|
| Input | 390 | $5.00 / 1M | $0.00195 |
| Output | 127,102 | $25.00 / 1M | $3.17755 |
| Cache read | 7,180,332 | $0.50 / 1M | $3.590166 |
| Cache write | 554,312 | $6.25 / 1M | $3.46445 |
| Total | 7,862,136 | — | $10.234116 |

That equals `1023.4116` GitHub AI Credits.

## Install locally

Remove the upstream npm package first to avoid duplicate slash commands:

```bash
pi remove npm:@alexanderfortin/pi-token-usage
pi install /Users/clintr/code/personal/pi-token-usage-copilot-costs
```

Reload the current pi TUI:

```text
/reload
```

## Install from git on another machine

After pushing this repo and tagging a release:

```bash
pi install git:github.com/clintrorick/pi-token-usage-copilot-costs@v0.3.0-copilot.1
```

For a work/org repo, use the explicit org/repo and pin a tag or commit:

```bash
pi install git:github.com/<org>/pi-token-usage-copilot-costs@v0.3.0-copilot.1
```

## Maintenance checklist

When GitHub changes pricing:

1. Update `src/copilot-cost.ts`.
2. Update this file's verified example if needed.
3. Run:

   ```bash
   bun run validate
   bun test
   bun run build
   ```

4. Commit and tag a new version.
