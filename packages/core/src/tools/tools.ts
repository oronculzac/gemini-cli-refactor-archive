/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { FunctionDeclaration } from '@google/genai';
import {
  Kind,
  MUTATOR_KINDS,
  READ_ONLY_KINDS,
  type ToolLocation,
} from '../protocol/tool-contracts.js';
import type { ToolLiveOutput, ToolResult } from '../protocol/tool-results.js';
import type {
  AnyDeclarativeTool as ProtocolAnyDeclarativeTool,
  ToolBuilder as ProtocolToolBuilder,
} from '../protocol/tool-declarative-contract.js';
import { addWaitForPreviousParameter } from './schema-augmentation.js';
import { validateDeclarativeToolParams } from './schema-validation.js';
import {
  buildExecutionFailedResult,
  buildInvalidToolParamsResult,
} from './tool-error-results.js';
import { buildDeclarativeToolJson } from './tool-serialization.js';
import {
  type ExecuteOptions,
  type ToolInvocation,
  type ToolInvocationMessageBus,
} from './base-tool-invocation.js';
export {
  BaseToolInvocation,
  type AnyToolInvocation,
  type ExecuteOptions,
  type ToolInvocation,
} from './base-tool-invocation.js';
export {
  hasSummary,
  isFileDiff,
  isGrepResult,
  isListResult,
  isReadManyFilesResult,
  isStructuredToolResult,
} from '../protocol/tool-results.js';
export { Kind, MUTATOR_KINDS, READ_ONLY_KINDS };
export type {
  DiffStat,
  FileDiff,
  GrepResult,
  ListDirectoryResult,
  ReadManyFilesResult,
  StructuredToolResult,
  Todo,
  TodoList,
  TodoStatus,
  ToolLiveOutput,
  ToolResult,
  ToolResultDisplay,
} from '../protocol/tool-results.js';

/**
 * A type alias for a tool invocation where the specific parameter and result types are not known.
 */

export type ToolBuilder<
  TParams extends object,
  TResult extends ToolResult,
> = ProtocolToolBuilder<TParams, TResult>;

/**
 * New base class for tools that separates validation from execution.
 * New tools should extend this class.
 */
export abstract class DeclarativeTool<
  TParams extends object,
  TResult extends ToolResult,
> implements ToolBuilder<TParams, TResult>
{
  constructor(
    readonly name: string,
    readonly displayName: string,
    readonly description: string,
    readonly kind: Kind,
    readonly parameterSchema: unknown,
    readonly messageBus: ToolInvocationMessageBus,
    readonly isOutputMarkdown: boolean = true,
    readonly canUpdateOutput: boolean = false,
    readonly extensionName?: string,
    readonly extensionId?: string,
  ) {}

  clone(messageBus?: ToolInvocationMessageBus): this {
    // Note: we cannot use structuredClone() here because it does not preserve
    // prototype chains or handle non-serializable properties (like functions).
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    const cloned = Object.assign(
      // eslint-disable-next-line no-restricted-syntax
      Object.create(Object.getPrototypeOf(this)),
      this,
    ) as this;
    if (messageBus) {
      Object.defineProperty(cloned, 'messageBus', {
        value: messageBus,
        writable: false,
        configurable: true,
      });
    }
    return cloned;
  }

  toJSON() {
    return buildDeclarativeToolJson(this);
  }

  get isReadOnly(): boolean {
    return READ_ONLY_KINDS.includes(this.kind);
  }

  get toolAnnotations(): Record<string, unknown> | undefined {
    return undefined;
  }

  getSchema(_modelId?: string): FunctionDeclaration {
    return {
      name: this.name,
      description: this.description,
      parametersJsonSchema: addWaitForPreviousParameter(this.parameterSchema),
    };
  }

  get schema(): FunctionDeclaration {
    return this.getSchema();
  }

  /**
   * Validates the raw tool parameters.
   * Subclasses should override this to add custom validation logic
   * beyond the JSON schema check.
   * @param params The raw parameters from the model.
   * @returns An error message string if invalid, null otherwise.
   */
  validateToolParams(params: TParams): string | null {
    const schema = this.getValidationSchema();
    if (schema === undefined) {
      return this.validateToolParamValues(params);
    }

    return validateDeclarativeToolParams(schema, params, (validatedParams) =>
      this.validateToolParamValues(validatedParams),
    );
  }

  protected getValidationSchema(): unknown | undefined {
    return undefined;
  }

  protected validateToolParamValues(_params: TParams): string | null {
    // Base implementation can be extended by subclasses.
    return null;
  }

  /**
   * The core of the new pattern. It validates parameters and, if successful,
   * returns a `ToolInvocation` object that encapsulates the logic for the
   * specific, validated call.
   * @param params The raw, untrusted parameters from the model.
   * @returns A `ToolInvocation` instance.
   */
  abstract build(params: TParams): ToolInvocation<TParams, TResult>;

  /**
   * A convenience method that builds and executes the tool in one step.
   * Throws an error if validation fails.
   * @param params The raw, untrusted parameters from the model.
   * @param signal AbortSignal for tool cancellation.
   * @param updateOutput Optional callback to stream output.
   * @returns The result of the tool execution.
   */
  async buildAndExecute(
    params: TParams,
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
    options?: ExecuteOptions,
  ): Promise<TResult> {
    const invocation = this.build(params);
    return invocation.execute(signal, updateOutput, options);
  }

  /**
   * Similar to `build` but never throws.
   * @param params The raw, untrusted parameters from the model.
   * @returns A `ToolInvocation` instance.
   */
  private silentBuild(
    params: TParams,
  ): ToolInvocation<TParams, TResult> | Error {
    try {
      return this.build(params);
    } catch (e) {
      if (e instanceof Error) {
        return e;
      }
      return new Error(String(e));
    }
  }

  protected createInvalidToolParamsResult(errorMessage: string): ToolResult {
    return buildInvalidToolParamsResult(errorMessage);
  }

  protected createExecutionFailedResult(errorMessage: string): ToolResult {
    return buildExecutionFailedResult(errorMessage);
  }

  /**
   * A convenience method that builds and executes the tool in one step.
   * Never throws.
   * @param params The raw, untrusted parameters from the model.
   * @param abortSignal a signal to abort.
   * @returns The result of the tool execution.
   */
  async validateBuildAndExecute(
    params: TParams,
    abortSignal: AbortSignal,
  ): Promise<ToolResult> {
    const invocationOrError = this.silentBuild(params);
    if (invocationOrError instanceof Error) {
      return this.createInvalidToolParamsResult(invocationOrError.message);
    }

    try {
      return await invocationOrError.execute(abortSignal);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      return this.createExecutionFailedResult(errorMessage);
    }
  }
}

/**
 * New base class for declarative tools that separates validation from execution.
 * New tools should extend this class, which provides a `build` method that
 * validates parameters before deferring to a `createInvocation` method for
 * the final `ToolInvocation` object instantiation.
 */
export abstract class BaseDeclarativeTool<
  TParams extends object,
  TResult extends ToolResult,
> extends DeclarativeTool<TParams, TResult> {
  build(params: TParams): ToolInvocation<TParams, TResult> {
    const validationError = this.validateToolParams(params);
    if (validationError) {
      throw new Error(validationError);
    }
    return this.createInvocation(
      params,
      this.messageBus,
      this.name,
      this.displayName,
    );
  }

  protected override getValidationSchema(): unknown | undefined {
    return this.schema.parametersJsonSchema;
  }

  protected abstract createInvocation(
    params: TParams,
    messageBus: ToolInvocationMessageBus,
    _toolName?: string,
    _toolDisplayName?: string,
  ): ToolInvocation<TParams, TResult>;
}

/**
 * A type alias for a declarative tool where the specific parameter and result types are not known.
 */
export type AnyDeclarativeTool = ProtocolAnyDeclarativeTool;

/**
 * Type guard to check if an object is a Tool.
 * @param obj The object to check.
 * @returns True if the object is a Tool, false otherwise.
 */
export function isTool(obj: unknown): obj is AnyDeclarativeTool {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'name' in obj &&
    'build' in obj &&
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    typeof (obj as AnyDeclarativeTool).build === 'function'
  );
}

export { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
export { hasCycleInSchema } from '../protocol/schema-utils.js';
export type {
  ToolAskUserConfirmationDetails,
  ToolCallConfirmationDetails,
  ToolCallConfirmationDetailsCore,
  ToolEditConfirmationDetails,
  ToolExecuteConfirmationDetails,
  ToolExitPlanModeConfirmationDetails,
  ToolInfoConfirmationDetails,
  ToolMcpConfirmationDetails,
  ToolSandboxExpansionConfirmationDetails,
} from '../protocol/tool-confirmation-details.js';
export type {
  ToolAskUserConfirmationPayload,
  ToolConfirmationPayload,
  ToolEditConfirmationPayload,
  ToolExitPlanModeConfirmationPayload,
} from '../protocol/tool-confirmation-payload.js';
export type {
  ForcedToolDecision,
  PolicyUpdateOptions,
} from '../protocol/tool-policy-contracts.js';
export { isBackgroundExecutionData } from '../protocol/background-execution-data.js';
export type { BackgroundExecutionData } from '../protocol/background-execution-data.js';
export type { ToolParameterSchema } from '../protocol/tool-parameter-schema.js';
export type { ToolLocation };
