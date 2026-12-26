---
name: springboot-generator
description: Use when creating a new Spring Boot project, generating DDD-friendly modules inside an existing Spring Boot codebase, or standardizing Spring Boot scaffolding with compile-safe defaults instead of ad hoc AI output
license: MIT
compatibility: 需要 Node.js 18+；`sg new` / `sg g` 通过 npm 包或本仓 `dist/cli.js` 运行；生成项目的编译验证需要 Java 21 与 Maven（或 Gradle）。
metadata:
  version: "1.0.0"
---

# SpringBoot Generator

## Overview

This skill wraps the `springboot-generator-cli` project. The CLI is the engine; this skill is the workflow layer that helps an agent pick the right command, prefer the `ddd-modulith` structure, and verify the generated output.

The current recommended wedge for this repo is team-ready project bootstrap through `sg new`, not broad one-off code generation.

Read [references/usage.md](references/usage.md) for the exact commands before running the generator.

## When to Use

Use this skill when:

- the user wants a new Spring Boot project scaffolded quickly
- the user wants a team baseline for a new Spring Boot service
- the user wants a feature module generated in `api / application / domain / infrastructure`
- the user wants a stable Spring Boot directory structure instead of one-off AI-generated files
- the user wants generated code that is easy to compile and review

Do not use this skill when:

- the user only wants architecture discussion without generating code
- the user wants a hand-written custom domain model that should not follow the CLI templates
- the user is working outside the Spring Boot generator repo and cannot run either the published CLI or the local built CLI

## Workflow

1. Decide whether this is a new project or an existing Spring Boot project.
2. Prefer `sg new` when the real need is to bootstrap a new service baseline for a team.
3. When the user needs auth and governance boilerplate for a new service, prefer `sg new <name> --preset team-auth-core`; otherwise stay on the default `minimal` preset.
4. Prefer `ddd-modulith` unless the user explicitly asks for compatibility mode.
5. If the module has concrete business fields, use `--fields` instead of accepting the default demo fields.
6. Prefer the published CLI via `npx springboot-generator-cli@latest` once the package is published; until then use `node dist/cli.js` inside this repo.
7. After generation, verify the result with a compile command when practical.

## Commands

| 需求 | 命令 |
| --- | --- |
| 新建最小项目骨架 | `sg new demo-app` |
| 团队基线（Security/OpenAPI/统一响应/全局异常/JPA 审计） | `sg new account-service --preset team-auth-core` |
| 生成 DDD 业务模块 | `sg g module User` |
| 生成带业务字段的模块 | `sg g module Product --fields "name:string,price:decimal"` |
| 旧式分层兼容模式 | `sg new old-app --style layered` / `sg g module Order --style layered` |
| 本地开发回退 | `node dist/cli.js <同上参数>` |

Use the `npx` form only after the npm package is published; in this repo use `node dist/cli.js` until then.

## Defaults

- Default project style: `ddd-modulith`
- Default project preset: `minimal` (opt into `team-auth-core` explicitly)
- Default entrypoint: `sg new` (module generation via `sg g module <Name>` is secondary)
- Compatibility mode: `--style layered`
- Business field customization: `--fields "name:string,price:decimal"`

## Verification

After any generation, prove the output compiles before reporting success:

```bash
mvn -q -DskipTests compile   # Maven
gradle compileJava           # Gradle
```

If no JDK 21 / build tool is available, say so explicitly instead of claiming the scaffold is good.

## Important Constraints

- For `ddd-modulith`, the current CLI intentionally keeps the CRUD + REST + JPA baseline.
- `--no-crud`, `--no-rest`, and `--no-jpa` are not supported for DDD modules.
- This skill should not invent a second code-generation path; it should call the CLI.
