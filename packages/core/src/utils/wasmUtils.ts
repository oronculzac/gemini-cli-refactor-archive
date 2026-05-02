/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fsPromises from 'node:fs/promises';
import { createRequire as createModuleRequire } from 'node:module';

const requireModule = createModuleRequire(import.meta.url);

/**
 * Reads a WASM binary from disk using node's require mechanism to resolve the path.
 * @param specifier The module specifier or path to the WASM file.
 * @returns A Uint8Array containing the WASM binary data.
 */
export async function readWasmBinaryFromDisk(
  specifier: string,
): Promise<Uint8Array> {
  const resolvedPath = requireModule.resolve(specifier);
  const buffer = await fsPromises.readFile(resolvedPath);
  return new Uint8Array(buffer);
}

/**
 * Loads a WASM binary, attempting a dynamic import first and falling back to disk read.
 * @param dynamicImport A function that performs the dynamic import of the WASM module.
 * @param fallbackSpecifier The specifier to use if the dynamic import fails or doesn't provide the expected export.
 * @returns A Uint8Array containing the WASM binary data.
 */
export async function loadWasmBinary(
  dynamicImport: () => Promise<{ default: Uint8Array }>,
  fallbackSpecifier: string,
): Promise<Uint8Array> {
  try {
    const module = await dynamicImport();
    if (module?.default instanceof Uint8Array) {
      return module.default;
    }
  } catch (error) {
    try {
      return await readWasmBinaryFromDisk(fallbackSpecifier);
    } catch {
      throw error;
    }
  }

  try {
    return await readWasmBinaryFromDisk(fallbackSpecifier);
  } catch (error) {
    throw new Error('WASM binary module did not provide a Uint8Array export', {
      cause: error,
    });
  }
}
