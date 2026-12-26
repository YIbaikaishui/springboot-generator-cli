# Team Auth Core Preset Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** add a narrow `team-auth-core` preset to `sg new` and reposition the repo around team-ready Spring Boot service bootstrap.

**Architecture:** keep `src/commands/new.ts` as the orchestration layer, introduce preset-aware generation boundaries, and emit a compile-safe governance plus auth baseline for new services. Preserve `sg g module` and `layered` compatibility, but move product emphasis to `sg new`.

**Tech Stack:** TypeScript CLI, Commander, Inquirer, EJS-backed file generation, Spring Boot 3.5.x, Java 21, Vitest.

---

## File Map

### Modify

- `src/cli.ts`
- `src/commands/new.ts`
- `src/commands/new.test.ts`
- `README.md`
- `README_zh.md`
- `skills/springboot-generator/SKILL.md`

### Create

- `src/presets/index.ts`
- `src/presets/team-auth-core.ts`
- `src/presets/types.ts`

### Possible follow-up creates

- `templates/presets/team-auth-core/*` if preset Java content becomes too large to keep inline

## Task 1: Add preset-aware CLI surface

**Files:**

- Modify: `src/cli.ts`
- Modify: `src/commands/new.ts`
- Test: `src/commands/new.test.ts`

- [ ] Add a `--preset <preset>` option to `sg new` with `minimal` as the explicit default and `team-auth-core` as the new team-focused preset.
- [ ] Update the interactive `new` flow so users can confirm or override the preset when it is not passed on the command line.
- [ ] Add tests that verify:
  - default flow still creates the current minimal DDD-friendly project
  - `team-auth-core` selects the preset-aware generation path
  - unsupported preset names fail with a clear message

Run:

```bash
npm test -- src/commands/new.test.ts
```

Expected:

- new and updated preset tests pass

## Task 2: Extract preset generation boundary from `new.ts`

**Files:**

- Modify: `src/commands/new.ts`
- Create: `src/presets/types.ts`
- Create: `src/presets/index.ts`

- [ ] Move preset-specific decisions out of the large `new.ts` command flow and into preset helpers.
- [ ] Keep `new.ts` responsible for:
  - collecting answers
  - computing project root paths
  - selecting dependencies and versions
  - calling the chosen preset generator
- [ ] Define a preset contract that receives:
  - project root
  - package name
  - style
  - selected dependency set
  - resolved source and resource directories

Run:

```bash
npm run build
```

Expected:

- TypeScript build succeeds without changing existing generator commands

## Task 3: Implement governance baseline for `team-auth-core`

**Files:**

- Create: `src/presets/team-auth-core.ts`
- Possibly create: `templates/presets/team-auth-core/*`
- Modify: `src/commands/new.ts`
- Test: `src/commands/new.test.ts`

- [ ] Generate compile-safe common baseline files first:
  - unified API response wrapper
  - business exception base type
  - global exception handler
  - auditing config
  - request logging or trace filter
- [ ] Keep the code intentionally small and opinionated. Do not add multiple logging frameworks or optional branches in v1.
- [ ] Ensure package placement matches the DDD-friendly layout instead of dumping everything into broad global folders.

Run:

```bash
npm test -- src/commands/new.test.ts
```

Expected:

- tests confirm the preset emits governance baseline files under the expected package path

## Task 4: Implement auth starter skeleton for `team-auth-core`

**Files:**

- Create: `src/presets/team-auth-core.ts`
- Possibly create: `templates/presets/team-auth-core/*`
- Modify: `src/commands/new.ts`
- Test: `src/commands/new.test.ts`

- [ ] Add the smallest compile-safe auth bootstrap that still deserves the name `auth-core`:
  - security config
  - login request and response DTOs
  - auth controller skeleton
  - current-user or principal helper
  - user account aggregate or repository placeholder only if needed for compile safety
- [ ] Prefer a narrow username or password plus JWT-style starter over a broad auth matrix.
- [ ] Treat this as a starter skeleton, not a production-complete IAM system.

Run:

```bash
npm run build
npm test -- src/commands/new.test.ts
```

Expected:

- CLI build passes
- preset tests pass

## Task 5: Align dependency selection with the preset

**Files:**

- Modify: `src/commands/new.ts`
- Test: `src/commands/new.test.ts`

- [ ] Make `team-auth-core` automatically pull in the baseline dependency set it actually needs, such as:
  - `web`
  - `validation`
  - `security`
  - `jpa`
  - `lombok`
  - `openapi`
- [ ] Keep optional database choices small for v1. If H2 remains the default bootstrap database, state that clearly in docs and tests.
- [ ] Ensure generated Maven or Gradle content stays compile-safe.

Run:

```bash
npm test -- src/commands/new.test.ts
npm run smoke:maven
```

Expected:

- preset test coverage passes
- smoke-generated Maven project compiles

## Task 6: Reposition docs and skill packaging

**Files:**

- Modify: `README.md`
- Modify: `README_zh.md`
- Modify: `skills/springboot-generator/SKILL.md`

- [ ] Rewrite the top-level value proposition around team bootstrap, not generic code generation.
- [ ] Document the `team-auth-core` preset as the first golden-path example.
- [ ] Keep the skill thin: it should still call the CLI, not invent a second generation engine.

Run:

```bash
npm run build
npm test
```

Expected:

- docs match current command behavior
- full TypeScript test suite passes

## Task 7: Final verification

**Files:**

- Verify generated output in a temporary directory

- [ ] Run a complete local flow for:
  - minimal preset
  - `team-auth-core` preset
- [ ] Check generated file paths and one successful compile path.
- [ ] Only after verification, prepare a single coherent commit for the preset feature.

Run:

```bash
npm run build
npm test
npm run smoke:maven
```

Expected:

- all verification commands succeed
- the repo now has a visible, defensible product direction anchored on `sg new`
