import { Socket } from 'socket.io';
import { SubscriptionChannel, SystemEventType } from './events.types';

export interface AuthenticatedUser {
  userId: string;
  tenantId: string;
  roles: string[];
  email?: string;
  sessionId: string;
}

export interface SocketHandshakeAuth {
  token?: string;
}

export interface SocketData {
  user: AuthenticatedUser;
  subscribedChannels: Set<SubscriptionChannel>;
  connectedAt: Date;
  lastPingAt: Date;
  activeNavigationId?: string;
}

export type CustomSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export interface ClientToServerEvents {
  'subscribe': (channels: SubscriptionChannel | SubscriptionChannel[], ack?: (res: { success: boolean; channels: SubscriptionChannel[] }) => void) => void;
  'unsubscribe': (channels: SubscriptionChannel | SubscriptionChannel[], ack?: (res: { success: boolean; channels: SubscriptionChannel[] }) => void) => void;
  'start_navigation': (payload: { navigationId: string; origin: { latitude: number; longitude: number }; destination: { latitude: number; longitude: number } }, ack?: (res: { success: boolean; error?: string }) => void) => void;
  'stop_navigation': (payload: { navigationId: string; reason?: string }, ack?: (res: { success: boolean; error?: string }) => void) => void;
  'pause_navigation': (payload: { navigationId: string }, ack?: (res: { success: boolean; error?: string }) => void) => void;
  'resume_navigation': (payload: { navigationId: string }, ack?: (res: { success: boolean; error?: string }) => void) => void;
  'ping_custom': (ack?: (res: { pong: boolean; timestamp: number }) => void) => void;
}

export interface ServerToClientEvents {
  'event': (data: { channel: SubscriptionChannel; type: SystemEventType; payload: any }) => void;
  'authenticated': (data: { userId: string; tenantId: string; sessionId: string }) => void;
  'error': (data: { code: string; message: string }) => void;
  'pong_custom': (data: { timestamp: number }) => void;
  'session_restored': (data: { sessionId: string; restoredChannels: SubscriptionChannel[] }) => void;
}

export interface InterServerEvents {
  'cluster_broadcast': (event: { tenantId: string; room: string; eventName: string; payload: any }) => void;
}
