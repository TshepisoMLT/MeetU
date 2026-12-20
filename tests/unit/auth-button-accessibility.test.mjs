import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(
  new URL('../../src/components/auth/auth-ui.tsx', import.meta.url),
  'utf8',
);

test('AuthButton exposes its action label to assistive technology', () => {
  assert.match(source, /accessibilityRole="button"[\s\S]*?accessibilityLabel={label}/);
});

test('AuthButton announces disabled and in-progress states', () => {
  assert.match(
    source,
    /accessibilityState={{ disabled: disabled \|\| loading, busy: loading }}/,
  );
});
