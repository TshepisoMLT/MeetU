import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Home header contains only the MeetU wordmark and the two approved actions', async () => {
  const header = await read('../../src/components/navigation/home-header/home-header.tsx');

  assert.match(header, /MeetU/);
  assert.match(header, /<CreateButton\s*\/>/);
  assert.match(header, /<ProfileAvatar imageUri=\{profileImageUri\}\s*\/>/);
  assert.doesNotMatch(header, /Message|Settings|Search|Bell/);
});

test('Create and profile actions use the existing Expo Router destinations', async () => {
  const [create, profile] = await Promise.all([
    read('../../src/components/navigation/home-header/create-button.tsx'),
    read('../../src/components/navigation/home-header/profile-avatar.tsx'),
  ]);

  assert.match(create, /router\.push\('\/create'\)/);
  assert.match(profile, /router\.push\('\/profile'\)/);
});

test('Home passes the current user avatar into the shared header', async () => {
  const home = await read('../../app/(tabs)/index.tsx');

  assert.match(home, /<HomeHeader profileImageUri=\{currentUser\.avatarUrl\}\s*\/>/);
});

test('header dimensions, typography and colors come from theme tokens', async () => {
  const [header, create, profile] = await Promise.all([
    read('../../src/components/navigation/home-header/home-header.tsx'),
    read('../../src/components/navigation/home-header/create-button.tsx'),
    read('../../src/components/navigation/home-header/profile-avatar.tsx'),
  ]);

  assert.match(header, /typography\.fontFamily\.bold/);
  assert.match(header, /typography\.fontSize\.display/);
  assert.match(header, /spacing\.two/);
  assert.match(create, /dimensions\.createButton/);
  assert.match(create, /dimensions\.headerIcon/);
  assert.match(profile, /dimensions\.avatarHeader/);
  for (const source of [header, create, profile]) {
    assert.doesNotMatch(source, /#[0-9A-Fa-f]{3,8}/);
  }
});

test('profile avatar has an image fallback and accessible label', async () => {
  const profile = await read('../../src/components/navigation/home-header/profile-avatar.tsx');

  assert.match(profile, /accessibilityLabel="Open your profile"/);
  assert.match(profile, /onError=\{\(\) => setHasImageError\(true\)\}/);
  assert.match(profile, /<User/);
});
