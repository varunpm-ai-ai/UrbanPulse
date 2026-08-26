import { DispatchedEvent } from '../events/event-types';

export interface IMessageBroker {
  name: 'Redis' | 'Kafka' | 'RabbitMQ' | 'MQTT';
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  publish(topic: string, event: DispatchedEvent): Promise<void>;
  subscribe(topic: string, handler: (event: DispatchedEvent) => void): Promise<void>;
  unsubscribe(topic: string): Promise<void>;
}

export interface IBrokerMessageHeader {
  messageId: string;
  tenantId: string;
  channel: string;
  timestamp: string;
  publisherService: string;
}
