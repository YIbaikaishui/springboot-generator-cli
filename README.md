<p align="center">
  <a href="./README_zh.md">
    <img src="https://img.shields.io/badge/Read%20in%20Chinese-README_zh.md-1677ff?style=for-the-badge" alt="Read in Chinese" />
  </a>
</p>

<p align="center">
  <img src="./assets/logo.svg" width="52" height="52" alt="springboot-generator-cli logo"><br>
  <img src="./assets/readme/hero.svg" width="100%" alt="SpringBoot Generator CLI — compile-safe DDD/Modulith scaffolding. Run sg new demo-app, then sg g module User." />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.x" />
  <img src="https://img.shields.io/badge/Spring%20Boot-3.5.x-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot 3.5.x" />
  <img src="https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/Architecture-DDD%20%2B%20Modulith--ready-1F6FEB" alt="DDD and Modulith ready" />
  <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white" alt="CI GitHub Actions" />
</p>

---

## What you get

`sg` is a CLI that scaffolds a Spring Boot project and generates business modules from one auditable baseline. It does not invent structure from a prompt each time — every command produces the same deterministic, DDD/Modulith-ready layout that is verified to compile.

It is designed for two users at once:

- **Engineering teams** that want every new service to start from the same reviewed, repeatable structure instead of ad hoc files.
- **AI agents** (e.g. Codex) that need a stable, rerunnable primitive instead of one-off generation.

## Why you still need this CLI in the AI era

AI can generate Java files in seconds, but in Spring Boot the real cost is not
typing speed — it is **structural drift, broken wiring, and endless compile-fix
loops**. This CLI gives both engineers and agents a deterministic, compile-safe
starting line:

- **Prompts drift; baselines should not** — ad hoc prompting invents slightly
  different packages, exception handlers, response envelopes, Security wiring,
  and JPA auditing on every service. `sg new` and `sg g module` lock the team's
  conventions into repeatable commands.
- **Compile safety beats fast drafts** — one missing import, annotation, Maven
  dependency, or persistence mapping wastes multiple agent turns. Every template
  is verified via `smoke:maven` so generated projects pass `mvn compile`.
- **Fewer tokens, cleaner reviews** — let the deterministic CLI scaffold the
  DDD/Modulith layout and `team-auth-core` baseline so AI focuses purely on
  business rules, invariants, and tests.
- **Built for agent workflows** — ships with an installable Codex/Agent Skill
  so agents invoke a reliable primitive instead of re-inventing architecture.
  `--style layered` stays available for legacy projects.

## What it generates

`sg g module User` produces a feature module organized by business boundary, not by technical layer:

```text
user/
├── api/                    # HTTP entrypoints, request/response models
│   ├── UserController.java
│   ├── UserCreateRequest.java
│   ├── UserUpdateRequest.java
│   └── UserResponse.java
├── application/            # use-case orchestration, transaction boundaries
│   └── UserApplicationService.java
├── domain/                 # business model and repository abstraction
│   ├── User.java
│   └── UserRepository.java
└── infrastructure/
    └── persistence/        # persistence and external implementation details
        ├── UserJpaEntity.java
        ├── UserJpaRepository.java
        └── UserRepositoryImpl.java
```

## How it works

The CLI is a small TypeScript engine. EJS templates produce the Java sources, and the exact output — class names, package paths, imports — is fixed by the generator. Nothing is left to an LLM's mood:

<img src="./assets/readme/workflow.svg" width="100%" alt="Deterministic workflow: sg new demo-app, sg g module User, mvn compile — the output is verified to build." />

- **Deterministic** — the same command always yields the same structure.
- **Compile-safe** — CI and `npm run smoke:maven` actually compile a generated project.
- **Extensible** — presets let a team encode its own golden-path baseline.

## Quick start

### Create a project

```bash
# install from source (until the npm package is published)
npm install
npm run build
npm link

# scaffold a project
sg new demo-app
cd demo-app
```

Or run the built CLI directly:

```bash
node dist/cli.js new demo-app
```

Once the npm package is published, the CLI is also available without cloning:

```bash
npx springboot-generator-cli@latest new demo-app
```

### Generate a module

```bash
# generate a DDD module with default demo fields (name, email)
sg g module User

# generate a module with your own business fields
sg g module Product --fields "name:string,price:decimal,active:boolean"
```

### Start from a team baseline

```bash
# team preset: adds security, OpenAPI, unified response, exception handling, JPA auditing
sg new account-service --preset team-auth-core
```

### Use legacy layered mode

```bash
sg new old-style-app --style layered
sg g module User --style layered
sg g controller User --style layered
```

## Why not just prompt an AI?

An AI can write Spring Boot code, but teams still need a stable scaffold:

- **Prompts drift; structure should not.** Directory layouts, imports, and persistence wiring should not change because the wording of a request changed.
- **Ad hoc output is risky.** Generated files often break on imports, build files, or wiring.
- **Agents need repeatable primitives.** A documented command is something an agent can rerun and verify.

This project does not replace AI. It gives AI — and humans — a reusable, auditable starting point: deterministic, compile-safe Spring Boot structure with a documented CLI and an installable skill.

## Use with Codex / skills.sh

```bash
npx skills add https://github.com/YIbaikaishui/springboot-generator-cli --skill springboot-generator
```

The bundled skill is a workflow layer that tells agents which command to run and how to verify output. It never invents a second code path — it calls the CLI. During development of this repository, agents can fall back to `node dist/cli.js`.

## Command reference

### `sg new <name>`

Create a new Spring Boot project.

| Option | Description |
| --- | --- |
| `-p, --package <package>` | Base package name (default `com.example`) |
| `-d, --directory <directory>` | Target directory |
| `-s, --style <style>` | Project style: `ddd-modulith` or `layered` (default `ddd-modulith`) |
| `--preset <preset>` | Project preset: `minimal` or `team-auth-core` |

Preset notes:

- `minimal` keeps the lightweight starter behavior.
- `team-auth-core` auto-adds `web`, `jpa`, `validation`, `lombok`, `security`, and `openapi`, and falls back to `h2` when no database dependency is chosen.
- `team-auth-core` emits a **starter skeleton**, not production IAM: `AuthController` returns a placeholder token on purpose. Replace it with real authentication before shipping.

### `sg generate <type> <name>` / `sg g <type> <name>`

Generate a code artifact. Supported types: `module` (recommended), `controller`, `service`, `repository`, `entity`, `dto`. The last five are legacy layered generators kept for compatibility.

| Option | Description |
| --- | --- |
| `-f, --fields <fields>` | Business fields, e.g. `name:string,price:decimal` |
| `-p, --package <package>` | Package name suffix |
| `-d, --directory <directory>` | Target directory (default `src/main/java`) |
| `-m, --module <module>` | Explicit module directory name |
| `-s, --style <style>` | Module style: `ddd-modulith` or `layered` (default `ddd-modulith`) |
| `--no-crud` | Skip CRUD-oriented boilerplate |
| `--no-rest` | Skip REST endpoints |
| `--no-jpa` | Skip JPA annotations and persistence output |
| `--no-lombok` | Skip Lombok annotations |

Field rules: format is `name:type`, comma-separated, letters/numbers only, no duplicates. Reserved names `id`, `createdAt`, `updatedAt` are rejected. Leave `--fields` off to get the demo `name`/`email` fields.

> **v1 note:** the `ddd-modulith` generator intentionally keeps the CRUD + REST + JPA baseline. `--no-crud`, `--no-rest`, and `--no-jpa` are rejected for DDD modules with a clear message suggesting `--style layered`. `--no-lombok` is still honored.

### `sg info`

Inspect the current Spring Boot project and print basic metadata.

## Development

```bash
npm install
npm run build
npx vitest run        # one-shot tests; `npm test` runs in watch mode
npm run lint
```

Smoke-compile the generated Maven project:

```bash
npm run smoke:maven
```

`npm run smoke:maven` requires **Java 21 and Maven on `PATH`**. If your default `JAVA_HOME` is not a JDK 21, override it:

```bash
# POSIX
SMOKE_JAVA_HOME=/path/to/jdk-21 npm run smoke:maven

# Windows PowerShell
$env:SMOKE_JAVA_HOME='C:\path\to\jdk-21'
npm run smoke:maven
```

The generated `dist/` is build output — never edit it by hand. Update `src/` or the matching EJS template in `templates/`, then rebuild.

## Repository layout

```text
src/
├── cli.ts
├── commands/       # CLI command handlers
├── generators/     # module + legacy layered generators
├── presets/        # team preset definitions (team-auth-core)
├── templates/      # EJS template rendering engine
├── types/
└── utils/

templates/          # raw EJS templates (not compiled)
├── ddd/
└── *.ejs

skills/springboot-generator/   # bundled agent workflow layer
```

## Roadmap

- Optional Spring Modulith starter support
- Richer aggregate and domain event templates
- Stricter port and adapter generation mode
- Richer test template generation
- Customizable template preset system

## License

MIT
