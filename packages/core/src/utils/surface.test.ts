/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { detectIdeFromEnv } from '../ide/detect-ide.js';
import { SURFACE_NOT_SET, determineSurface } from './surface.js';

vi.mock('../ide/detect-ide.js', () => ({
  detectIdeFromEnv: vi.fn(),
}));

describe('determineSurface', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
  });

  it('prefers GEMINI_CLI_SURFACE over SURFACE and IDE detection', () => {
    vi.stubEnv('GEMINI_CLI_SURFACE', 'enterprise-shell');
    vi.stubEnv('SURFACE', 'legacy-shell');

    expect(determineSurface()).toBe('enterprise-shell');
    expect(detectIdeFromEnv).not.toHaveBeenCalled();
  });

  it('uses SURFACE when GEMINI_CLI_SURFACE is not set', () => {
    vi.stubEnv('SURFACE', 'legacy-shell');

    expect(determineSurface()).toBe('legacy-shell');
    expect(detectIdeFromEnv).not.toHaveBeenCalled();
  });

  it('returns the detected IDE name when it is not vscode', () => {
    vi.mocked(detectIdeFromEnv).mockReturnValue({ name: 'cursor' } as never);

    expect(determineSurface()).toBe('cursor');
  });

  it('accepts vscode when TERM_PROGRAM confirms it', () => {
    vi.mocked(detectIdeFromEnv).mockReturnValue({ name: 'vscode' } as never);
    vi.stubEnv('TERM_PROGRAM', 'vscode');

    expect(determineSurface()).toBe('vscode');
  });

  it('falls back to GitHub when vscode is unconfirmed but GITHUB_SHA is set', () => {
    vi.mocked(detectIdeFromEnv).mockReturnValue({ name: 'vscode' } as never);
    vi.stubEnv('GITHUB_SHA', 'abc123');

    expect(determineSurface()).toBe('GitHub');
  });

  it('falls back to terminal when vscode is unconfirmed outside GitHub Actions', () => {
    vi.mocked(detectIdeFromEnv).mockReturnValue({ name: 'vscode' } as never);

    expect(determineSurface()).toBe(SURFACE_NOT_SET);
  });
});
