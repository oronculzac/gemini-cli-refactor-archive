/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  createTerminalEventFixture,
  type ReplayResult,
  type ResizeSnapshot,
} from './terminalEventFixture.js';

describe('terminalEventFixture', () => {
  it('replays terminal events in deterministic order', () => {
    const fixture = createTerminalEventFixture({
      id: 'ordered-events',
      screenReaderMode: false,
      useAlternateBuffer: true,
      description: 'keeps exact event ordering for replay',
    })
      .addInput('a')
      .addResize(120, 40)
      .addSuspend()
      .addResume()
      .addInput('\u001b', true)
      .addCleanup('cleanup-on-exit');

    const callOrder: string[] = [];
    const result = fixture.replay({
      input: (event) => callOrder.push(`input:${event.data}`),
      resize: (event) =>
        callOrder.push(`resize:${event.columns}x${event.rows}`),
      suspend: () => callOrder.push('suspend'),
      resume: () => callOrder.push('resume'),
      cleanup: (event) => callOrder.push(`cleanup:${event.marker}`),
    });

    expect(fixture.recordedEvents).toHaveLength(6);
    expect(result.orderedEventTypes).toEqual([
      'input',
      'resize',
      'suspend',
      'resume',
      'input',
      'cleanup',
    ]);
    expect(callOrder).toEqual([
      'input:a',
      'resize:120x40',
      'suspend',
      'resume',
      'input:\u001b',
      'cleanup:cleanup-on-exit',
    ]);
  });

  it('captures resize snapshots in sequence with stable ordering', () => {
    const fixture = createTerminalEventFixture({
      id: 'resize-events',
      screenReaderMode: false,
      useAlternateBuffer: true,
    })
      .addResize(80, 24)
      .addResize(120, 30)
      .addResize(100, 40);

    const expected: ResizeSnapshot[] = [
      { index: 0, columns: 80, rows: 24 },
      { index: 1, columns: 120, rows: 30 },
      { index: 2, columns: 100, rows: 40 },
    ];

    expect(fixture.resizeSnapshots).toEqual(expected);
  });

  it('tracks suspend/resume markers for assertion before replay', () => {
    const fixture = createTerminalEventFixture({
      id: 'suspend-resume',
      screenReaderMode: true,
      useAlternateBuffer: false,
    })
      .addSuspend()
      .addInput('a')
      .addResume()
      .addSuspend()
      .addResume();

    expect(fixture.suspendResumeSequence).toEqual([
      'suspend',
      'resume',
      'suspend',
      'resume',
    ]);

    const replayed: ReplayResult = fixture.replay({
      input: () => undefined,
      suspend: () => undefined,
      resume: () => undefined,
    });

    expect(replayed.suspendResumeSequence).toEqual([
      'suspend',
      'resume',
      'suspend',
      'resume',
    ]);
  });

  it('records cleanup markers for follow-up assertion', () => {
    const fixture = createTerminalEventFixture({
      id: 'cleanup-markers',
      screenReaderMode: false,
      useAlternateBuffer: false,
    })
      .addCleanup('pre-setup')
      .addCleanup('post-editor-close')
      .addInput('x')
      .addCleanup('post-resume');

    const cleanupCalls: string[] = [];
    fixture.replay({
      cleanup: (event) => cleanupCalls.push(event.marker),
    });

    expect(fixture.cleanupMarkers).toEqual([
      'pre-setup',
      'post-editor-close',
      'post-resume',
    ]);
    expect(cleanupCalls).toEqual([
      'pre-setup',
      'post-editor-close',
      'post-resume',
    ]);
  });
});
