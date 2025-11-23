import { User } from '@shared/types/api';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';

export class UserService {
  // 获取用户列表
  async getUsers(params: {
    page?: number;
    limit?: number;
    role?: string;
    keyword?: string;
  }) {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时返回模拟数据
      const users: User[] = [
        {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          username: 'mentor1',
          email: 'mentor1@example.com',
          role: 'mentor',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 3,
          username: 'trainee1',
          email: 'trainee1@example.com',
          role: 'trainee',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];

      // 应用过滤条件
      let filteredUsers = users;

      if (params.role) {
        filteredUsers = filteredUsers.filter(user => user.role === params.role);
      }

      if (params.keyword) {
        const keyword = params.keyword.toLowerCase();
        filteredUsers = filteredUsers.filter(user =>
          user.username.toLowerCase().includes(keyword) ||
          user.email.toLowerCase().includes(keyword)
        );
      }

      const page = params.page || 1;
      const limit = params.limit || 20;
      const total = filteredUsers.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;

      return {
        data: filteredUsers.slice(startIndex, endIndex),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: endIndex < total,
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // 获取用户详情
  async getUserById(userId: number): Promise<User> {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时返回模拟数据
      const user: User = {
        id: userId,
        username: `user${userId}`,
        email: `user${userId}@example.com`,
        role: 'trainee',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return user;
    } catch (error) {
      throw {
        status: HTTP_STATUS.NOT_FOUND,
        message: ERROR_MESSAGES.NOT_FOUND
      };
    }
  }
  // 获取用户仪表盘统计数据
  async getUserDashboardStats(userId: number) {
    try {
      // 这里的逻辑应该使用 Prisma 进行真实的聚合查询
      // 目前返回 Mock 数据以供前端对接

      // 模拟查询总练习次数
      const totalPractices = 15; // mock
      // 模拟计算平均分
      const averageScore = 85; // mock
      // 模拟完成任务数
      const completedTasks = 8; // mock
      // 模拟学习时长 (小时)
      const studyHours = 12; // mock

      // 最近活动 Mock
      const recentActivities = [
        {
          id: 1,
          title: '保时捷911销售对练',
          description: '完成了保时捷911销售场景练习',
          time: '2小时前'
        },
        {
          id: 2,
          title: '医美咨询对练',
          description: '完成了面部护理咨询场景练习',
          time: '1天前'
        }
      ];

      return {
        stats: {
          totalPractices,
          averageScore,
          completedTasks,
          studyHours
        },
        recentActivities
      };
    } catch (error) {
      throw error;
    }
  }

  // 更新用户信息
  async updateUser(userId: number, updateData: Partial<User>): Promise<User> {
    try {
      // 检查用户是否存在
      const existingUser = await this.getUserById(userId);

      // 这里应该使用Prisma更新用户
      const updatedUser: User = {
        ...existingUser,
        ...updateData,
        id: userId, // 确保ID不被更改
        updatedAt: new Date().toISOString()
      };

      // 移除敏感字段
      delete (updatedUser as any).password;

      return updatedUser;
    } catch (error) {
      throw error;
    }
  }

  // 删除用户
  async deleteUser(userId: number): Promise<void> {
    try {
      // 检查用户是否存在
      await this.getUserById(userId);

      // 这里应该使用Prisma删除用户
      // 同时需要处理相关的数据（如用户的任务、练习记录等）
    } catch (error) {
      throw error;
    }
  }

  // 根据邮箱查找用户
  async findUserByEmail(email: string): Promise<User | null> {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时实现
      if (email === 'admin@example.com') {
        return {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }

      return null;
    } catch (error) {
      throw error;
    }
  }

  // 根据用户名查找用户
  async findUserByUsername(username: string): Promise<User | null> {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时实现
      if (username === 'admin') {
        return {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }

      return null;
    } catch (error) {
      throw error;
    }
  }

  // 创建用户
  async createUser(userData: {
    username: string;
    email: string;
    password: string;
    role: 'trainee' | 'mentor' | 'admin';
  }): Promise<User> {
    try {
      // 检查用户名和邮箱是否已存在
      const existingUserByEmail = await this.findUserByEmail(userData.email);
      if (existingUserByEmail) {
        throw {
          status: HTTP_STATUS.CONFLICT,
          message: '邮箱已被使用'
        };
      }

      const existingUserByUsername = await this.findUserByUsername(userData.username);
      if (existingUserByUsername) {
        throw {
          status: HTTP_STATUS.CONFLICT,
          message: '用户名已被使用'
        };
      }

      // 这里应该使用Prisma创建用户
      const newUser: User = {
        id: Date.now(), // 临时ID生成方式
        username: userData.username,
        email: userData.email,
        role: userData.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return newUser;
    } catch (error) {
      throw error;
    }
  }

  // 验证用户密码
  async validateUserPassword(email: string, password: string): Promise<User | null> {
    try {
      // 这里应该使用Prisma查询用户并验证密码
      // 临时实现
      const user = await this.findUserByEmail(email);
      if (!user) {
        return null;
      }

      // 这里应该使用bcrypt验证密码
      // 临时实现：假设密码正确
      return user;
    } catch (error) {
      throw error;
    }
  }
}