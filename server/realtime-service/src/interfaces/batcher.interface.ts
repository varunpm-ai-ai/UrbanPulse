import { DispatchedEvent } from '../events/event-types';

export interface IEventBatcherConfig {
  maxBatchSize: number;
  flushIntervalMs: number;
  enabled: boolean;
}

export interface IEventBatcher {
  enqueue(event: DispatchedEvent): void;
  flush(): Promise<void>;
  onFlush(callback: (batch: DispatchedEvent[]) => void): void;
}
