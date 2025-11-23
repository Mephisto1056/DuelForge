import { PrismaClient } from '@prisma/client';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '@shared/types/api';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ERROR_MESSAGES, HTTP_STATUS, JWT } from '../utils/constants';

const prisma = new PrismaClient();

export class AuthService {
  // 用户注册
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      // 检查用户是否已存在
      const existingUser = await this.findUserByEmail(data.email);
      if (existingUser) {
        throw {
          status: HTTP_STATUS.CONFLICT,
          message: ERROR_MESSAGES.USER_EXISTS
        };
      }

      // 加密密码
      const hashedPassword = await bcrypt.hash(data.password, 12);

      // 创建用户（这里应该使用数据库操作）
      const user: User = {
        id: Date.now(), // 临时ID，实际应该由数据库生成
        username: data.username,
        email: data.email,
        role: data.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 生成JWT token
      const token = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return {
        user,
        token,
        refreshToken
      };
    } catch (error) {
      throw error;
    }
  }

  // 用户登录
  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      // 查找用户
      const dbUser = await prisma.user.findUnique({
        where: { email: data.email }
      });

      if (!dbUser) {
        throw {
          status: HTTP_STATUS.UNAUTHORIZED,
          message: ERROR_MESSAGES.INVALID_CREDENTIALS
        };
      }

      // 验证密码
      const isValidPassword = await bcrypt.compare(data.password, dbUser.password);
      if (!isValidPassword) {
        throw {
          status: HTTP_STATUS.UNAUTHORIZED,
          message: ERROR_MESSAGES.INVALID_CREDENTIALS
        };
      }

      // 转换数据库用户为API用户格式
      const user: User = {
        id: dbUser.id,
        username: dbUser.username,
        email: dbUser.email,
        role: dbUser.role.toLowerCase() as 'trainee' | 'mentor' | 'admin',
        avatarUrl: dbUser.avatarUrl || undefined,
        createdAt: dbUser.createdAt.toISOString(),
        updatedAt: dbUser.updatedAt.toISOString()
      };

      // 生成JWT token
      const token = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return {
        user,
        token,
        refreshToken
      };
    } catch (error) {
      throw error;
    }
  }

  // 用户登出
  async logout(userId: number): Promise<void> {
    try {
      // 这里可以将token加入黑名单或从Redis中删除
    } catch (error) {
      throw error;
    }
  }

  // 刷新token
  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET!) as any;
      const user = await this.findUserById(decoded.userId);

      if (!user) {
        throw {
          status: HTTP_STATUS.UNAUTHORIZED,
          message: ERROR_MESSAGES.UNAUTHORIZED
        };
      }

      const newToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return {
        token: newToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      throw {
        status: HTTP_STATUS.UNAUTHORIZED,
        message: ERROR_MESSAGES.UNAUTHORIZED
      };
    }
  }

  // 获取用户信息
  async getProfile(userId: number): Promise<User> {
    try {
      const user = await this.findUserById(userId);
      if (!user) {
        throw {
          status: HTTP_STATUS.NOT_FOUND,
          message: ERROR_MESSAGES.NOT_FOUND
        };
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  // 更新用户信息
  async updateProfile(userId: number, updateData: Partial<User>): Promise<User> {
    try {
      const user = await this.findUserById(userId);
      if (!user) {
        throw {
          status: HTTP_STATUS.NOT_FOUND,
          message: ERROR_MESSAGES.NOT_FOUND
        };
      }

      // 更新用户信息（这里应该使用数据库操作）
      const updatedUser: User = {
        ...user,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      return updatedUser;
    } catch (error) {
      throw error;
    }
  }

  // 生成访问token
  private generateAccessToken(user: User): string {
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: JWT.ACCESS_TOKEN_EXPIRES }
    );
  }

  // 生成刷新token
  private generateRefreshToken(user: User): string {
    return jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET!,
      { expiresIn: JWT.REFRESH_TOKEN_EXPIRES }
    );
  }

  // 根据邮箱查找用户
  private async findUserByEmail(email: string): Promise<User | null> {
    const dbUser = await prisma.user.findUnique({
      where: { email }
    });

    if (!dbUser) return null;

    return {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      role: dbUser.role.toLowerCase() as 'trainee' | 'mentor' | 'admin',
      avatarUrl: dbUser.avatarUrl || undefined,
      createdAt: dbUser.createdAt.toISOString(),
      updatedAt: dbUser.updatedAt.toISOString()
    };
  }

  // 根据ID查找用户
  private async findUserById(id: number): Promise<User | null> {
    const dbUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!dbUser) return null;

    return {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      role: dbUser.role.toLowerCase() as 'trainee' | 'mentor' | 'admin',
      avatarUrl: dbUser.avatarUrl || undefined,
      createdAt: dbUser.createdAt.toISOString(),
      updatedAt: dbUser.updatedAt.toISOString()
    };
  }
}