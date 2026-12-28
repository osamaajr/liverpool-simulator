import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';

// Check the index, so a local untracked file cannot hide a broken link in CI.
const tracked = new Set(execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean));
const guides = [...tracked].filter(path => !path.includes('/') && path.endsWith('.md'));
const tours = [...tracked].filter(path => / (Walk|Map)\.html$/.test(path));

test('screenshots stay out of the repository root', () => {
  const misplaced = [...tracked].filter(path => /^[^/]+\.(jpe?g|png|gif|webp|avif|heic)$/i.test(path));
  assert.deepEqual(misplaced, [], 'Move published images to docs/images/ and temporary captures to .snaps/: ' + misplaced.join(', '));
});

function checkLink(file, url) {
  if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) return;
  const target = decodeURIComponent(url.split(/[?#]/)[0]);
  const path = posix.join(posix.dirname(file), target);
  const directory = path.endsWith('/') ? path : path + '/';
  assert.ok(tracked.has(path) || [...tracked].some(entry => entry.startsWith(directory)), file + ' → ' + path);
}

test('all local guide links point to tracked files', () => {
  for (const file of guides) {
    const text = readFileSync(file, 'utf8');
    for (const [, url] of text.matchAll(/\]\(([^)]+)\)/g)) checkLink(file, url);
  }
});

test('walkthrough plans and every scene have published images', () => {
  for (const file of tours) {
    const html = readFileSync(file, 'utf8');
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) checkLink(file, url);
    // The tours store the image stem in column two. Multi-leg walks group views by route.
    const data = html.match(/const (views|routes)\s*=\s*(\[[\s\S]*?\n\]);/);
    assert.ok(data, file + ' has no view list');
    const rows = JSON.parse(data[2]);
    const views = data[1] === 'routes' ? rows.flat() : rows;
    assert.ok(views.length, file + ' has no scenes');
    for (const [, name] of views) checkLink(file, 'docs/images/' + name + '.jpg');
  }
});
