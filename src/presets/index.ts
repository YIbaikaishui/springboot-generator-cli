import { applyTeamAuthCorePreset } from './team-auth-core.js';
import type { ProjectPresetContext, ProjectPreset } from './types.js';
import { VALID_PRESETS } from './types.js';

const TEAM_AUTH_CORE_REQUIRED_DEPENDENCIES = [
  'web',
  'jpa',
  'validation',
  'lombok',
  'security',
  'openapi',
] as const;

const DATABASE_DEPENDENCIES = ['mysql', 'postgresql', 'h2'] as const;

/**
 * Presets are resolved by name from VALID_PRESETS. Adding a preset means:
 * extend `VALID_PRESETS` in `./types.ts`, register its builder in
 * `applyProjectPreset` below, and (if it needs extra dependencies) add its
 * required dependency list here.
 */
export function resolveProjectPreset(preset?: string): ProjectPreset {
  if (!preset) {
    return 'minimal';
  }

  if (VALID_PRESETS.includes(preset as ProjectPreset)) {
    return preset as ProjectPreset;
  }

  throw new Error(`Unsupported preset: ${preset}`);
}

export function resolveDependenciesForPreset(
  dependencies: string[],
  preset: ProjectPreset
): string[] {
  if (preset === 'minimal') {
    return dependencies;
  }

  const resolvedDependencies = [...dependencies];

  for (const dependency of TEAM_AUTH_CORE_REQUIRED_DEPENDENCIES) {
    if (!resolvedDependencies.includes(dependency)) {
      resolvedDependencies.push(dependency);
    }
  }

  const hasDatabaseDependency = DATABASE_DEPENDENCIES.some((dependency) =>
    resolvedDependencies.includes(dependency)
  );

  if (!hasDatabaseDependency) {
    resolvedDependencies.push('h2');
  }

  return resolvedDependencies;
}

export function applyProjectPreset(preset: ProjectPreset, context: ProjectPresetContext): void {
  if (preset === 'team-auth-core') {
    applyTeamAuthCorePreset(context);
  }
}
