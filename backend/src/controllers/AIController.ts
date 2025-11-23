import { ApiResponse } from '@shared/types/api';
import { Request, Response } from 'express';
import { AIService } from '../services/AIService';
import { PracticeService } from '../services/PracticeService';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';

export class AIController {
  private aiService: AIService;
  private practiceService: PracticeService;

  constructor() {
    this.aiService = new AIService();
    this.practiceService = new PracticeService();
  }

  // AI对话
  chat = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { message, practiceId } = req.body;

      // 1. 获取练习详情以拿到 Prompt
      const practice = await this.practiceService.getPracticeById(practiceId, userId);

      // 2. 提取 Prompt (从关联的 Task 数据中)
      let systemPrompt = '';
      let botId = '';
      if (practice.task && practice.task.data) {
        const taskData = practice.task.data as any;
        systemPrompt = taskData.prompt || '';
        if (taskData.bot && taskData.bot.botId) {
          botId = taskData.bot.botId;
        }
      }

      // 获取当前的 conversationId
      // @ts-ignore
      const conversationId = practice.cozeConversationId;

      // 3. 调用 AI 服务，传入 Prompt 和 botId 以及 conversationId
      const result = await this.aiService.chat(userId, message, practiceId, systemPrompt, botId, conversationId);

      // 4. 保存 AI 回复到数据库，同时更新 conversationId
      await this.practiceService.saveMessage(practiceId, {
        id: result.messageId,
        role: 'assistant', // 或 'system'/'model'，取决于您的定义，通常 bot 回复是 assistant
        content: result.response,
        timestamp: new Date().toISOString(),
        metadata: { type: 'text' }
      }, result.conversationId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '对话成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // AI语音对话
  chatVoice = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { practiceId } = req.body;
      const audioFile = req.file;

      if (!audioFile) {
        throw {
          status: HTTP_STATUS.BAD_REQUEST,
          message: '未上传音频文件'
        };
      }

      // 获取 Prompt
      const practice = await this.practiceService.getPracticeById(practiceId, userId);
      let systemPrompt = '';
      let botId = '';
      if (practice.task && practice.task.data) {
        const taskData = practice.task.data as any;
        systemPrompt = taskData.prompt || '';
        if (taskData.bot && taskData.bot.botId) {
          botId = taskData.bot.botId;
        }
      }

      // 传入 Prompt 和 botId
      const result = await this.aiService.chatWithVoice(userId, audioFile, practiceId, systemPrompt, botId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '语音对话成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // AI评估
  evaluate = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { practiceId, conversation } = req.body;
      const result = await this.aiService.evaluate(userId, practiceId, conversation);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '评估完成',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };
}