import { io, Socket } from 'socket.io-client';
import { APP_CONFIG } from '@/constants/config';
import { ServerToClientEvents, ClientToServerEvents } from '@/types/socket';
import { getStoredAccessToken } from './api-client';

type UrbanSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: UrbanSocket | null = null;

export const getSocket = (): UrbanSocket => {
  if (!socket) {
    const token = getStoredAccessToken();

    socket = io(APP_CONFIG.socketUrl, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      auth: {
        token: token ? `Bearer ${token}` : undefined,
      },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('[Realtime Service] Socket connected successfully:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Realtime Service] Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.warn('[Realtime Service] Socket connection error (using mock updates if server offline):', error.message);
    });
  }

  return socket;
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
