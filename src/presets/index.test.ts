import { describe, expect, it } from 'vitest';
import { resolveDependenciesForPreset, resolveProjectPreset } from './index.js';

const TEAM_AUTH_CORE_BASELINE = ['web', 'jpa', 'validation', 'lombok', 'security', 'openapi', 'h2'];

describe('resolveProjectPreset', () => {
  it('defaults to minimal when no preset is given', () => {
    expect(resolveProjectPreset()).toBe('minimal');
  });

  it('accepts the known presets', () => {
    expect(resolveProjectPreset('minimal')).toBe('minimal');
    expect(resolveProjectPreset('team-auth-core')).toBe('team-auth-core');
  });

  it('rejects unknown presets with the preset name in the message', () => {
    expect(() => resolveProjectPreset('does-not-exist')).toThrow(
      'Unsupported preset: does-not-exist'
    );
  });
});

describe('resolveDependenciesForPreset', () => {
  it('leaves minimal dependencies untouched', () => {
    const dependencies = ['web', 'validation'];
    expect(resolveDependenciesForPreset(dependencies, 'minimal')).toEqual(dependencies);
  });

  it('adds the full team-auth-core baseline to an empty selection', () => {
    const resolved = resolveDependenciesForPreset([], 'team-auth-core');
    expect([...resolved].sort()).toEqual([...TEAM_AUTH_CORE_BASELINE].sort());
  });

  it('keeps a chosen database and does not fall back to h2', () => {
    const resolved = resolveDependenciesForPreset(['web', 'mysql'], 'team-auth-core');
    expect(resolved).toContain('mysql');
    expect(resolved).not.toContain('h2');
  });

  it('does not duplicate dependencies that were already selected', () => {
    const resolved = resolveDependenciesForPreset(['web', 'security', 'h2'], 'team-auth-core');
    expect(resolved.filter((dependency) => dependency === 'web')).toHaveLength(1);
    expect(resolved.filter((dependency) => dependency === 'security')).toHaveLength(1);
    expect(resolved.filter((dependency) => dependency === 'h2')).toHaveLength(1);
  });
});
