/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi } from 'vitest';
import {
  runTerminalCleanupLifecycle,
  runTerminalEditorReturnLifecycle,
} from './terminalModeLifecycle.js';

describe('terminalModeLifecycle', () => {
  it('runs cleanup callbacks in the expected lifecycle order', async () => {
    const callOrder: string[] = [];

    const disableMouseEvents = vi.fn(() => {
      callOrder.push('disable-mouse');
    });
    const disconnectIde = vi.fn(async () => {
      callOrder.push('disconnect');
    });
    const fireSessionEndEvent = vi.fn(async () => {
      callOrder.push('session-end');
    });
    const killBackgroundTask = vi.fn(async (pid: number) => {
      callOrder.push(`kill:${pid}`);
    });

    await runTerminalCleanupLifecycle({
      backgroundTaskIds: [11, 22],
      disableMouseEvents,
      killBackgroundTask,
      disconnectIde,
      fireSessionEndEvent,
    });

    expect(callOrder).toEqual([
      'disable-mouse',
      'kill:11',
      'kill:22',
      'disconnect',
      'session-end',
    ]);
  });

  it('propagates a background task failure without continuing cleanup', async () => {
    const callOrder: string[] = [];

    const disableMouseEvents = vi.fn(() => {
      callOrder.push('disable-mouse');
    });
    const disconnectIde = vi.fn(async () => {
      callOrder.push('disconnect');
    });
    const fireSessionEndEvent = vi.fn(async () => {
      callOrder.push('session-end');
    });
    const killBackgroundTask = vi.fn(async (pid: number) => {
      if (pid === 11) {
        callOrder.push('kill:11');
        throw new Error('kill failed');
      }
      callOrder.push(`kill:${pid}`);
    });

    await expect(
      runTerminalCleanupLifecycle({
        backgroundTaskIds: [11, 22],
        disableMouseEvents,
        killBackgroundTask,
        disconnectIde,
        fireSessionEndEvent,
      }),
    ).rejects.toThrow('kill failed');

    expect(disconnectIde).not.toHaveBeenCalled();
    expect(fireSessionEndEvent).not.toHaveBeenCalled();
    expect(callOrder).toEqual(['disable-mouse', 'kill:11', 'kill:22']);
  });

  it('replays editor-return alternate-screen restoration when enabled', () => {
    const callOrder: string[] = [];

    runTerminalEditorReturnLifecycle({
      shouldReenterAlternateScreen: true,
      enterAlternateScreen: () => {
        callOrder.push('enter-alternate');
      },
      enableMouseEvents: () => {
        callOrder.push('enable-mouse');
      },
      disableLineWrapping: () => {
        callOrder.push('disable-line-wrap');
      },
      enableSupportedModes: () => {
        callOrder.push('enable-supported-modes');
      },
      refreshTerminalState: () => {
        callOrder.push('refresh-terminal');
      },
    });

    expect(callOrder).toEqual([
      'enter-alternate',
      'enable-mouse',
      'disable-line-wrap',
      'enable-supported-modes',
      'refresh-terminal',
    ]);
  });

  it('replays editor-return baseline path when alternate mode is not re-entered', () => {
    const callOrder: string[] = [];

    runTerminalEditorReturnLifecycle({
      shouldReenterAlternateScreen: false,
      enterAlternateScreen: () => {
        callOrder.push('enter-alternate');
      },
      enableMouseEvents: () => {
        callOrder.push('enable-mouse');
      },
      disableLineWrapping: () => {
        callOrder.push('disable-line-wrap');
      },
      enableSupportedModes: () => {
        callOrder.push('enable-supported-modes');
      },
      refreshTerminalState: () => {
        callOrder.push('refresh-terminal');
      },
    });

    expect(callOrder).toEqual(['enable-supported-modes', 'refresh-terminal']);
    expect(callOrder).not.toContain('enter-alternate');
    expect(callOrder).not.toContain('enable-mouse');
    expect(callOrder).not.toContain('disable-line-wrap');
  });
});
