import assert from 'node:assert/strict';
import { test } from 'node:test';

import { projectGradleBlock, upsertBlock } from '../plugin/build/index.js';

test('generated blocks are idempotent and replaceable', () => {
  const once = upsertBlock('a', 'x', 'one');
  assert.equal(upsertBlock(once, 'x', 'one'), once);
  const changed = upsertBlock(once, 'x', 'two');
  assert.ok(changed.includes('two') && !changed.includes('one'));
});

test('substitutes every forked Compose artifact', () => {
  assert.equal(projectGradleBlock().match(/substitute module/g)?.length, 8);
});
