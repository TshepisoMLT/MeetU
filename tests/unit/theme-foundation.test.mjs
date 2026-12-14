import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('light and dark themes share the same semantic colour contract', async () => {
  const [light, dark, types] = await Promise.all([
    read('../../src/theme/themes/light.ts'),
    read('../../src/theme/themes/dark.ts'),
    read('../../src/theme/types.ts'),
  ]);

  for (const role of [
    'background',
    'surface',
    'surfaceElevated',
    'textPrimary',
    'textSecondary',
    'textMuted',
    'border',
    'divider',
    'icon',
    'disabled',
    'input',
    'navigation',
    'scrim',
    'overlayText',
    'overlayTextMuted',
    'overlaySurface',
    'overlayBorder',
    'overlayTrack',
    'storyUnseenRing',
  ]) {
    assert.match(light, new RegExp('\\b' + role + ':'));
    assert.match(dark, new RegExp('\\b' + role + ':'));
    assert.match(types, new RegExp('\\b' + role + ': string'));
  }
});

test('theme provider retains system, light and dark preferences', async () => {
  const [provider, utils] = await Promise.all([
    read('../../src/theme/ThemeProvider.tsx'),
    read('../../src/theme/theme-utils.ts'),
  ]);

  assert.match(provider, /useColorScheme/);
  assert.match(provider, /AsyncStorage/);
  assert.match(utils, /preference === 'system'/);
  assert.match(utils, /systemScheme === 'light' \? 'light' : 'dark'/);
});

test('NativeWind stylesheet scans both route and source trees', async () => {
  const css = await read('../../global.css');
  assert.match(css, /@source "\.\/app"/);
  assert.match(css, /@source "\.\/src"/);
  assert.match(css, /@import "nativewind\/theme"/);
});

test('Home tab uses its custom header without a navigator header', async () => {
  const tabs = await read('../../app/(tabs)/_layout.tsx');
  const home = await read('../../app/(tabs)/index.tsx');

  assert.match(tabs, /name="index"[\s\S]*?headerShown: false/);
  assert.match(home, /<HomeHeader\s*\/>/);
  assert.match(home, /className="flex-1"/);
});
