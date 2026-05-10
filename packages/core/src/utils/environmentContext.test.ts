/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest';
import {
  getEnvironmentContext,
  getDirectoryContextString,
  type EnvironmentContextConfig,
  type EnvironmentDirectoryContextConfig,
} from './environmentContext.js';
import { getFolderStructure } from './getFolderStructure.js';

vi.mock('./getFolderStructure.js', () => ({
  getFolderStructure: vi.fn(),
}));

describe('getDirectoryContextString', () => {
  let mockConfig: EnvironmentDirectoryContextConfig;

  beforeEach(() => {
    mockConfig = {
      getWorkspaceContext: vi.fn().mockReturnValue({
        getDirectories: vi.fn().mockReturnValue(['/test/dir']),
      }),
      getFileService: vi.fn(),
    };
    vi.mocked(getFolderStructure).mockResolvedValue('Mock Folder Structure');
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should return context string for a single directory', async () => {
    const contextString = await getDirectoryContextString(mockConfig);
    expect(contextString).toContain('- **Workspace Directories:**');
    expect(contextString).toContain('  - /test/dir');
    expect(contextString).toContain(
      '- **Directory Structure:**\n\nMock Folder Structure',
    );
  });

  it('should return context string for multiple directories', async () => {
    (
      vi.mocked(mockConfig.getWorkspaceContext)().getDirectories as Mock
    ).mockReturnValue(['/test/dir1', '/test/dir2']);
    vi.mocked(getFolderStructure)
      .mockResolvedValueOnce('Structure 1')
      .mockResolvedValueOnce('Structure 2');

    const contextString = await getDirectoryContextString(mockConfig);
    expect(contextString).toContain('- **Workspace Directories:**');
    expect(contextString).toContain('  - /test/dir1');
    expect(contextString).toContain('  - /test/dir2');
    expect(contextString).toContain(
      '- **Directory Structure:**\n\nStructure 1\nStructure 2',
    );
  });

  it('should return both headings when there are no workspace directories', async () => {
    (
      vi.mocked(mockConfig.getWorkspaceContext)().getDirectories as Mock
    ).mockReturnValue([]);

    const contextString = await getDirectoryContextString(mockConfig);

    expect(contextString).toBe(
      '- **Workspace Directories:**\n\n- **Directory Structure:**\n\n',
    );
    expect(getFolderStructure).not.toHaveBeenCalled();
  });
});

describe('getEnvironmentContext', () => {
  let mockConfig: EnvironmentContextConfig;

  beforeEach(() => {
    mockConfig = {
      getWorkspaceContext: vi.fn().mockReturnValue({
        getDirectories: vi.fn().mockReturnValue(['/test/dir']),
      }),
      getFileService: vi.fn(),
      getIncludeDirectoryTree: vi.fn().mockReturnValue(true),
      getEnvironmentMemory: vi.fn().mockReturnValue('Mock Environment Memory'),
      isJitContextEnabled: vi.fn().mockReturnValue(false),
      getSessionMemory: vi.fn().mockReturnValue('Mock Session Memory'),
      storage: {
        getProjectTempDir: vi.fn().mockReturnValue('/tmp/project-temp'),
      },
    };

    vi.mocked(getFolderStructure).mockResolvedValue('Mock Folder Structure');
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should return basic environment context for a single directory', async () => {
    const parts = await getEnvironmentContext(mockConfig);

    expect(parts.length).toBe(1);
    const context = parts[0].text;

    expect(context).toContain('<session_context>');
    expect(context).toContain('- **Workspace Directories:**');
    expect(context).toContain('  - /test/dir');
    expect(context).toContain(
      '- **Directory Structure:**\n\nMock Folder Structure',
    );
    expect(context).toContain('Mock Environment Memory');
    expect(context).toContain('</session_context>');
    expect(getFolderStructure).toHaveBeenCalledWith('/test/dir', {
      fileService: undefined,
    });
  });

  it('should return basic environment context for multiple directories', async () => {
    (
      vi.mocked(mockConfig.getWorkspaceContext)().getDirectories as Mock
    ).mockReturnValue(['/test/dir1', '/test/dir2']);
    vi.mocked(getFolderStructure)
      .mockResolvedValueOnce('Structure 1')
      .mockResolvedValueOnce('Structure 2');

    const parts = await getEnvironmentContext(mockConfig);

    expect(parts.length).toBe(1);
    const context = parts[0].text;

    expect(context).toContain('<session_context>');
    expect(context).toContain('- **Workspace Directories:**');
    expect(context).toContain('  - /test/dir1');
    expect(context).toContain('  - /test/dir2');
    expect(context).toContain(
      '- **Directory Structure:**\n\nStructure 1\nStructure 2',
    );
    expect(context).toContain('</session_context>');
    expect(getFolderStructure).toHaveBeenCalledTimes(2);
  });

  it('should omit directory structure when getIncludeDirectoryTree is false', async () => {
    vi.mocked(mockConfig.getIncludeDirectoryTree).mockReturnValue(false);

    const parts = await getEnvironmentContext(mockConfig);

    expect(parts.length).toBe(1);
    const context = parts[0].text;

    expect(context).toContain('<session_context>');
    expect(context).not.toContain('Directory Structure:');
    expect(context).not.toContain('Mock Folder Structure');
    expect(context).toContain('Mock Environment Memory');
    expect(context).toContain('</session_context>');
    expect(getFolderStructure).not.toHaveBeenCalled();
  });

  it('should use session memory instead of environment memory when JIT context is enabled', async () => {
    vi.mocked(mockConfig.isJitContextEnabled).mockReturnValue(true);
    vi.mocked(mockConfig.getSessionMemory).mockReturnValue(
      '\n<loaded_context>\n<extension_context>\nExt Memory\n</extension_context>\n<project_context>\nProj Memory\n</project_context>\n</loaded_context>',
    );

    const parts = await getEnvironmentContext(mockConfig);

    const context = parts[0].text;
    expect(context).not.toContain('Mock Environment Memory');
    expect(mockConfig.getEnvironmentMemory).not.toHaveBeenCalled();
    expect(context).toContain('<loaded_context>');
    expect(context).toContain('<extension_context>');
    expect(context).toContain('Ext Memory');
    expect(context).toContain('<project_context>');
    expect(context).toContain('Proj Memory');
    expect(context).toContain('</loaded_context>');
  });

  it('should include environment memory when JIT context is disabled', async () => {
    vi.mocked(mockConfig.isJitContextEnabled).mockReturnValue(false);

    const parts = await getEnvironmentContext(mockConfig);

    const context = parts[0].text;
    expect(context).toContain('Mock Environment Memory');
  });
});
