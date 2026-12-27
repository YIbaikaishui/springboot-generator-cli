import type { GeneratorStyle } from '../types/index.js';

export const VALID_PRESETS = ['minimal', 'team-auth-core'] as const;

export type ProjectPreset = (typeof VALID_PRESETS)[number];

export interface NewProjectAnswers {
  preset?: ProjectPreset;
  buildTool: string;
  javaVersion: string;
  springBootVersion: string;
  dependencies: string[];
}

export interface ProjectPresetContext {
  name: string;
  packageName: string;
  packagePath: string;
  projectDir: string;
  mainJavaPath: string;
  mainResourcesPath: string;
  testJavaPath: string;
  testResourcesPath: string;
  style: GeneratorStyle;
  answers: NewProjectAnswers;
}
