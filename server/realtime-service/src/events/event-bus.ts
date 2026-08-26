import { EventEmitter } from 'events';
import { DispatchedEvent, EventBusListener } from './event-types';
import { SystemEventType } from '../types/events.types';
import { logger } from '../utils/logger';

export class CentralEventBus {
  private static instance: CentralEventBus;
  private emitter: EventEmitter;

  private constructor() {
    this.emitter = new EventEmitter();
    // Allow high throughput of events without warning
    this.emitter.setMaxListeners(200);
  }

  public static getInstance(): CentralEventBus {
    if (!CentralEventBus.instance) {
      CentralEventBus.instance = new CentralEventBus();
    }
    return CentralEventBus.instance;
  }

  public publish(event: DispatchedEvent): void {
    logger.debug('Event published to central bus', {
      eventType: event.type,
      channel: event.channel,
      tenantId: event.tenantId,
    });
    this.emitter.emit(event.type, event);
    this.emitter.emit('*', event);
  }

  public subscribe(eventType: SystemEventType | '*', listener: EventBusListener): void {
    this.emitter.on(eventType, listener);
  }

  public unsubscribe(eventType: SystemEventType | '*', listener: EventBusListener): void {
    this.emitter.off(eventType, listener);
  }
}

export const eventBus = CentralEventBus.getInstance();
