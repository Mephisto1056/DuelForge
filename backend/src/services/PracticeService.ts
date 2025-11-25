import { PrismaClient } from '@prisma/client';
import { ConversationMessage, Practice } from '@shared/types/api';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';
import { AIService } from './AIService';

const prisma = new PrismaClient();

export class PracticeService {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }
  // 开始练习
  async startPractice(userId: number, taskId: string): Promise<Practice> {
    try {
      const practice = await prisma.practice.create({
        data: {
          userId,
          taskId,
          status: 'IN_PROGRESS',
          conversation: [],
          startTime: new Date()
        },
        include: {
          task: true
        }
      });

      return this.mapPrismaPracticeToApi(practice);
    } catch (error) {
      console.error('Start practice error:', error);
      throw error;
    }
  }

  // 获取练习列表
  async getPractices(userId: number, params: {
    page?: number;
    limit?: number;
    status?: string;
    taskId?: string;
  }) {
    try {
      const page = params.page || 1;
      const limit = params.limit || 20;
      const skip = (page - 1) * limit;

      const where: any = { userId };
      if (params.status) where.status = params.status;
      if (params.taskId) where.taskId = params.taskId;

      const [practices, total] = await Promise.all([
        prisma.practice.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: { task: true }
        }),
        prisma.practice.count({ where })
      ]);

      return {
        data: practices.map(this.mapPrismaPracticeToApi),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // 获取练习详情
  async getPracticeById(practiceId: string, userId: number): Promise<Practice> {
    try {
      const practice = await prisma.practice.findUnique({
        where: { id: practiceId },
        include: { task: true }
      });

      if (!practice) {
        throw {
          status: HTTP_STATUS.NOT_FOUND,
          message: ERROR_MESSAGES.PRACTICE_NOT_FOUND
        };
      }

      if (practice.userId !== userId) {
        throw {
          status: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN
        };
      }

      return this.mapPrismaPracticeToApi(practice);
    } catch (error) {
      throw error;
    }
  }

  // 发送消息
  async sendMessage(practiceId: string, userId: number, content: string, type: string = 'text', audioUrl?: string): Promise<ConversationMessage> {
    try {
      const practice = await this.getPracticeById(practiceId, userId);

      if (practice.status !== 'in_progress') {
        throw {
          status: HTTP_STATUS.BAD_REQUEST,
          message: '练习已结束，无法发送消息'
        };
      }

      // 创建用户消息
      const userMessage: ConversationMessage = {
        id: `msg_${Date.now()}_user`,
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
        metadata: {
          type: type as 'text' | 'image' | 'file',
          audioUrl
        }
      };

      // 更新数据库中的对话记录
      const updatedConversation = [...practice.conversation, userMessage];

      await prisma.practice.update({
        where: { id: practiceId },
        data: {
          conversation: updatedConversation as any
        }
      });

      // 调用AI服务生成回复 (这里简化处理，实际应调用 AIService)
      // 注意：在 Controller 层调用 AIService 后，应该再调用一个方法来保存 AI 的回复
      // 或者将 AIService 的调用逻辑移入 Service 层

      // 暂时返回用户消息，AI 回复的保存逻辑建议在 Controller 中处理，或者单独提供 saveMessage 方法
      return userMessage;
    } catch (error) {
      throw error;
    }
  }

  // 保存消息 (用于保存 AI 回复)
  async saveMessage(practiceId: string, message: ConversationMessage, cozeConversationId?: string): Promise<void> {
    try {
      const practice = await prisma.practice.findUnique({
        where: { id: practiceId }
      });

      if (!practice) return;

      const currentConversation = practice.conversation as any as ConversationMessage[];
      const updatedConversation = [...currentConversation, message];

      const updateData: any = {
        conversation: updatedConversation as any
      };

      if (cozeConversationId) {
        updateData.cozeConversationId = cozeConversationId;
      }

      await prisma.practice.update({
        where: { id: practiceId },
        data: updateData
      });
    } catch (error) {
      console.error('Save message error:', error);
    }
  }

  // 结束练习 (触发 AI 评估)
  async endPractice(practiceId: string, userId: number): Promise<Practice> {
    try {
      const practice = await this.getPracticeById(practiceId, userId);

      if (practice.status !== 'in_progress') {
        throw {
          status: HTTP_STATUS.BAD_REQUEST,
          message: '练习已结束'
        };
      }

      // 触发 AI 评估
      const aiEvaluation = await this.aiService.evaluate(
        userId,
        practiceId,
        practice.conversation as ConversationMessage[]
      );

      // 构建 AI 分析结果对象
      const aiAnalysis = {
          strengths: aiEvaluation.strengths,
          improvements: aiEvaluation.improvements,
          dimensions: aiEvaluation.dimensions
      };

      // 更新练习状态为等待审核，保存 AI 评分
      const updatedPractice = await prisma.practice.update({
        where: { id: practiceId },
        data: {
          status: 'PENDING_REVIEW', // 等待讲师审核
          endTime: new Date(),
          aiScore: aiEvaluation.score,
          aiFeedback: aiEvaluation.feedback,
          aiAnalysis: aiAnalysis, // 保存结构化分析数据
          // 暂时也将 AI 评分设为当前评分，以便在讲师审核前也有分显示
          score: aiEvaluation.score,
          feedback: aiEvaluation.feedback
        } as any, // 临时绕过类型检查，防止 Prisma Client 未及时更新导致的类型错误
        include: { task: true }
      });

      return this.mapPrismaPracticeToApi(updatedPractice);
    } catch (error) {
      throw error;
    }
  }

  // 讲师审核练习
  async reviewPractice(practiceId: string, mentorId: number, score: number, feedback: string): Promise<Practice> {
    try {
      // 验证讲师身份 (在 Controller 层或中间件处理更好，这里假设 mentorId 是合法的)
      const practice = await prisma.practice.findUnique({
        where: { id: practiceId }
      });

      if (!practice) {
        throw {
          status: HTTP_STATUS.NOT_FOUND,
          message: ERROR_MESSAGES.PRACTICE_NOT_FOUND
        };
      }

      const updatedPractice = await prisma.practice.update({
        where: { id: practiceId },
        data: {
          status: 'COMPLETED',
          mentorScore: score,
          mentorFeedback: feedback,
          // 最终得分采用讲师评分
          score: score,
          feedback: feedback
        } as any, // 临时绕过类型检查
        include: { task: true }
      });

      return this.mapPrismaPracticeToApi(updatedPractice);
    } catch (error) {
      throw error;
    }
  }

  // 辅助方法：映射 Prisma 对象到 API 类型
  private mapPrismaPracticeToApi(prismaPractice: any): Practice {
    return {
      id: prismaPractice.id,
      taskId: prismaPractice.taskId,
      userId: prismaPractice.userId,
      status: prismaPractice.status.toLowerCase(),
      startTime: prismaPractice.startTime.toISOString(),
      endTime: prismaPractice.endTime?.toISOString(),
      score: prismaPractice.score,
      feedback: prismaPractice.feedback,
      aiScore: prismaPractice.aiScore,
      aiFeedback: prismaPractice.aiFeedback,
      // @ts-ignore
      aiAnalysis: prismaPractice.aiAnalysis,
      mentorScore: prismaPractice.mentorScore,
      mentorFeedback: prismaPractice.mentorFeedback,
      conversation: prismaPractice.conversation as ConversationMessage[],
      messages: prismaPractice.conversation as ConversationMessage[], // 兼容前端
      task: prismaPractice.task, // 包含关联的任务信息
      createdAt: prismaPractice.createdAt.toISOString(),
      updatedAt: prismaPractice.updatedAt.toISOString(),
      // @ts-ignore
      cozeConversationId: prismaPractice.cozeConversationId // 添加 Coze 对话 ID
    };
  }

  // 生成AI回复（临时实现）
  private async generateAIResponse(userMessage: string, practice: Practice): Promise<string> {
    // 这里应该调用真实的AI服务（如Coze API）
    const responses = [
      '很高兴为您服务！请问您对我们的哪个产品感兴趣？',
      '我理解您的需求，让我为您详细介绍一下...',
      '这是一个很好的问题，根据您的情况，我建议...',
      '感谢您的询问，我们的产品确实可以帮助您解决这个问题...'
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  // 计算得分（临时实现）
  private calculateScore(conversation: ConversationMessage[]): number {
    // 简单的评分逻辑
    const userMessages = conversation.filter(msg => msg.role === 'user');
    const baseScore = 60;
    const messageBonus = Math.min(userMessages.length * 5, 30);

    return Math.min(baseScore + messageBonus, 100);
  }

  // 生成反馈（临时实现）
  private generateFeedback(conversation: ConversationMessage[], score: number): string {
    if (score >= 90) {
      return '优秀！您的沟通技巧很棒，能够很好地引导对话并了解客户需求。';
    } else if (score >= 80) {
      return '良好！您的表现不错，建议在倾听客户需求方面再加强一些。';
    } else if (score >= 70) {
      return '中等！您的基本沟通没有问题，但可以更主动地询问客户的具体需求。';
    } else {
      return '需要改进！建议多练习销售对话技巧，特别是如何建立客户信任。';
    }
  }
}