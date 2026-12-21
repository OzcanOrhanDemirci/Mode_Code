// SPDX-License-Identifier: Apache-2.0
/**
 * How the command line asks and says (src/cli/ask.ts): one yes or no for every question, never yes without a
 * terminal to answer from; prose wrapped to the terminal at word boundaries, a list item running on under itself;
 * a setup's steps said as "Step 2 of 7".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { beside, confirm, say, terminalIO, typed, wrapLine } from '../../src/cli/ask.js';
import { setColor } from '../../src/cli/style.js';

/** What `fn` writes to stdout, with stdout as a terminal of `columns` (or none). */
async function captured(columns: number | null, fn: () => unknown): Promise<string> {
  const out = process.stdout;
  const was = { write: out.write, isTTY: out.isTTY, columns: out.columns };
  let text = '';
  // Text only: the test runner sends its own reports through stdout as bytes, and they must reach it.
  out.write = ((s: string | Uint8Array, ...rest: unknown[]) =>
    typeof s === 'string' ? ((text += s), true) : (was.write as (...a: unknown[]) => boolean).call(out, s, ...rest)) as typeof out.write;
  Object.assign(out, { isTTY: columns !== null, columns: columns ?? undefined });
  try {
    await fn();
  } finally {
    Object.assign(out, was);
  }
  return text;
}

test('a long line is wrapped to the terminal at word boundaries, an indented one under itself; a short one stays', async () => {
  setColor(false);
  const long = 'The memory setup asks where your memory should live, then shows every change before it makes any.';
  const text = await captured(40, () => {
    say(long);
    say(`  • ${long}`);
    say('short');
  });
  const lines = text.trimEnd().split('\n');
  assert.ok(
    lines.every((l) => l.length <= 40),
    lines.join('\n'),
  );
  assert.ok(
    lines.every((l) => !/^\s+\S/.test(l) || l.startsWith('  ')),
    'continued lines keep the indent',
  );
  assert.ok(lines.filter((l) => l.startsWith('  ')).length >= 3, 'the list item runs on under itself');
  assert.equal(lines.at(-1), 'short');
  assert.equal(lines.join(' ').replace(/\s+/g, ' ').includes('before it makes any.'), true);
  // Without a terminal (a log, a pipe), lines are written whole.
  assert.equal(await captured(null, () => say(long)), `${long}\n`);
});

test("a list item's further lines start where its words do, whatever its mark and colour", () => {
  assert.deepEqual(wrapLine('  ✓ The protection is connected; your settings are backed up', 40), [
    '  ✓ The protection is connected; your',
    '    settings are backed up',
  ]);
  assert.deepEqual(wrapLine('    \u001B[36m2\u001B[39m  Show, and write it into the conversation', 34), [
    '    \u001B[36m2\u001B[39m  Show, and write it into',
    '       the conversation',
  ]);
  // An address stays in one piece, for the terminal to open.
  assert.deepEqual(wrapLine('What is new: https://github.com/example/example/releases', 30), ['What is new:', 'https://github.com/example/example/releases']);
  // A sentence that opens with a number is no list item.
  assert.deepEqual(wrapLine('3 files were written into the folder', 24), ['3 files were written', 'into the folder']);
});

test('a picture stands whole beside its lines, or is left out where they would have too little room', () => {
  const mo = ['  ▀▀▀▀▀▀  ', ' ▀ ▀▀▀▀ ▀ '];
  // No name of the product in them: the rename rehearsal changes its length, and with it where a line breaks.
  const lines = ['All of it is ready.', '  Start a new session: the mode strip shows above the prompt.', '  For the control center: open it'];
  const wide = beside(mo, lines, 100);
  assert.deepEqual(wide, [`${mo[0]}  ${lines[0]}`, `${mo[1]}  ${lines[1]}`, `${' '.repeat(12)}${lines[2]}`]);
  const narrow = beside(mo, lines, 50);
  assert.deepEqual(narrow, [
    `${mo[0]}  All of it is ready.`,
    `${mo[1]}    Start a new session: the mode strip`,
    `${' '.repeat(14)}shows above the prompt.`,
    `${' '.repeat(12)}${lines[2]}`,
  ]);
  const none = beside(mo, lines, 40);
  assert.ok(!none.join('').includes('▀') && none.every((l) => l.length <= 40), none.join('\n'));
  // More picture than lines: the picture is whole all the same.
  assert.equal(beside(mo, ['ok'], 80).length, 2);
});

test('without a terminal to answer from, nothing is a yes: not even a question whose Enter is yes', async () => {
  const stdin = process.stdin;
  const was = stdin.isTTY;
  Object.assign(stdin, { isTTY: false });
  try {
    assert.equal(await confirm('en', 'Install?', true), false);
    assert.equal(await typed('Type mode-code to confirm:', 'mode-code'), false);
    const io = terminalIO('en');
    assert.equal(await io.confirm('Sign in now?', true), false);
    assert.equal(await io.choose('Where?', ['a', 'b'], 1), 1, 'a pick takes what Enter takes');
    assert.equal(await io.ask('Folder?', '~/x'), '~/x');
  } finally {
    Object.assign(stdin, { isTTY: was });
  }
});

/** Runs `fn` with a terminal behind stdin that answers `lines` one by one; what was asked, as written. */
async function answered<T>(lines: string[], fn: () => Promise<T>): Promise<{ value: T; asked: string }> {
  const real = process.stdin;
  const fake = new PassThrough() as PassThrough & { isTTY?: boolean };
  fake.isTTY = true;
  Object.defineProperty(process, 'stdin', { value: fake, configurable: true });
  let asked = '';
  const out = process.stdout;
  const write = out.write;
  out.write = ((s: string | Uint8Array, ...rest: unknown[]) =>
    typeof s === 'string' ? ((asked += s), true) : (write as (...a: unknown[]) => boolean).call(out, s, ...rest)) as typeof out.write;
  // Each answer once the question before it is out: readline reads a line per question.
  let i = 0;
  const timer = setInterval(() => {
    if (i < lines.length && asked.split('\n').length + (asked.endsWith(' ') ? 1 : 0) > i) fake.write(`${lines[i++]}\n`);
  }, 5);
  try {
    return { value: await fn(), asked };
  } finally {
    clearInterval(timer);
    out.write = write;
    Object.defineProperty(process, 'stdin', { value: real, configurable: true });
  }
}

test("a yes or no asks again on any other word, takes the language's own letters, and Enter as the hint says", async () => {
  setColor(false);
  const again = await answered(['maybe', 'e'], () => confirm('tr', 'Kurulsun mu?', false));
  assert.equal(again.value, true);
  assert.equal(again.asked.split('Kurulsun mu? [e/h, Enter = hayır]').length - 1, 2, 'asked twice');
  assert.equal((await answered([''], () => confirm('en', 'Install?', false))).value, false);
  assert.equal((await answered([''], () => confirm('en', 'Install?', true))).value, true);
  assert.equal((await answered(['No'], () => confirm('en', 'Install?', true))).value, false);
  assert.equal((await answered(['hayır'], () => confirm('tr', 'Kurulsun mu?', true))).value, false);
  assert.equal((await answered(['mode-code'], () => typed('Type mode-code to confirm:', 'mode-code'))).value, true);
  assert.equal((await answered(['mode'], () => typed('Type mode-code to confirm:', 'mode-code'))).value, false);
  const io = terminalIO('en');
  const pick = await answered(['9', '2'], () => io.choose('Where?', ['here', 'there', 'both'], 2));
  assert.equal(pick.value, 1, 'a number out of range asks again');
  assert.match(pick.asked, /3 {2}both \(Enter\)\nChoose 1-3 \(Enter = 3\): /, 'the option Enter takes, marked and named');
  assert.equal((await answered([''], () => io.choose('Where?', ['here', 'there'], 1))).value, 1);
  assert.equal((await answered(['~/notes'], () => io.ask('Folder?', '~/x'))).value, '~/notes');
  assert.equal((await answered([''], () => io.ask('Folder?', '~/x'))).value, '~/x');
});

test("a setup's step is said with where it stands, in the person's language, and why it is skipped", async () => {
  setColor(false);
  const en = await captured(80, () => terminalIO('en').step!(2, 7, 'The tools it needs'));
  assert.equal(en, '\nStep 2 of 7 · The tools it needs\n');
  const tr = await captured(80, () => terminalIO('tr').step!(4, 7, "GitHub'daki depo", 'bu seçimde gerekmiyor'));
  assert.equal(tr, "\nAdım 4/7 · GitHub'daki depo · bu seçimde gerekmiyor\n");
});

test("an indented question keeps its options and prompt under it, an option's further lines under its words, and a note wraps under itself", async () => {
  setColor(true);
  try {
    const io = terminalIO('en');
    const pick = await answered([''], () => io.choose('  Show this summary?', ['Show\nRecommended. It costs none of your quota.', 'Do not show'], 0));
    // Styles stay inside the indent, so the plain text lines up whatever the colors.
    const plain = pick.asked.replace(/\u001B\[\d+m/g, '');
    assert.equal(
      plain,
      '  Show this summary?\n    1  Show (Enter)\n       Recommended. It costs none of your quota.\n    2  Do not show\n  Choose 1-2 (Enter = 1): ',
    );
    assert.match(pick.asked, /^ {2}\u001B\[1mShow this summary\?/, 'the question bold after its indent');
    const note = await captured(30, () => io.note!('  Once a day, one small file is downloaded from GitHub.'));
    assert.equal(note.replace(/\u001B\[\d+m/g, ''), '  Once a day, one small file\n  is downloaded from GitHub.\n');
    const yes = await answered(['e'], () => io.confirm('  Yeni sürüm çıkınca haber verilsin mi?', false));
    assert.match(yes.asked, /^ {2}\u001B\[1mYeni sürüm/);
  } finally {
    setColor(false);
  }
});

test('a question wider than the terminal is wrapped at its words, its hint in one piece on the last line', async () => {
  const out = process.stdout;
  const was = { isTTY: out.isTTY, columns: out.columns };
  Object.assign(out, { isTTY: true, columns: 40 });
  try {
    const { asked } = await answered(['y'], () => confirm('en', '  May Claude turn on the packs a project needs by itself?', false));
    assert.match(asked, / {2}May Claude turn on the packs a\n {2}project needs by itself\?\n(?:\u001B\[\w+)* {2}\[y\/n, Enter = no\] /);
  } finally {
    Object.assign(out, was);
  }
});
