import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { env } from '../config/env.js';

export class CryptoUtils {
  /**
   * Hashes a raw password using bcrypt with strong salt rounds.
   */
  public static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  }

  /**
   * Compares plain password with hashed password.
   */
  public static async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  /**
   * Generates a cryptographically strong random token string (hex format).
   */
  public static generateRandomToken(bytes: number = 32): string {
    return crypto.randomBytes(bytes).toString('hex');
  }

  /**
   * Hashes sensitive tokens (e.g. refresh tokens, reset tokens) with SHA-256 before database storage.
   */
  public static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Constant-time string comparison to prevent timing attacks.
   */
  public static timingSafeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    
    if (bufA.length !== bufB.length) {
      return false;
    }
    
    return crypto.timingSafeEqual(bufA, bufB);
  }
}
