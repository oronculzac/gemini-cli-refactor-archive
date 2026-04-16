/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi } from 'vitest';
import {
  BaseDeclarativeTool,
  BaseToolInvocation,
  DeclarativeTool,
} from './tools.js';
import { Kind } from '../protocol/tool-contracts.js';
import { hasCycleInSchema } from '../protocol/schema-utils.js';
import type { ToolInvocation } from '../protocol/tool-invocation.js';
import type { ToolResult } from '../protocol/tool-results.js';
import { ToolErrorType } from './tool-error.js';
import { createMockMessageBus } from '../test-utils/mock-message-bus.js';
import { ReadFileTool } from './read-file.js';
import { makeFakeConfig } from '../test-utils/config.js';

class TestToolInvocation implements ToolInvocation<object, ToolResult> {
  constructor(
    readonly params: object,
    private readonly executeFn: () => Promise<ToolResult>,
  ) {}

  getDescription(): string {
    return 'A test invocation';
  }

  toolLocations() {
    return [];
  }

  shouldConfirmExecute(): Promise<false> {
    return Promise.resolve(false);
  }

  execute(): Promise<ToolResult> {
    return this.executeFn();
  }
}

class TestTool extends DeclarativeTool<object, ToolResult> {
  private readonly buildFn: (params: object) => TestToolInvocation;

  constructor(buildFn: (params: object) => TestToolInvocation) {
    super(
      'test-tool',
      'Test Tool',
      'A tool for testing',
      Kind.Other,
      {},
      createMockMessageBus(),
      true, // isOutputMarkdown
      false, // canUpdateOutput
    );
    this.buildFn = buildFn;
  }

  build(params: object): ToolInvocation<object, ToolResult> {
    return this.buildFn(params);
  }
}

class CustomExecutionFailureTool extends TestTool {
  protected override createExecutionFailedResult(
    errorMessage: string,
  ): ToolResult {
    const result = super.createExecutionFailedResult(errorMessage);
    return {
      ...result,
      returnDisplay: '',
    };
  }
}

describe('DeclarativeTool', () => {
  describe('getSchema', () => {
    it('should add wait_for_previous to object parameter schemas', () => {
      class SchemaTool extends DeclarativeTool<object, ToolResult> {
        build(_params: object): ToolInvocation<object, ToolResult> {
          throw new Error('Not implemented');
        }
      }

      const tool = new SchemaTool(
        'schema-tool',
        'Schema Tool',
        'A tool for schema testing',
        Kind.Other,
        {
          type: 'object',
          properties: {
            foo: {
              type: 'string',
            },
          },
        },
        createMockMessageBus(),
      );

      expect(tool.getSchema().parametersJsonSchema).toEqual({
        type: 'object',
        properties: {
          foo: {
            type: 'string',
          },
          wait_for_previous: {
            type: 'boolean',
            description:
              'Set to true to wait for all previously requested tools in this turn to complete before starting. Set to false (or omit) to run in parallel. Use true when this tool depends on the output of previous tools.',
          },
        },
      });
    });

    it('should preserve malformed object schemas unchanged', () => {
      class SchemaTool extends DeclarativeTool<object, ToolResult> {
        build(_params: object): ToolInvocation<object, ToolResult> {
          throw new Error('Not implemented');
        }
      }

      const malformedSchema = {
        type: 'object',
        properties: 'invalid-properties',
      };
      const tool = new SchemaTool(
        'schema-tool',
        'Schema Tool',
        'A tool for schema testing',
        Kind.Other,
        malformedSchema,
        createMockMessageBus(),
      );

      expect(tool.getSchema().parametersJsonSchema).toBe(malformedSchema);
    });
  });

  describe('validateBuildAndExecute', () => {
    const abortSignal = new AbortController().signal;

    it('should return INVALID_TOOL_PARAMS error if build fails', async () => {
      const buildError = new Error('Invalid build parameters');
      const buildFn = vi.fn().mockImplementation(() => {
        throw buildError;
      });
      const tool = new TestTool(buildFn);
      const params = { foo: 'bar' };

      const result = await tool.validateBuildAndExecute(params, abortSignal);

      expect(buildFn).toHaveBeenCalledWith(params);
      expect(result).toEqual({
        llmContent: `Error: Invalid parameters provided. Reason: ${buildError.message}`,
        returnDisplay: buildError.message,
        error: {
          message: buildError.message,
          type: ToolErrorType.INVALID_TOOL_PARAMS,
        },
      });
    });

    it('should return EXECUTION_FAILED error if execute fails', async () => {
      const executeError = new Error('Execution failed');
      const executeFn = vi.fn().mockRejectedValue(executeError);
      const invocation = new TestToolInvocation({}, executeFn);
      const buildFn = vi.fn().mockReturnValue(invocation);
      const tool = new TestTool(buildFn);
      const params = { foo: 'bar' };

      const result = await tool.validateBuildAndExecute(params, abortSignal);

      expect(buildFn).toHaveBeenCalledWith(params);
      expect(executeFn).toHaveBeenCalled();
      expect(result).toEqual({
        llmContent: `Error: Tool call execution failed. Reason: ${executeError.message}`,
        returnDisplay: executeError.message,
        error: {
          message: executeError.message,
          type: ToolErrorType.EXECUTION_FAILED,
        },
      });
    });

    it('should allow execution failure result shaping to be overridden', async () => {
      const executeError = new Error('Execution failed');
      const executeFn = vi.fn().mockRejectedValue(executeError);
      const invocation = new TestToolInvocation({}, executeFn);
      const buildFn = vi.fn().mockReturnValue(invocation);
      const tool = new CustomExecutionFailureTool(buildFn);

      const result = await tool.validateBuildAndExecute(
        { foo: 'bar' },
        abortSignal,
      );

      expect(buildFn).toHaveBeenCalledWith({ foo: 'bar' });
      expect(executeFn).toHaveBeenCalled();
      expect(result).toEqual({
        llmContent: `Error: Tool call execution failed. Reason: ${executeError.message}`,
        returnDisplay: '',
        error: {
          message: executeError.message,
          type: ToolErrorType.EXECUTION_FAILED,
        },
      });
    });

    it('should return the result of execute on success', async () => {
      const successResult: ToolResult = {
        llmContent: 'Success!',
        returnDisplay: 'Success!',
      };
      const executeFn = vi.fn().mockResolvedValue(successResult);
      const invocation = new TestToolInvocation({}, executeFn);
      const buildFn = vi.fn().mockReturnValue(invocation);
      const tool = new TestTool(buildFn);
      const params = { foo: 'bar' };

      const result = await tool.validateBuildAndExecute(params, abortSignal);

      expect(buildFn).toHaveBeenCalledWith(params);
      expect(executeFn).toHaveBeenCalled();
      expect(result).toEqual(successResult);
    });
  });
});

describe('hasCycleInSchema', () => {
  it('should detect a simple direct cycle', () => {
    const schema = {
      properties: {
        data: {
          $ref: '#/properties/data',
        },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(true);
  });

  it('should detect a cycle from object properties referencing parent properties', () => {
    const schema = {
      type: 'object',
      properties: {
        data: {
          type: 'object',
          properties: {
            child: { $ref: '#/properties/data' },
          },
        },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(true);
  });

  it('should detect a cycle from array items referencing parent properties', () => {
    const schema = {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              child: { $ref: '#/properties/data/items' },
            },
          },
        },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(true);
  });

  it('should detect a cycle between sibling properties', () => {
    const schema = {
      type: 'object',
      properties: {
        a: {
          type: 'object',
          properties: {
            child: { $ref: '#/properties/b' },
          },
        },
        b: {
          type: 'object',
          properties: {
            child: { $ref: '#/properties/a' },
          },
        },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(true);
  });

  it('should not detect a cycle in a valid schema', () => {
    const schema = {
      type: 'object',
      properties: {
        name: { type: 'string' },
        address: { $ref: '#/definitions/address' },
      },
      definitions: {
        address: {
          type: 'object',
          properties: {
            street: { type: 'string' },
            city: { type: 'string' },
          },
        },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(false);
  });

  it('should handle non-cyclic sibling refs', () => {
    const schema = {
      properties: {
        a: { $ref: '#/definitions/stringDef' },
        b: { $ref: '#/definitions/stringDef' },
      },
      definitions: {
        stringDef: { type: 'string' },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(false);
  });

  it('should handle nested but not cyclic refs', () => {
    const schema = {
      properties: {
        a: { $ref: '#/definitions/defA' },
      },
      definitions: {
        defA: { properties: { b: { $ref: '#/definitions/defB' } } },
        defB: { type: 'string' },
      },
    };
    expect(hasCycleInSchema(schema)).toBe(false);
  });

  it('should return false for an empty schema', () => {
    expect(hasCycleInSchema({})).toBe(false);
  });
});

describe('Tools Read-Only property', () => {
  it('should have isReadOnly true for ReadFileTool', () => {
    const config = makeFakeConfig();
    const bus = createMockMessageBus();
    const tool = new ReadFileTool(config, bus);
    expect(tool.isReadOnly).toBe(true);
  });

  it('should derive isReadOnly from Kind', () => {
    const bus = createMockMessageBus();
    class MyTool extends DeclarativeTool<object, ToolResult> {
      build(_params: object): ToolInvocation<object, ToolResult> {
        throw new Error('Not implemented');
      }
    }

    const mutator = new MyTool('m', 'M', 'd', Kind.Edit, {}, bus);
    expect(mutator.isReadOnly).toBe(false);

    const reader = new MyTool('r', 'R', 'd', Kind.Read, {}, bus);
    expect(reader.isReadOnly).toBe(true);

    const searcher = new MyTool('s', 'S', 'd', Kind.Search, {}, bus);
    expect(searcher.isReadOnly).toBe(true);
  });
});

describe('BaseDeclarativeTool', () => {
  it('should run schema validation before custom value validation', () => {
    class ValidatingInvocation extends BaseToolInvocation<
      { foo: string },
      ToolResult
    > {
      getDescription(): string {
        return 'validating';
      }

      async execute(): Promise<ToolResult> {
        return {
          llmContent: 'ok',
          returnDisplay: 'ok',
        };
      }
    }

    class ValidatingTool extends BaseDeclarativeTool<
      { foo: string },
      ToolResult
    > {
      protected override validateToolParamValues(): string | null {
        return 'custom validation failed';
      }

      protected createInvocation(
        params: { foo: string },
        messageBus: ReturnType<typeof createMockMessageBus>,
      ): ToolInvocation<{ foo: string }, ToolResult> {
        return new ValidatingInvocation(params, messageBus);
      }
    }

    const tool = new ValidatingTool(
      'validating-tool',
      'Validating Tool',
      'A tool for validation testing',
      Kind.Other,
      {
        type: 'object',
        required: ['foo'],
        properties: {
          foo: {
            type: 'string',
          },
        },
      },
      createMockMessageBus(),
    );

    expect(tool.validateToolParams({} as { foo: string })).toContain(
      'must have required property',
    );
    expect(tool.validateToolParams({ foo: 'bar' })).toBe(
      'custom validation failed',
    );
  });
});

describe('toJSON serialization', () => {
  it('DeclarativeTool.toJSON should return essential metadata', () => {
    const bus = createMockMessageBus();
    class MyTool extends DeclarativeTool<object, ToolResult> {
      build(_params: object): ToolInvocation<object, ToolResult> {
        throw new Error('Not implemented');
      }
    }
    const tool = new MyTool(
      'name',
      'display',
      'desc',
      Kind.Read,
      { type: 'object' },
      bus,
    );
    const json = tool.toJSON();

    expect(json).toEqual({
      name: 'name',
      displayName: 'display',
      description: 'desc',
      kind: Kind.Read,
      parameterSchema: { type: 'object' },
    });
    // Ensure messageBus is NOT included in serialization
    expect(Object.keys(json)).not.toContain('messageBus');
    expect(JSON.stringify(tool)).toContain('"name":"name"');
    expect(JSON.stringify(tool)).not.toContain('messageBus');
  });

  it('BaseToolInvocation.toJSON should return only params', () => {
    const bus = createMockMessageBus();
    const params = { foo: 'bar' };
    class MyInvocation extends BaseToolInvocation<object, ToolResult> {
      getDescription() {
        return 'desc';
      }
      async execute() {
        return { llmContent: '', returnDisplay: '' };
      }
    }
    const invocation = new MyInvocation(params, bus, 'tool');
    const json = invocation.toJSON();

    expect(json).toEqual({ params });
    // Ensure messageBus is NOT included in serialization
    expect(Object.keys(json)).not.toContain('messageBus');
    expect(JSON.stringify(invocation)).toBe('{"params":{"foo":"bar"}}');
  });
});
