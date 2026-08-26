import { CustomSocket } from '../types/socket.types';
import { logger } from '../utils/logger';

export interface SocketSessionRecord {
  socketId: string;
  userId: string;
  tenantId: string;
  sessionId: string;
  connectedAt: Date;
  lastPingAt: Date;
  subscribedChannels: string[];
  activeNavigationId?: string;
}

export class SessionRepository {
  private static instance: SessionRepository;
  private sessions: Map<string, SocketSessionRecord> = new Map(); // socketId -> session
  private userToSockets: Map<string, Set<string>> = new Map(); // userId -> Set<socketId>
  private tenantToSockets: Map<string, Set<string>> = new Map(); // tenantId -> Set<socketId>

  private constructor() {}

  public static getInstance(): SessionRepository {
    if (!SessionRepository.instance) {
      SessionRepository.instance = new SessionRepository();
    }
    return SessionRepository.instance;
  }

  public saveSession(socket: CustomSocket): void {
    const record: SocketSessionRecord = {
      socketId: socket.id,
      userId: socket.data.user.userId,
      tenantId: socket.data.user.tenantId,
      sessionId: socket.data.user.sessionId,
      connectedAt: socket.data.connectedAt,
      lastPingAt: socket.data.lastPingAt,
      subscribedChannels: Array.from(socket.data.subscribedChannels),
      activeNavigationId: socket.data.activeNavigationId,
    };

    this.sessions.set(socket.id, record);

    // Track user index
    if (!this.userToSockets.has(record.userId)) {
      this.userToSockets.set(record.userId, new Set());
    }
    this.userToSockets.get(record.userId)!.add(socket.id);

    // Track tenant index
    if (!this.tenantToSockets.has(record.tenantId)) {
      this.tenantToSockets.set(record.tenantId, new Set());
    }
    this.tenantToSockets.get(record.tenantId)!.add(socket.id);

    logger.debug('Saved socket session', { socketId: socket.id, userId: record.userId, tenantId: record.tenantId });
  }

  public removeSession(socketId: string): SocketSessionRecord | null {
    const record = this.sessions.get(socketId);
    if (!record) return null;

    this.sessions.delete(socketId);

    // Clean user index
    const userSockets = this.userToSockets.get(record.userId);
    if (userSockets) {
      userSockets.delete(socketId);
      if (userSockets.size === 0) {
        this.userToSockets.delete(record.userId);
      }
    }

    // Clean tenant index
    const tenantSockets = this.tenantToSockets.get(record.tenantId);
    if (tenantSockets) {
      tenantSockets.delete(socketId);
      if (tenantSockets.size === 0) {
        this.tenantToSockets.delete(record.tenantId);
      }
    }

    logger.debug('Removed socket session', { socketId, userId: record.userId });
    return record;
  }

  public getSession(socketId: string): SocketSessionRecord | undefined {
    return this.sessions.get(socketId);
  }

  public updateLastPing(socketId: string, timestamp: Date = new Date()): void {
    const session = this.sessions.get(socketId);
    if (session) {
      session.lastPingAt = timestamp;
    }
  }

  public updateNavigationId(socketId: string, navigationId?: string): void {
    const session = this.sessions.get(socketId);
    if (session) {
      session.activeNavigationId = navigationId;
    }
  }

  public getSocketsForUser(userId: string): string[] {
    const socketSet = this.userToSockets.get(userId);
    return socketSet ? Array.from(socketSet) : [];
  }

  public getSocketsForTenant(tenantId: string): string[] {
    const socketSet = this.tenantToSockets.get(tenantId);
    return socketSet ? Array.from(socketSet) : [];
  }

  public getTotalSessionCount(): number {
    return this.sessions.size;
  }

  public getAllSessions(): SocketSessionRecord[] {
    return Array.from(this.sessions.values());
  }
}

export const sessionRepository = SessionRepository.getInstance();
