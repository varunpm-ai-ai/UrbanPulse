import { RefreshTokenModel } from '../models/refreshToken.model.js';
import { IRefreshToken, IRefreshTokenDocument } from '../interfaces/token.interface.js';

export class RefreshTokenRepository {
  public async create(data: Partial<IRefreshToken>): Promise<IRefreshTokenDocument> {
    return RefreshTokenModel.create(data);
  }

  public async findByTokenHash(tokenHash: string): Promise<IRefreshTokenDocument | null> {
    return RefreshTokenModel.findOne({ tokenHash });
  }

  public async findByTokenId(tokenId: string): Promise<IRefreshTokenDocument | null> {
    return RefreshTokenModel.findOne({ tokenId });
  }

  public async revokeToken(tokenId: string, replacedByTokenId?: string): Promise<void> {
    await RefreshTokenModel.updateOne(
      { tokenId },
      { isRevoked: true, ...(replacedByTokenId && { replacedByTokenId }) }
    );
  }

  public async revokeAllSessionTokens(sessionId: string): Promise<number> {
    const res = await RefreshTokenModel.updateMany({ sessionId, isRevoked: false }, { isRevoked: true });
    return res.modifiedCount;
  }

  public async revokeAllUserTokens(tenantId: string, userId: string): Promise<number> {
    const res = await RefreshTokenModel.updateMany({ tenantId, userId, isRevoked: false }, { isRevoked: true });
    return res.modifiedCount;
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
