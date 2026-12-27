# Team Auth Core Pivot Design

> Scope: reposition `springboot-generator-cli` from a generic Spring Boot generator into a team-ready project bootstrap tool with a narrow first preset.

## Goal

Make this repository meaningful in the AI era by moving it away from "generate arbitrary Java files" and toward "bootstrap the same reliable Spring Boot baseline every time a team starts a new service."

## Problem

AI can already produce ad hoc Spring Boot code quickly. What teams still repeat manually is the first stable layer of infrastructure:

- auth and user entrypoints
- unified response and exception handling
- logging and request tracing
- configuration and auditing defaults
- a project layout that matches review and maintenance expectations

If this repository keeps competing on raw file generation, it has weak differentiation. If it becomes the golden-path bootstrap for new internal services, it has durable value.

## Users

- backend teams starting new Spring Boot services
- internal platform or architecture owners who want consistent project baselines
- AI-assisted teams that still need deterministic, reviewable output

## Non-Goals For V1

- being a full low-code platform
- supporting many business-specific presets at once
- migrating every legacy project shape
- shipping production-complete IAM features such as OAuth2 providers, SSO, MFA, or multi-tenant RBAC

## Options Considered

### Option A: Stay a broad code generator

Add more generators for controllers, services, repositories, DTOs, and utility templates.

Why not:

- this competes directly with prompt-based generation
- more template types increase maintenance without adding a strong moat
- the user value stays vague

### Option B: Pivot to a team golden-path starter

Make `sg new` the center of the product and ship opinionated presets that encode the team's repeated infrastructure baseline.

Why this is the recommendation:

- directly matches the most painful repeated setup step
- keeps the product surface small and understandable
- gives AI a deterministic base instead of trying to replace AI entirely
- fits the repo's existing strengths: project scaffold, DDD/Modulith layout, compile-safe defaults, Codex skill wrapper

### Option C: Pivot to an AI verification and migration tool

Focus on inspecting existing projects, finding structural drift, and repairing generated output.

Why this is attractive but second:

- it is strategically strong
- it helps both AI-written and human-written code
- but it is a worse first wedge than new-project bootstrap because the repo already has `sg new` and no mature inspection pipeline yet

## Recommendation

Choose Option B first.

Build the repository around a single clear statement:

> `springboot-generator-cli` is a Spring Boot team starter that bootstraps internal golden-path services with compile-safe, reviewable defaults.

After that wedge works, Option C can become phase two through commands such as `sg inspect` or `sg verify`.

## V1 Product Shape

### Main surface

- keep `sg new` as the primary surface
- add a preset concept
- keep `sg g module` as a secondary helper, not the headline feature

### First preset

`team-auth-core`

This preset should generate a new service baseline that includes:

- Spring Security and user-auth starter wiring
- unified API response contract
- global exception handling
- request logging or trace baseline
- configuration and auditing defaults
- package structure that still fits the repo's DDD-friendly direction

### Suggested command shape

```bash
sg new billing-service --preset team-auth-core
```

Optional future shape:

```bash
sg new billing-service --preset minimal
sg new account-service --preset team-auth-core
```

## V1 Output Boundary

The first preset should stay intentionally narrow.

Include:

- security dependency baseline
- auth bootstrap skeleton
- governance boilerplate every team rewrites anyway
- a compile-safe layout that demonstrates where future modules belong

Do not include:

- multiple auth strategies
- third-party login providers
- advanced permission models
- admin UI
- code generation for every possible infrastructure integration

## Architecture Direction

Keep the current repo split:

- CLI remains the execution surface
- templates remain the rendering layer
- skill packaging remains a thin workflow wrapper

Inside the new-project path, add preset-aware generation so `new.ts` becomes a small orchestrator and preset builders own the baseline files they emit.

## Success Criteria

This pivot is successful if:

- a team can create a new Spring Boot service without manually rebuilding auth and governance basics
- reviewers can recognize the same structure across new services
- the repo's README can explain the value in one sentence without saying "it generates code"
- future AI usage becomes more deterministic because the project starts from the same baseline

## Phase Order

### Phase 1

- document the product pivot
- add preset support to `sg new`
- implement `team-auth-core` as the first preset
- update README and skill docs to position the tool as a team starter

### Phase 2

- add `sg inspect` or `sg verify`
- detect missing baseline pieces in existing projects
- compare generated structure with expected team baseline

### Phase 3

- consider migration helpers for older layered projects
- add more presets only if a second repeated internal baseline is clearly demanded
