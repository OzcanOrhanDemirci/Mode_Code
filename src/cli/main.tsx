// SPDX-License-Identifier: Apache-2.0
/**
 * Entry point of the `mode-code` command. With no command in a terminal it opens the control center;
 * piped or in CI it prints the status instead, so it never hangs waiting for keys that will not come.
 */
import { APP_NAME, APP_VERSION, CLI_NAME } from '../core/app.js';
import { tIn } from '../core/i18n/index.js';
import { appContext } from '../app/context.js';
import { noProgramsFromWorkingFolder } from '../node/env.js';
import { parseArgs, flag, nearest } from './args.js';
import { setColor } from './style.js';
import {
  cmdBelt,
  cmdConfig,
  cmdInstall,
  cmdQuota,
  cmdSecrets,
  cmdSessions,
  cmdStatus,
  cmdTokens,
  cmdReport,
  cmdTemplate,
  cmdTry,
  cmdUninstall,
  helpText,
  cmdFlow,
} from './commands.js';
import { runControlCenter } from '../tui/run.js';
import { cmdDoctor } from './doctor.js';
import { cmdMemory, cmdMorning } from './memory.js';
import { cmdSync } from './sync.js';
import { cmdUpdate } from './update.js';
import { cmdTrust } from './trust.js';
import { cmdNet } from './net.js';
import { cmdPacks } from './packs.js';
import { cmdSkills } from './skills.js';
import { cmdMeasure } from './measure.js';

const MIN_NODE = [22, 13];

/** The commands `main` knows, for the nearest ones to a typo. */
const COMMANDS = [
  'open',
  'status',
  'doctor',
  'install',
  'try',
  'uninstall',
  'quota',
  'tokens',
  'measure',
  'template',
  'report',
  'sessions',
  'flow',
  'memory',
  'morning',
  'sync',
  'belt',
  'secrets',
  'config',
  'update',
  'trust',
  'net',
  'packs',
  'skills',
  'version',
  'help',
];

async function main(argv: string[]): Promise<number> {
  noProgramsFromWorkingFolder();
  const [major = 0, minor = 0] = process.versions.node.split('.').map((x) => parseInt(x, 10));
  if (major < MIN_NODE[0]! || (major === MIN_NODE[0] && minor < MIN_NODE[1]!)) {
    process.stderr.write(`${APP_NAME} needs Node.js ${MIN_NODE.join('.')} or newer; this is ${process.versions.node}.\n`);
    return 1;
  }
  const a = parseArgs(argv);
  if (flag(a, 'no-color', 'plain')) setColor(false);
  const [cmd, ...rest] = a.positionals;
  // How the control center draws: plain marks, no colour, no mouse.
  const center = { plain: flag(a, 'plain'), noColor: flag(a, 'no-color'), mouse: !flag(a, 'no-mouse') };
  const sub = { ...a, positionals: rest };
  if (flag(a, 'version', 'v') && !cmd) {
    process.stdout.write(`${APP_VERSION}\n`);
    return 0;
  }
  // `help install` and `install --help`: that command's lines; `help` alone: every command.
  if (flag(a, 'help', 'h') || cmd === 'help') {
    process.stdout.write(helpText(appContext().lang, cmd === 'help' ? rest[0] : cmd) + '\n');
    return 0;
  }
  switch (cmd) {
    case undefined:
      if (process.stdout.isTTY && process.stdin.isTTY) return runControlCenter({ address: null, ...center });
      return cmdStatus(sub);
    case 'open':
      if (!process.stdout.isTTY || !process.stdin.isTTY) {
        process.stderr.write(tIn(appContext().lang, 'tui.needsTerminal') + '\n');
        return 2;
      }
      return runControlCenter({ address: rest[0] ?? null, ...center });
    case 'status':
      return cmdStatus(sub);
    case 'doctor':
      return cmdDoctor(sub);
    case 'install':
      return cmdInstall(sub);
    case 'try':
      return cmdTry(sub);
    case 'uninstall':
      return cmdUninstall(sub);
    case 'quota':
      return cmdQuota(sub);
    case 'tokens':
      return cmdTokens(sub);
    case 'measure':
      return cmdMeasure(sub);
    case 'template':
    case 'templates':
      return cmdTemplate(sub);
    case 'report':
      return cmdReport(sub);
    case 'sessions':
      return cmdSessions(sub);
    case 'flow':
    case 'flows':
      return cmdFlow(sub);
    case 'memory':
      return cmdMemory(sub);
    case 'morning':
      return cmdMorning(sub);
    case 'sync':
      return cmdSync(sub);
    case 'belt':
      return cmdBelt(sub);
    case 'secrets':
      return cmdSecrets(sub);
    case 'config':
      return cmdConfig(sub);
    case 'update':
      return cmdUpdate(sub);
    case 'trust':
      return cmdTrust(sub);
    case 'net':
      return cmdNet(sub);
    case 'packs':
      return cmdPacks(sub);
    case 'skills':
      return cmdSkills(sub);
    case 'version':
      process.stdout.write(`${APP_VERSION}\n`);
      return 0;
    default: {
      // A typo gets the nearest commands, and where every command is.
      const lang = appContext().lang;
      const near = nearest(cmd, COMMANDS);
      const said = near.length ? tIn(lang, 'cli.didYouMean', { names: near.join(', ') }) : '';
      process.stderr.write(tIn(lang, 'cli.unknownCommand', { cmd, near: said, help: `${CLI_NAME} --help` }) + '\n');
      return 2;
    }
  }
}

// `mode-code status | head`: the reader has what it wanted and closed the pipe. That is an end, not a failure.
process.stdout.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EPIPE') process.exit(0);
  throw err;
});

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (err: unknown) => {
    process.stderr.write(`${APP_NAME}: ${(err as Error)?.stack ?? String(err)}\n`);
    process.exitCode = 1;
  },
);
