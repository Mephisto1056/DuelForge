import { Task } from '@shared/types/api';
import { ERROR_MESSAGES, HTTP_STATUS, TASK_STATUS } from '../utils/constants';
import { generateUniqueCourseCode } from '../utils/courseCode';
import { AIService } from './AIService';

export class TaskService {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }
  // 获取任务列表
  async getTasks(params: {
    page?: number;
    limit?: number;
    industry?: string;
    difficulty?: string;
    status?: string;
    keyword?: string;
  }) {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时返回模拟数据
      const tasks: Task[] = [
        {
          id: '1',
          title: '示例任务',
          description: '这是一个示例任务',
          industry: 'technology',
          difficulty: 'beginner',
          status: 'published',
          createdBy: '1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          data: {
            scenario: '销售场景',
            customerProfile: {
              name: '张三',
              company: 'ABC公司',
              position: '采购经理',
              background: '有5年采购经验',
              painPoints: ['成本控制', '供应商管理'],
              goals: ['降低采购成本', '提高效率']
            },
            objectives: ['建立信任', '了解需求'],
            evaluationCriteria: [
              {
                category: '沟通技巧',
                weight: 30,
                description: '语言表达清晰度'
              }
            ]
          }
        }
      ];

      const page = params.page || 1;
      const limit = params.limit || 20;
      const total = tasks.length;

      return {
        data: tasks,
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

  // 获取任务详情
  async getTaskById(taskId: string): Promise<Task> {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时返回模拟数据，匹配前端期望的数据结构
      // 判断是否为保时捷任务（包含task_开头的ID或者ID为1）
      const isPorscheTask = taskId === '1' || taskId.includes('task_');

      const task: Task = {
        id: taskId,
        title: isPorscheTask ? '保时捷911销售对练' : '示例任务',
        description: isPorscheTask ? '保时捷911销售对练场景' : '这是一个示例任务',
        industry: isPorscheTask ? 'automotive' : 'technology',
        difficulty: isPorscheTask ? 'intermediate' : 'beginner',
        status: 'published',
        courseCode: isPorscheTask ? 'ABC123' : 'TEST01', // 添加课程代码
        createdBy: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          // 保持原有结构用于兼容性
          scenario: isPorscheTask ? '客户初次到店咨询保时捷911' : '销售场景',
          customerProfile: {
            name: '张三',
            company: 'ABC公司',
            position: '采购经理',
            background: isPorscheTask ? '您好！我对保时捷911很感兴趣，但还有一些疑虑，希望您能帮我解答一下。' : '有5年采购经验',
            painPoints: ['成本控制', '供应商管理'],
            goals: ['降低采购成本', '提高效率']
          },
          objectives: ['建立信任', '了解需求'],
          evaluationCriteria: [
            {
              category: '沟通技巧',
              weight: 30,
              description: '语言表达清晰度'
            }
          ],
          // 添加前端期望的嵌套结构
          basic: {
            title: isPorscheTask ? '保时捷911销售对练' : '示例任务',
            description: isPorscheTask ? '保时捷911销售对练场景' : '这是一个示例任务',
            industry: isPorscheTask ? 'automotive' : 'technology',
            difficulty: isPorscheTask ? 'intermediate' : 'beginner'
          },
          customer: {
            personality: isPorscheTask ? 'hesitant' : 'analytical',
            knowledgeLevel: 'basic',
            background: isPorscheTask ? '您好！我对保时捷911很感兴趣，但还有一些疑虑，希望您能帮我解答一下。' : '有5年采购经验',
            specialRequirements: isPorscheTask ? '对价格比较敏感，需要详细了解性价比' : undefined
          },
          scenarioDetails: {
            channel: 'offline',
            stage: 'first_contact',
            description: isPorscheTask ? '客户初次到店咨询保时捷911' : '销售场景',
            objectives: ['建立信任', '了解需求', '介绍产品优势']
          },
          knowledge: {
            productFiles: [],
            competitorFiles: [],
            methodology: 'consultative_selling'
          },
          prompt: isPorscheTask ?
            '你是一个对保时捷911感兴趣但有疑虑的潜在客户。你关心价格、性能和实用性。请与销售人员进行自然对话。' :
            '你是一个潜在客户，请与销售人员进行自然对话。',
          bot: {
            status: 'ready' as const,
            botId: isPorscheTask ? 'porsche_911_bot' : undefined
          }
        }
      };

      return task;
    } catch (error) {
      throw {
        status: HTTP_STATUS.NOT_FOUND,
        message: ERROR_MESSAGES.TASK_NOT_FOUND
      };
    }
  }

  // 创建任务
  async createTask(userId: number, taskData: any): Promise<Task> {
    try {
      // 从嵌套结构中提取基础信息
      const { basic, customer, scenario, knowledge, prompt, bot, ...otherData } = taskData;

      // 构建符合Task接口的数据结构
      const task: Task = {
        id: `task_${Date.now()}`,
        title: basic.title,
        description: basic.description,
        industry: basic.industry,
        difficulty: basic.difficulty,
        status: 'draft',
        createdBy: userId.toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          scenario: scenario.description || '销售场景',
          customerProfile: {
            name: 'Potential Customer', // 默认名称
            company: 'Target Company',
            position: 'Decision Maker',
            background: customer.background,
            // 确保保存关键字段
            personality: typeof customer.personality === 'string' ? [customer.personality] : customer.personality,
            painPoints: customer.specialRequirements ? [customer.specialRequirements] : [], // 简单映射，实际可能需要更复杂的解析
            goals: scenario.objectives || []
          },
          // 保存完整的原始数据，以便前端可以回溯
          basic,
          customer,
          // scenario, // Removed duplicate
          knowledge,
          prompt,
          bot,
          
          objectives: scenario.objectives || [],
          evaluationCriteria: [
            {
              category: '沟通技巧',
              weight: 30,
              description: '语言表达和沟通能力'
            },
            {
              category: '产品知识',
              weight: 25,
              description: '对产品的了解程度'
            },
            {
              category: '客户理解',
              weight: 25,
              description: '对客户需求的把握'
            },
            {
              category: '销售技巧',
              weight: 20,
              description: '销售方法和技巧运用'
            }
          ],
          timeLimit: 30, // 默认30分钟
          resources: knowledge.methodology ? [knowledge.methodology] : []
        }
      };


      return task;
    } catch (error) {
      console.error('创建任务失败:', error);
      throw error;
    }
  }

  // 更新任务
  async updateTask(taskId: string, userId: number, updateData: any): Promise<Task> {
    try {
      // 检查任务是否存在和权限
      const existingTask = await this.getTaskById(taskId);

      if (existingTask.createdBy !== userId.toString()) {
        throw {
          status: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN
        };
      }

      // 这里应该使用Prisma更新任务
      const updatedTask: Task = {
        ...existingTask,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      return updatedTask;
    } catch (error) {
      throw error;
    }
  }

  // 删除任务
  async deleteTask(taskId: string, userId: number): Promise<void> {
    try {
      // 检查任务是否存在和权限
      const existingTask = await this.getTaskById(taskId);

      if (existingTask.createdBy !== userId.toString()) {
        throw {
          status: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN
        };
      }

      // 这里应该使用Prisma删除任务
    } catch (error) {
      throw error;
    }
  }

  // 发布任务
  async publishTask(taskId: string, userId: number): Promise<Task> {
    try {
      // 检查任务是否存在和权限
      const existingTask = await this.getTaskById(taskId);

      if (existingTask.createdBy !== userId.toString()) {
        throw {
          status: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN
        };
      }

      // 生成课程代码（如果还没有）
      let courseCode = existingTask.courseCode;
      if (!courseCode) {
        courseCode = await generateUniqueCourseCode(async (code: string) => {
          // 检查课程代码是否已存在
          // 这里应该使用Prisma查询数据库
          // 临时返回false，表示不存在
          return false;
        });
      }

      // 自动创建并发布 Bot
      let botId = '';
      const taskData = existingTask.data as any;

      // 检查是否已经有 Bot ID
      if (taskData.bot && taskData.bot.botId) {
        botId = taskData.bot.botId;
      } else {
        try {
          // 调用 AIService 创建 Bot
          const systemPrompt = taskData.prompt || '您是一个销售助手';
          botId = await this.aiService.createAndPublishBot(existingTask.title, systemPrompt);

        } catch (error) {
          console.error('Failed to create bot during task publish:', error);
          // 即使创建 Bot 失败，也继续发布流程，但记录错误
        }
      }

      // 更新任务数据，保存 Bot ID
      const updatedData = {
        ...taskData,
        bot: {
          ...taskData.bot,
          botId,
          status: botId ? 'ready' : 'failed'
        }
      };

      const updatedTask = await this.updateTask(taskId, userId, {
        status: TASK_STATUS.PUBLISHED,
        courseCode,
        data: updatedData
      });

      return updatedTask;
    } catch (error) {
      throw error;
    }
  }

  // 通过课程代码获取任务
  async getTaskByCourseCode(courseCode: string): Promise<Task> {
    try {
      // 这里应该使用Prisma查询数据库
      // 临时实现：检查是否为已知的课程代码
      if (courseCode === 'ABC123' || courseCode === 'TEST01') {
        const task = await this.getTaskById('1');
        // 添加课程代码到任务中
        task.courseCode = courseCode;
        return task;
      }

      throw {
        status: HTTP_STATUS.NOT_FOUND,
        message: '课程代码不存在或已过期'
      };
    } catch (error) {
      throw error;
    }
  }

  // 通过课程代码开始练习
  async startPracticeByCourseCode(courseCode: string, userId: number): Promise<{ task: Task; practiceId: string }> {
    try {
      // 获取任务
      const task = await this.getTaskByCourseCode(courseCode);

      // 检查任务状态
      if (task.status !== 'published') {
        throw {
          status: HTTP_STATUS.BAD_REQUEST,
          message: '该课程暂未开放练习'
        };
      }

      // 创建练习会话ID
      const practiceId = `practice_${Date.now()}_${userId}`;

      return {
        task,
        practiceId
      };
    } catch (error) {
      throw error;
    }
  }
}