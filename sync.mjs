// Copies every file under shared/ into every folder under skills/. Skips node_modules.
import { cpSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = import.meta.dirname;
export const sharedDir = join(root, 'shared');
export const skillsDir = join(root, 'skills');

export function sharedFiles(dir = sharedDir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? sharedFiles(p) : [relative(sharedDir, p)];
  });
}

export function skillNames() {
  return readdirSync(skillsDir).filter((n) => statSync(join(skillsDir, n)).isDirectory());
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const skill of skillNames())
    for (const f of sharedFiles())
      cpSync(join(sharedDir, f), join(skillsDir, skill, f), { recursive: true });
}
