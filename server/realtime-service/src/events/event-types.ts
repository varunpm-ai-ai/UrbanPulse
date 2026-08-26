import { AnyEventPayload, SubscriptionChannel, SystemEventType } from '../types/events.types';

export interface DispatchedEvent {
  channel: SubscriptionChannel;
  type: SystemEventType;
  tenantId: string;
  payload: AnyEventPayload;
  targetUserIds?: string[];
  targetRoom?: string;
}

export type EventBusListener = (event: DispatchedEvent) => void | Promise<void>;
