// SPDX-License-Identifier: Apache-2.0
/**
 * How the command line asks (docs/design.md, Command line and setup): one way for every question, in every command
 * and every setup. A yes or no names what Enter answers ("[y/n, Enter = no]", in the person's language) and asks
 * again on any other word; whatever installs or runs a program of another maker, or opens a browser, answers no to
 * Enter. A pick marks the option Enter takes. A setup says where it is ("Step 2 of 7 · The tools it needs"), a step
 * a choice made unneeded included. Prose is wrapped to the terminal's width at word boundaries.
 */
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import type { SetupIO } from '../app/memory-setup.js';
import { tIn, type Lang, type MessageKey } from '../core/i18n/index.js';
import { wrapText } from '../core/ux/text.js';
import { textWidth } from '../node/width.js';
import { bold, cyan, dim } from './style.js';

/** The columns the terminal shows, or a wide default when output is no terminal (a log keeps whole lines). */
export function columns(): number {
  return process.stdout.isTTY && process.stdout.columns ? process.stdout.columns : 200;
}

/** What a line opens with and its further lines run on under: its indent, and a list's mark or number, coloured or not. */
const LEAD = /^(?:\u001B\[[\d;]*m| )*(?:(?:[✓✗+•!-](?:\u001B\[[\d;]*m)*|\d{1,2}(?:\u001B\[[\d;]*m)* ) +)?/;

const ADDRESS = /^(?:\u001B\[[\d;]*m)*https?:\/\/\S+$/;

/**
 * One line laid out for `cols` columns: whole where it fits, else wrapped at word boundaries, each further line
 * starting where the first one's words do. Colour codes take no columns (textWidth), and a colour that spans a break
 * goes on, as the terminal keeps it.
 */
export function wrapLine(line: string, cols: number): string[] {
  if (textWidth(line) <= cols) return [line];
  const lead = LEAD.exec(line)![0];
  const hang = textWidth(lead);
  const room = Math.max(20, cols - hang - 1);
  // An address longer than the line goes out whole: cut by us, it could no longer be opened or copied.
  const measure = (s: string) => (ADDRESS.test(s) ? Math.min(room, textWidth(s)) : textWidth(s));
  return wrapText(line.slice(lead.length), room, measure).map((l, i) => (i ? ' '.repeat(hang) : lead) + l);
}

/** Text said to the person, wrapped to the terminal's width (wrapLine). */
export function say(s = ''): void {
  const cols = columns();
  process.stdout.write(
    s
      .split('\n')
      .flatMap((line) => wrapLine(line, cols))
      .join('\n') + '\n',
  );
}

/** Lines beside a small picture, or alone where the terminal leaves them too little room: the picture is never broken. */
export function beside(picture: readonly string[], lines: readonly string[], cols: number): string[] {
  const left = picture[0] ? textWidth(picture[0]) + 2 : 0;
  const drawn = left > 0 && cols - left >= 32;
  const text = lines.flatMap((l) => wrapLine(l, drawn ? cols - left : cols));
  if (!drawn) return text;
  return Array.from({ length: Math.max(picture.length, text.length) }, (_, i) =>
    `${picture[i] !== undefined ? `${picture[i]}  ` : ' '.repeat(left)}${text[i] ?? ''}`.trimEnd(),
  );
}

// A question's hint stays in one piece where it wraps: its spaces are this while the line is laid out.
const JOINED = '\uE000';
const inOnePiece = (s: string) => s.replaceAll(' ', JOINED);

/**
 * Reads one line from the person, or null when there is no terminal to ask. A question wider than the terminal is
 * wrapped as any line is; the answer is typed after its last line.
 */
async function line(question: string): Promise<string | null> {
  if (!process.stdin.isTTY) return null;
  // "- = none" (what to type, and what it means) stays in one piece too.
  const rows = wrapLine(question.trimEnd().replaceAll(' - = ', ` ${inOnePiece('- = ')}`), columns() - 2).map((l) => l.replaceAll(JOINED, ' '));
  const last = `${rows.pop()!} `;
  for (const l of rows) process.stdout.write(l + '\n');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(last)).trim();
  } finally {
    rl.close();
  }
}

/** Yes or no: Enter answers `def`, the hint says which; another word asks again. Without a terminal, `def` is never yes. */
export async function confirm(lang: Lang, question: string, def: boolean): Promise<boolean> {
  const T = (k: MessageKey) => tIn(lang, k);
  for (;;) {
    const a = await line(`${question} ${dim(inOnePiece(T(def ? 'mcli.yes' : 'mcli.no')))} `);
    if (a === null) return false;
    if (a === '') return def;
    if (/^(?:y|yes|e|evet)$/i.test(a)) return true;
    if (/^(?:n|no|h|hayir|hayır)$/i.test(a)) return false;
  }
}

/** The exact word, typed (what cannot be undone: removing everything); anything else is no. */
export async function typed(question: string, word: string): Promise<boolean> {
  return (await line(`${question} `)) === word;
}

/** A styled line that keeps its indent outside the style, so `say` still wraps it under itself. */
function styled(style: (s: string) => string, s: string): string {
  const indent = /^ */.exec(s)![0];
  return indent + style(s.slice(indent.length));
}

/** The setup's questions, asked in this terminal (src/app/memory-setup.ts, src/app/sync-setup.ts, src/cli/install-ask.ts). */
export function terminalIO(lang: Lang): SetupIO {
  const T = (k: MessageKey, p?: Record<string, string | number>) => tIn(lang, k, p);
  return {
    say,
    note: (text) => say(styled(dim, text)),
    async choose(question, options, def) {
      // The options and the prompt keep the question's indent; an option's further lines explain it, under its words.
      const indent = /^ */.exec(question)![0];
      say(styled(bold, question));
      options.forEach((o, i) => {
        const [label, ...about] = o.split('\n');
        say(`${indent}  ${cyan(String(i + 1))}  ${label}${i === def ? dim(` (${T('mcli.default')})`) : ''}`);
        for (const l of about) say(`${indent}     ${dim(l)}`);
      });
      for (;;) {
        // The prompt names the option Enter takes: the one marked above, not always the first.
        const a = await line(`${indent}${T('mcli.pick', { n: options.length, def: def + 1 })} `);
        if (a === null || a === '') return def;
        const n = parseInt(a, 10);
        if (n >= 1 && n <= options.length) return n - 1;
      }
    },
    async ask(question, def) {
      const a = await line(`${styled(bold, question)}${def ? dim(` [${def}]`) : ''}: `);
      return a === null || a === '' ? def : a;
    },
    confirm: (question, def) => confirm(lang, styled(bold, question), def),
    async interactive(argv) {
      say(dim(`$ ${argv.join(' ')}`));
      const r = spawnSync(argv[0]!, argv.slice(1), { stdio: 'inherit', windowsHide: false });
      return r.status ?? 1;
    },
    step(n, of, title, skipped) {
      say();
      say(bold(`${T('mcli.step', { n, of })} · ${title}`) + (skipped ? dim(` · ${skipped}`) : ''));
    },
  };
}
