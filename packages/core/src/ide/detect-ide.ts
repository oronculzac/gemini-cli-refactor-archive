/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export const IDE_DEFINITIONS = {
  devin: { name: 'devin', displayName: 'Devin' },
  replit: { name: 'replit', displayName: 'Replit' },
  cursor: { name: 'cursor', displayName: 'Cursor' },
  cloudshell: { name: 'cloudshell', displayName: 'Cloud Shell' },
  codespaces: { name: 'codespaces', displayName: 'GitHub Codespaces' },
  firebasestudio: { name: 'firebasestudio', displayName: 'Firebase Studio' },
  trae: { name: 'trae', displayName: 'Trae' },
  vscode: { name: 'vscode', displayName: 'VS Code' },
  vscodefork: { name: 'vscodefork', displayName: 'IDE' },
  positron: { name: 'positron', displayName: 'Positron' },
  antigravity: { name: 'antigravity', displayName: 'Antigravity' },
  sublimetext: { name: 'sublimetext', displayName: 'Sublime Text' },
  jetbrains: { name: 'jetbrains', displayName: 'JetBrains IDE' },
  intellijidea: { name: 'intellijidea', displayName: 'IntelliJ IDEA' },
  webstorm: { name: 'webstorm', displayName: 'WebStorm' },
  pycharm: { name: 'pycharm', displayName: 'PyCharm' },
  goland: { name: 'goland', displayName: 'GoLand' },
  androidstudio: { name: 'androidstudio', displayName: 'Android Studio' },
  clion: { name: 'clion', displayName: 'CLion' },
  rustrover: { name: 'rustrover', displayName: 'RustRover' },
  datagrip: { name: 'datagrip', displayName: 'DataGrip' },
  phpstorm: { name: 'phpstorm', displayName: 'PhpStorm' },
  zed: { name: 'zed', displayName: 'Zed' },
  xcode: { name: 'xcode', displayName: 'XCode' },
} as const;

export interface IdeInfo {
  name: string;
  displayName: string;
}

export function isCloudShell(): boolean {
  return !!(process.env['EDITOR_IN_CLOUD_SHELL'] || process.env['CLOUD_SHELL']);
}

function isJetBrains(): boolean {
  return !!process.env['TERMINAL_EMULATOR']
    ?.toLowerCase()
    .includes('jetbrains');
}

const IDE_ENV_DETECTORS: ReadonlyArray<readonly [() => boolean, IdeInfo]> = [
  [() => !!process.env['ANTIGRAVITY_CLI_ALIAS'], IDE_DEFINITIONS.antigravity],
  [() => !!process.env['__COG_BASHRC_SOURCED'], IDE_DEFINITIONS.devin],
  [() => !!process.env['REPLIT_USER'], IDE_DEFINITIONS.replit],
  [() => !!process.env['CURSOR_TRACE_ID'], IDE_DEFINITIONS.cursor],
  [() => !!process.env['CODESPACES'], IDE_DEFINITIONS.codespaces],
  [() => isCloudShell(), IDE_DEFINITIONS.cloudshell],
  [() => process.env['TERM_PRODUCT'] === 'Trae', IDE_DEFINITIONS.trae],
  [() => !!process.env['MONOSPACE_ENV'], IDE_DEFINITIONS.firebasestudio],
  [() => process.env['POSITRON'] === '1', IDE_DEFINITIONS.positron],
  [
    () => process.env['TERM_PROGRAM'] === 'sublime',
    IDE_DEFINITIONS.sublimetext,
  ],
  [
    () =>
      !!process.env['ZED_SESSION_ID'] || process.env['TERM_PROGRAM'] === 'Zed',
    IDE_DEFINITIONS.zed,
  ],
  [() => !!process.env['XCODE_VERSION_ACTUAL'], IDE_DEFINITIONS.xcode],
  [() => isJetBrains(), IDE_DEFINITIONS.jetbrains],
] as const;

function getSupportedIdeHost(): {
  isJetBrainsHost: boolean;
  isSupported: boolean;
} {
  const isJetBrainsHost = isJetBrains();
  return {
    isJetBrainsHost,
    isSupported:
      process.env['TERM_PROGRAM'] === 'vscode' ||
      process.env['TERM_PROGRAM'] === 'sublime' ||
      process.env['TERM_PROGRAM'] === 'Zed' ||
      !!process.env['ZED_SESSION_ID'] ||
      !!process.env['XCODE_VERSION_ACTUAL'] ||
      isJetBrainsHost,
  };
}

export function detectIdeFromEnv(): IdeInfo {
  for (const [matches, ide] of IDE_ENV_DETECTORS) {
    if (matches()) {
      return ide;
    }
  }

  return IDE_DEFINITIONS.vscode;
}

function verifyVSCode(
  ide: IdeInfo,
  ideProcessInfo: {
    pid: number;
    command: string;
  },
): IdeInfo {
  if (ide.name !== IDE_DEFINITIONS.vscode.name) {
    return ide;
  }
  if (
    !ideProcessInfo.command ||
    ideProcessInfo.command.toLowerCase().includes('code')
  ) {
    return IDE_DEFINITIONS.vscode;
  }
  return IDE_DEFINITIONS.vscodefork;
}

function verifyJetBrains(
  ide: IdeInfo,
  ideProcessInfo: {
    pid: number;
    command: string;
  },
): IdeInfo {
  if (ide.name !== IDE_DEFINITIONS.jetbrains.name || !ideProcessInfo.command) {
    return ide;
  }

  const command = ideProcessInfo.command.toLowerCase();
  const jetbrainsProducts: Array<[string, IdeInfo]> = [
    ['idea', IDE_DEFINITIONS.intellijidea],
    ['webstorm', IDE_DEFINITIONS.webstorm],
    ['pycharm', IDE_DEFINITIONS.pycharm],
    ['goland', IDE_DEFINITIONS.goland],
    ['studio', IDE_DEFINITIONS.androidstudio],
    ['clion', IDE_DEFINITIONS.clion],
    ['rustrover', IDE_DEFINITIONS.rustrover],
    ['datagrip', IDE_DEFINITIONS.datagrip],
    ['phpstorm', IDE_DEFINITIONS.phpstorm],
  ];

  for (const [product, ideInfo] of jetbrainsProducts) {
    if (command.includes(product)) {
      return ideInfo;
    }
  }

  return ide;
}

export function detectIde(
  ideProcessInfo: {
    pid: number;
    command: string;
  },
  ideInfoFromFile?: { name?: string; displayName?: string },
): IdeInfo | undefined {
  if (ideInfoFromFile?.name && ideInfoFromFile.displayName) {
    return {
      name: ideInfoFromFile.name,
      displayName: ideInfoFromFile.displayName,
    };
  }

  const { isJetBrainsHost, isSupported } = getSupportedIdeHost();

  // Only VS Code, Sublime Text, JetBrains, Zed, and XCode integrations are currently supported.
  if (!isSupported) {
    return undefined;
  }

  const ide = detectIdeFromEnv();
  return isJetBrainsHost
    ? verifyJetBrains(ide, ideProcessInfo)
    : verifyVSCode(ide, ideProcessInfo);
}
