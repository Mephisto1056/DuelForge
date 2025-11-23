import { User } from '@shared/types/api';
import jwt from 'jsonwebtoken';
import { JWT } from './constants';

// JWT工具类
export class JWTUtils {
  private static secret = process.env.JWT_SECRET || 'your-default-secret-key';

  // 生成访问token
  static generateAccessToken(user: User): string {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      type: 'access'
    };

    return jwt.sign(payload, this.secret, {
      expiresIn: JWT.ACCESS_TOKEN_EXPIRES,
      issuer: 'duelforge-api',
      audience: 'duelforge-client'
    });
  }

  // 生成刷新token
  static generateRefreshToken(user: User): string {
    const payload = {
      userId: user.id,
      type: 'refresh'
    };

    return jwt.sign(payload, this.secret, {
      expiresIn: JWT.REFRESH_TOKEN_EXPIRES,
      issuer: 'duelforge-api',
      audience: 'duelforge-client'
    });
  }

  // 验证token
  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, this.secret, {
        issuer: 'duelforge-api',
        audience: 'duelforge-client'
      });
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  // 解码token（不验证）
  static decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      throw new Error('Invalid token format');
    }
  }

  // 检查token是否过期
  static isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) {
        return true;
      }

      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  // 从token中提取用户信息
  static extractUserFromToken(token: string): { userId: number; email: string; role: string } | null {
    try {
      const decoded = this.verifyToken(token);

      if (decoded.type !== 'access') {
        throw new Error('Invalid token type');
      }

      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
    } catch (error) {
      return null;
    }
  }

  // 生成token对
  static generateTokenPair(user: User): { accessToken: string; refreshToken: string } {
    return {
      accessToken: this.generateAccessToken(user),
      refreshToken: this.generateRefreshToken(user)
    };
  }

  // 验证刷新token
  static verifyRefreshToken(token: string): { userId: number } | null {
    try {
      const decoded = this.verifyToken(token);

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      return {
        userId: decoded.userId
      };
    } catch (error) {
      return null;
    }
  }
}

// 导出便捷函数
export const generateAccessToken = JWTUtils.generateAccessToken;
export const generateRefreshToken = JWTUtils.generateRefreshToken;
export const verifyToken = JWTUtils.verifyToken;
export const extractUserFromToken = JWTUtils.extractUserFromToken;
export const generateTokenPair = JWTUtils.generateTokenPair;
export const verifyRefreshToken = JWTUtils.verifyRefreshToken;

export default JWTUtils;