// SPDX-License-Identifier: Apache-2.0
import { test } from 'node:test';
import { EventEmitter } from 'node:events';
import assert from 'node:assert/strict';
import { colorDepth, endWithReader } from '../../src/cli/style.js';

test('24-bit colors where the terminal says so or is known to take them; the 256-color palette elsewhere', () => {
  assert.equal(colorDepth({ COLORTERM: 'truecolor' }), 'truecolor');
  assert.equal(colorDepth({ COLORTERM: '24bit' }), 'truecolor');
  assert.equal(colorDepth({ WT_SESSION: 'x' }), 'truecolor');
  for (const program of ['iTerm.app', 'WezTerm', 'vscode', 'ghostty']) assert.equal(colorDepth({ TERM_PROGRAM: program }), 'truecolor');
  assert.equal(colorDepth({ TERM_PROGRAM: 'Apple_Terminal' }), '256');
  assert.equal(colorDepth({ COLORTERM: 'yes' }), '256');
  assert.equal(colorDepth({}), '256');
});

test('a reader that closes the pipe ends the command quietly; any other error of the output is still one', () => {
  const out = new EventEmitter();
  const codes: number[] = [];
  endWithReader(out, (code) => codes.push(code));
  out.emit('error', Object.assign(new Error('write EPIPE'), { code: 'EPIPE' }));
  assert.deepEqual(codes, [0]);
  assert.throws(() => out.emit('error', Object.assign(new Error('disk full'), { code: 'ENOSPC' })), /disk full/);
  assert.deepEqual(codes, [0]);
});
