import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('malformed auth callback URLs are converted to a safe user-facing error', async () => {
  const source = await read('../../src/lib/backend/auth-callback.ts');
  assert.match(
    source,
    /try \{\s*url = new URL\(callbackUrl\);\s*\} catch \{\s*throw new Error\('The authentication link is incomplete or has expired\.'\);/,
  );
});
