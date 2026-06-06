# react-doctor-vitest-repro

Public minimal reproduction for [millionco/react-doctor#699](https://github.com/millionco/react-doctor/issues/699).

Installing `react-doctor` as a **root workspace devDependency** in a pnpm + **Vite+** monorepo splits `@voidzero-dev/vite-plus-test` into two physical instances. Tests that import hooks from `vite-plus/test` then fail at collection when run via the workspace task runner:

```
Error: Vitest failed to find the current suite.
❯ afterEach packages/app/src/repro.test.ts:5
```

## Requirements

- Node.js `^20.19.0 || >=22.12.0`
- pnpm `11.2.2`

## Reproduce (broken)

```bash
pnpm install
pnpm exec vp run app#test
```

Expected: **1 failed suite, 0 tests run** — collection dies on top-level `afterEach`.

Confirm duplicate Vitest installs:

```bash
pnpm why @voidzero-dev/vite-plus-test
# → Found 1 version, 2 instances of @voidzero-dev/vite-plus-test
```

## Control (passing)

**Option A — remove react-doctor**

```bash
# Delete "react-doctor" from root package.json devDependencies
pnpm install
pnpm exec vp run app#test   # passes
```

**Option B — run from package directory** (may pass even with react-doctor installed; shows runner vs import path split)

```bash
cd packages/app
pnpm exec vp test
```

## What this models

| Piece                     | Role                                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Root `react-doctor@0.3.0` | Pulls `oxlint@1.68` (optional `vite-plus` peer)                                                     |
| `packages/tooling`        | Extra workspace package on the react-doctor `vite-plus` subgraph (like shared `packages/*` tooling) |
| `packages/app`            | Vite+ consumer: `vitest`, `@vitest/coverage-istanbul`, `@cloudflare/vitest-pool-workers`            |
| `src/repro.test.ts`       | Top-level `afterEach` + `vite-plus/test` imports (common in Vite+ apps)                             |

No consumer-side mitigations (`allowedVersions` npm alias, etc.) — raw dependency graph only.

## Related

- Upstream issue: https://github.com/millionco/react-doctor/issues/699
