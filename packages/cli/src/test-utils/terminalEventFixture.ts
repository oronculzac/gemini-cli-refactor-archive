/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export type TerminalEventType =
  | 'input'
  | 'resize'
  | 'suspend'
  | 'resume'
  | 'cleanup';

interface BaseTerminalEvent {
  readonly type: TerminalEventType;
}

interface InputTerminalEvent extends BaseTerminalEvent {
  readonly type: 'input';
  readonly data: string;
  readonly isSpecial: boolean;
}

interface ResizeTerminalEvent extends BaseTerminalEvent {
  readonly type: 'resize';
  readonly columns: number;
  readonly rows: number;
}

interface SuspendTerminalEvent extends BaseTerminalEvent {
  readonly type: 'suspend';
}

interface ResumeTerminalEvent extends BaseTerminalEvent {
  readonly type: 'resume';
}

interface CleanupTerminalEvent extends BaseTerminalEvent {
  readonly type: 'cleanup';
  readonly marker: string;
}

export type TerminalEvent =
  | InputTerminalEvent
  | ResizeTerminalEvent
  | SuspendTerminalEvent
  | ResumeTerminalEvent
  | CleanupTerminalEvent;

export interface TerminalScenarioMetadata {
  readonly id: string;
  readonly screenReaderMode: boolean;
  readonly useAlternateBuffer: boolean;
  readonly description?: string;
}

export interface TerminalEventScenario {
  readonly metadata: TerminalScenarioMetadata;
  readonly events: readonly TerminalEvent[];
}

export interface TerminalEventHandlers {
  readonly input?: (event: InputTerminalEvent) => void;
  readonly resize?: (event: ResizeTerminalEvent) => void;
  readonly suspend?: (event: SuspendTerminalEvent) => void;
  readonly resume?: (event: ResumeTerminalEvent) => void;
  readonly cleanup?: (event: CleanupTerminalEvent) => void;
}

export interface ResizeSnapshot {
  readonly index: number;
  readonly columns: number;
  readonly rows: number;
}

export interface ReplayResult {
  readonly orderedEventTypes: TerminalEventType[];
  readonly resizeSnapshots: readonly ResizeSnapshot[];
  readonly cleanupMarkers: readonly string[];
  readonly suspendResumeSequence: ReadonlyArray<'suspend' | 'resume'>;
}

export class TerminalEventFixture {
  readonly metadata: TerminalScenarioMetadata;
  private readonly events: TerminalEvent[] = [];

  constructor(metadata: TerminalScenarioMetadata) {
    this.metadata = metadata;
  }

  addInput(data: string, isSpecial = false): this {
    this.events.push({ type: 'input', data, isSpecial });
    return this;
  }

  addResize(columns: number, rows: number): this {
    this.events.push({ type: 'resize', columns, rows });
    return this;
  }

  addSuspend(): this {
    this.events.push({ type: 'suspend' });
    return this;
  }

  addResume(): this {
    this.events.push({ type: 'resume' });
    return this;
  }

  addCleanup(marker: string): this {
    this.events.push({ type: 'cleanup', marker });
    return this;
  }

  get recordedEvents(): readonly TerminalEvent[] {
    return this.events;
  }

  get resizeSnapshots(): ResizeSnapshot[] {
    return this.events
      .map((event, index) => {
        if (event.type !== 'resize') {
          return undefined;
        }
        return {
          index,
          columns: event.columns,
          rows: event.rows,
        };
      })
      .filter((snapshot): snapshot is ResizeSnapshot => snapshot !== undefined);
  }

  get cleanupMarkers(): string[] {
    return this.events
      .map((event) => (event.type === 'cleanup' ? event.marker : undefined))
      .filter((marker): marker is string => marker !== undefined);
  }

  get suspendResumeSequence(): Array<'suspend' | 'resume'> {
    return this.events
      .map((event) =>
        event.type === 'suspend' || event.type === 'resume'
          ? event.type
          : undefined,
      )
      .filter(
        (eventType): eventType is 'suspend' | 'resume' =>
          eventType !== undefined,
      );
  }

  getSnapshot(): TerminalEventScenario {
    return {
      metadata: this.metadata,
      events: [...this.events],
    };
  }

  replay(handlers: TerminalEventHandlers): ReplayResult {
    const orderedEventTypes: TerminalEventType[] = [];

    for (const event of this.events) {
      orderedEventTypes.push(event.type);
      switch (event.type) {
        case 'input':
          handlers.input?.(event);
          break;
        case 'resize':
          handlers.resize?.(event);
          break;
        case 'suspend':
          handlers.suspend?.(event);
          break;
        case 'resume':
          handlers.resume?.(event);
          break;
        case 'cleanup':
          handlers.cleanup?.(event);
          break;
        default:
          throw new Error(
            `Unknown terminal event type ${(event as TerminalEvent).type}`,
          );
      }
    }

    return {
      orderedEventTypes,
      resizeSnapshots: this.resizeSnapshots,
      cleanupMarkers: this.cleanupMarkers,
      suspendResumeSequence: this.suspendResumeSequence,
    };
  }
}

export const createTerminalEventFixture = (
  metadata: TerminalScenarioMetadata,
): TerminalEventFixture => new TerminalEventFixture(metadata);
