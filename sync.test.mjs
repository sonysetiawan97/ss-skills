import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { sharedDir, skillsDir, sharedFiles, skillNames } from './sync.mjs';

test('every skill copy is byte-equal to shared/ (run npm run sync to fix)', () => {
  const drift = [];
  for (const skill of skillNames())
    for (const f of sharedFiles()) {
      const copy = join(skillsDir, skill, f);
      if (!existsSync(copy) || !readFileSync(copy).equals(readFileSync(join(sharedDir, f))))
        drift.push(`${skill}/${f}`);
    }
  assert.deepEqual(drift, []);
});
