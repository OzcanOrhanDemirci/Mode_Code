// SPDX-License-Identifier: Apache-2.0
/**
 * The tests that play a Windows machine (paths such as C:/Users/ada/.mode-code). From Claude Code 2.1.354 on its
 * file system refuses a path with a colon on Linux and macOS, so the plugin cannot write there and these tests have
 * nothing true to say: they run on a Windows host, and scripts/test-mod.mjs says how many it left out elsewhere.
 */
import { test } from 'claude-code/testing';

/** Whether the machine under the engine is Windows. scripts/test-mod.mjs writes this line for the machine it runs on. */
const WINDOWS_HOST: boolean = true;

export const testAsWindows: typeof test = WINDOWS_HOST ? test : ((() => undefined) as unknown as typeof test);
