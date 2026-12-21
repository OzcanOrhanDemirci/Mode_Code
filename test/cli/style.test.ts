// SPDX-License-Identifier: Apache-2.0
import { test } from 'node:test';
import { EventEmitter } from 'node:events';
import assert from 'node:assert/strict';
import { colorDepth, outlastReader } from '../../src/cli/style.js';

test('24-bit colors where the terminal says so or is known to take them; the 256-color palette elsewhere', () => {
  assert.equal(colorDepth({ COLORTERM: 'truecolor' }), 'truecolor');
  assert.equal(colorDepth({ COLORTERM: '24bit' }), 'truecolor');
  assert.equal(colorDepth({ WT_SESSION: 'x' }), 'truecolor');
  for (const program of ['iTerm.app', 'WezTerm', 'vscode', 'ghostty']) assert.equal(colorDepth({ TERM_PROGRAM: program }), 'truecolor');
  assert.equal(colorDepth({ TERM_PROGRAM: 'Apple_Terminal' }), '256');
  assert.equal(colorDepth({ COLORTERM: 'yes' }), '256');
  assert.equal(colorDepth({}), '256');
});

test('a reader that closes the pipe is no error, and the command goes on to its end; any other error of the output is still one', () => {
  const out = new EventEmitter();
  outlastReader(out);
  for (let i = 0; i < 2; i++) assert.doesNotThrow(() => out.emit('error', Object.assign(new Error('write EPIPE'), { code: 'EPIPE' })));
  assert.throws(() => out.emit('error', Object.assign(new Error('disk full'), { code: 'ENOSPC' })), /disk full/);
});
