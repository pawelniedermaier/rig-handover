import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

export type RigConfig = {
  adapter: string;
  installed: string;
  beatEverySeconds: number;
  runsDir: string;
};

export function loadConfig(path = join(projectRoot, 'rig.json')): RigConfig {
  const config = JSON.parse(readFileSync(path, 'utf8')) as RigConfig;
  return {
    ...config,
    runsDir: isAbsolute(config.runsDir) ? config.runsDir : join(projectRoot, config.runsDir),
  };
}
