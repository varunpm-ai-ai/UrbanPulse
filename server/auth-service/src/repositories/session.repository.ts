import { SessionModel } from '../models/session.model.js';
import { ISession, ISessionDocument } from '../interfaces/session.interface.js';

export class SessionRepository {
  public async create(data: Partial<ISession>): Promise<ISessionDocument> {
    return SessionModel.create(data);
  }

  public async findBySessionId(tenantId: string, sessionId: string): Promise<ISessionDocument | null> {
    return SessionModel.findOne({ tenantId, sessionId, isValid: true });
  }

  public async findBySessionIdWithoutTenant(sessionId: string): Promise<ISessionDocument | null> {
    return SessionModel.findOne({ sessionId, isValid: true });
  }

  public async findActiveSessionsByUser(tenantId: string, userId: string): Promise<ISessionDocument[]> {
    return SessionModel.find({ tenantId, userId, isValid: true, expiresAt: { $gt: new Date() } }).sort({
      lastActiveAt: -1,
    });
  }

  public async updateLastActive(sessionId: string): Promise<void> {
    await SessionModel.updateOne({ sessionId }, { lastActiveAt: new Date() });
  }

  public async invalidateSession(tenantId: string, sessionId: string): Promise<boolean> {
    const res = await SessionModel.updateOne({ tenantId, sessionId }, { isValid: false });
    return res.modifiedCount > 0;
  }

  public async invalidateAllUserSessions(tenantId: string, userId: string): Promise<number> {
    const res = await SessionModel.updateMany({ tenantId, userId, isValid: true }, { isValid: false });
    return res.modifiedCount;
  }
}

export const sessionRepository = new SessionRepository();
