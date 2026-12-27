# Repository Guidelines

## Project Structure & Module Organization
Source code lives in `src/`. CLI entry points are in `src/cli.ts` and `src/commands/`, generator logic is in `src/generators/`, shared template rendering sits in `src/templates/`, preset definitions live in `src/presets/`, shared types in `src/types/`, and utilities live in `src/utils/`. Test files stay next to the code they cover as `*.test.ts`. EJS templates used to generate Java sources are stored in the root `templates/` directory (`templates/` and `templates/ddd/`), and are shipped raw (not compiled) — TypeScript will not catch template errors, so verify via the smoke test.

The bundled agent workflow layer is `skills/springboot-generator/` (see `SKILL.md` and `references/usage.md`). It is a distribution/skill wrapper: the CLI in `src/` is the engine, the skill should never invent a second code-generation path. Keep CLI behavior and skill instructions in sync when changing commands or flags.

## Build, Test, and Development Commands
- `npm install` - install dependencies.
- `npm run build` - compile TypeScript into `dist/`.
- `npm run dev` - watch TypeScript and rebuild on changes (`tsc --watch`).
- `npm test` - run Vitest in watch mode.
- `npx vitest run` - one-shot test run (what CI uses; use this for a single verification).
- `npm run lint` - check TypeScript style with ESLint (`eslint src --ext .ts`).
- `npm run format` - format `src/**/*.ts` with Prettier.
- `npm start` - run the built CLI from `dist/cli.js`. The CLI binary name is `sg`.
- `npm run smoke:maven` - generate a sample DDD/Modulith Maven project in a temp dir and compile it.
- `npm run pack:check` - `npm pack --dry-run` to verify publish contents.

### Smoke test prerequisites (important gotcha)
`npm run smoke:maven` shells out to `mvn` and requires Java 21. If your default `JAVA_HOME` is not a JDK 21, it will fail — override it with `SMOKE_JAVA_HOME=/path/to/jdk-21` (PowerShell: `$env:SMOKE_JAVA_HOME='C:\path\to\jdk-21'` before running). Maven must be on `PATH`. This is the only end-to-end verification that generated Java actually compiles; run it after any template or generator change.

## CLI Workflow & Conventions
- `sg new <name>` creates a project. Options: `-p/--package` (default `com.example`), `-d/--directory`, `-s/--style` (`ddd-modulith` default | `layered`), `--preset` (`minimal` default | `team-auth-core`).
- `team-auth-core` preset auto-adds required deps (`web`, `jpa`, `validation`, `lombok`, `security`, `openapi`) and falls back to `h2` if no DB dep is chosen. See `src/presets/team-auth-core.ts`.
- `sg generate <type> <name>` (alias `sg g`) is the artifact generator. `module` is the recommended type; `controller`/`service`/`repository`/`entity`/`dto` are legacy layered generators.
- `ddd-modulith` is the default and primary workflow. The DDD module generator deliberately requires the CRUD + REST + JPA baseline: `--no-crud`, `--no-rest`, and `--no-jpa` are rejected for `ddd-modulith` modules (with a CLI error suggesting `--style layered`). `--no-lombok` is still honored.
- Custom business fields: `-f/--fields "name:string,price:decimal"`. Format is comma-separated `name:type`, strictly `name:type` (no third segment), letters/numbers only, no duplicates, and reserved names `id`, `createdAt`, `updatedAt` are rejected. Leave `--fields` off to get demo `name`/`email` fields.
- Module generation writes under `src/main/java/<package>/<modulePath>/` with `api / application / domain / infrastructure.persistence` subpackages. DDD class naming is fixed: `<Name>CreateRequest`, `<Name>UpdateRequest`, `<Name>Response`, `<Name>ApplicationService`, `<Name>Repository(Impl)`, `<Name>JpaEntity`, `<Name>JpaRepository`.

## Coding Style & Naming Conventions
Use TypeScript ES modules with `strict` typing. The repo uses 2-space indentation, single quotes, semicolons, and trailing commas where valid (`.prettierrc`). Keep line length near 100 characters. Prefer descriptive lowercase filenames that match their role, such as `generate.ts`, `naming.ts`, or `service-impl.ejs`. Exported functions and variables use `camelCase`; generated Java types should remain `PascalCase`.

## Testing Guidelines
Use Vitest for unit tests. Name test files `*.test.ts` and keep them close to the implementation they verify. Focus tests on naming helpers, template rendering, file-path logic, and command behavior. Run `npx vitest run` before opening a PR; `npm test` runs in watch mode. Templates are only verified indirectly — add or extend tests for render logic, and rely on `npm run smoke:maven` (requires Java 21 + Maven) to prove generated Java compiles.

## Commit & Pull Request Guidelines
The git history is minimal and uses short, direct messages (`Initial commit`, merge commits). Follow the same pattern with concise imperative commits, scoped to one change. PRs should include a short summary, the commands you ran (`npx vitest run`, `npm run lint`, `npm run build`, and `npm run smoke:maven` when templates or generators changed), and notes on any CLI output or generated files affected.

## Configuration Tips
Do not edit generated output in `dist/` by hand. Update source files in `src/` or the matching EJS template in `templates/`, then rebuild. Keep CLI behavior aligned with the command registration in `src/cli.ts`, the generator implementations in `src/generators/`, and the bundled skill in `skills/springboot-generator/`. CI (`.github/workflows/ci.yml`) runs on `main` and `codex/**` branches and executes `npm ci`, build, `npx vitest run`, `npm pack --dry-run`, and `npm run smoke:maven`.