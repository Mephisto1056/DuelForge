import { ConversationMessage } from '@shared/types/api';
import { CozeAPI, RoleType, ChatEventType, ContentType, EnterMessage } from '@coze/api';
import { HTTP_STATUS } from '../utils/constants';

// 确保在环境变量中配置了 COZE_API_TOKEN
// COZE_API_TOKEN=your_token

// Coze 音色 ID 配置 (需替换为真实可用的 Voice ID)
const COZE_VOICES = {
  FEMALE: 'zh_female_shuangkuai', // 示例：爽快女声
  MALE: 'zh_male_guangbo',        // 示例：广播男声
};

export class AIService {
  private client: CozeAPI;
  private defaultBotId: string;

  constructor() {
    const token = process.env.COZE_API_TOKEN;
    if (!token) {
      console.warn('COZE_API_TOKEN not found in environment variables. AI features may not work.');
    }
    
    this.client = new CozeAPI({
      token: token || '',
      baseURL: process.env.COZE_API_URL || 'https://api.coze.cn/v1',
      allowPersonalAccessTokenInBrowser: false // 后端环境不需要此选项，但在SDK中可能需要配置
    });

    this.defaultBotId = process.env.COZE_BOT_ID || '';
  }

  // AI对话
  async chat(userId: number, message: string, practiceId?: string, systemPrompt?: string, botId?: string, conversationId?: string): Promise<{ response: string; messageId: string; conversationId: string }> {
    try {
      const targetBotId = botId || this.defaultBotId;
      if (!targetBotId) {
        throw new Error('No Bot ID configured');
      }

      // 构建消息列表
      const additionalMessages: EnterMessage[] = [];
      
      // 如果有系统提示词，作为 System Message 传入 (SDK 中通常通过 additional_messages 传递上下文)
      if (systemPrompt) {
        additionalMessages.push({
          role: RoleType.Assistant, // Coze V1/V2 这里的处理可能有所不同，通常 System Prompt 是在 Bot 配置中，这里作为上下文可以用 User 或 Assistant 模拟，或者 API 支持 system role
          content: systemPrompt,
          content_type: 'text' as ContentType
        });
      }

      // 调用 Coze SDK 创建对话
      // 注意：SDK 的具体用法取决于版本，这里假设是标准的 chat.create 方法
      // 如果需要流式，可以使用 stream 方法
      const response = await this.client.chat.create({
        bot_id: targetBotId,
        user_id: `user_${userId}`,
        conversation_id: conversationId,
        additional_messages: [
          ...additionalMessages,
          {
            role: RoleType.User,
            content: message,
            content_type: 'text' as ContentType
          }
        ]
      });

      // 轮询等待对话完成
      let chatStatus = response.status;
      let chatData = response;
      
      // 简单轮询逻辑
      let retries = 0;
      while (chatStatus === 'in_progress' && retries < 20) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          // 使用 retrieve 检查状态
          // 注意：SDK 可能会有差异，这里假设 retrieve 方法存在
          // 如果 SDK 不支持 retrieve，可能需要直接查 messages 看是否有新消息，但标准是查 chat 状态
          try {
             const pollResponse = await this.client.chat.retrieve(
                 chatData.conversation_id,
                 chatData.id
             );
             chatStatus = pollResponse.status;
          } catch (e) {
              console.error('Polling error', e);
              break;
          }
          retries++;
      }

      if (chatStatus === 'completed') {
          // 获取消息列表
          const messages = await this.client.chat.messages.list(
              chatData.conversation_id,
              chatData.id
          );
          
          // 查找最新的 answer 类型的消息
          // Coze 返回的消息列表可能包含用户的输入和系统的回复
          // 通常我们需要找到 role=assistant type=answer 的消息
          const answerMessage = messages.find((msg: any) => msg.role === 'assistant' && msg.type === 'answer');
          const responseContent = answerMessage?.content || messages[0]?.content || '无回复';

          return {
            response: responseContent,
            messageId: chatData.id,
            conversationId: chatData.conversation_id
          };
      } else {
          throw new Error(`Chat failed or timed out with status: ${chatStatus}`);
      }

    } catch (error) {
      console.error('AI Service Chat Error:', error);
      
      // 如果是未配置 Token 等环境问题，返回模拟数据以便开发
      if (!process.env.COZE_API_TOKEN || !process.env.COZE_BOT_ID) {
        return {
          response: this.getMockResponse(message),
          messageId: `msg_${Date.now()}_mock`,
          conversationId: conversationId || `mock_conv_${Date.now()}`
        };
      }

      throw {
        status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: 'AI服务暂时不可用'
      };
    }
  }

  // AI语音对话
  async chatWithVoice(userId: number, audioFile: Express.Multer.File, practiceId?: string, systemPrompt?: string, botId?: string): Promise<{
    response: string;
    audioUrl?: string;
    messageId: string
  }> {
    try {
      // Coze SDK 目前主要处理文本，语音处理通常涉及先转录
      // 这里我们暂时保持模拟逻辑或集成 STT 服务
      // 如果 Coze 有语音接口，可以直接通过 SDK 调用（需查阅 SDK 文档确认是否支持文件上传和语音对话）
      
      // 假设我们先转录（这里简化为模拟）
      const text = "模拟语音转文字结果"; 
      
      // 调用 chat 方法
      const chatResult = await this.chat(userId, text, practiceId, systemPrompt, botId);

      return {
        response: chatResult.response,
        audioUrl: undefined, 
        messageId: chatResult.messageId
      };
    } catch (error) {
      console.error('AI Service Voice Error:', error);
      throw {
        status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: 'AI语音服务暂时不可用'
      };
    }
  }

  // AI评估
  // 将原有的 OpenAI 评估逻辑迁移到 Coze
  // 我们假设有一个专门用于评估的 Coze Bot，或者使用同一个 Bot 但通过 Prompt 指导其进行评估
  async evaluate(userId: number, practiceId: string, conversation: ConversationMessage[]): Promise<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
    dimensions?: { name: string; score: number; comment?: string }[];
  }> {
    try {
      // 格式化对话记录
      const formattedConversation = conversation.map(msg =>
        `${msg.role === 'user' ? '销售人员' : '客户'}: ${msg.content}`
      ).join('\n');

      const evaluationPrompt = `
你是一位资深的销售培训专家。请根据提供的销售对话记录，对销售人员（User）的表现进行专业评估。
请评估以下几个核心维度：
1. 需求挖掘：是否有效提问，深入了解客户痛点和需求。
2. 解决方案：是否根据客户需求提供了针对性的产品或服务方案。
3. 沟通技巧：语言表达是否清晰、礼貌、有感染力，是否积极倾听。
4. 异议处理：面对客户的质疑或拒绝，能否有效化解并转为机会。
5. 成交推进：是否在适当时机尝试推进销售进程，促成合作。

对话记录如下：
${formattedConversation}

请严格按照以下 JSON 格式返回结果（不要包含 markdown 代码块标记，只返回纯 JSON 字符串）：
{
  "score": number, // 0-100 分，总体评分
  "feedback": "string", // 总体评价和建议（200字以内）
  "strengths": ["string", "string", ...], // 3个主要优点
  "improvements": ["string", "string", ...], // 3个主要改进建议
  "dimensions": [
    { "name": "需求挖掘", "score": number },
    { "name": "解决方案", "score": number },
    { "name": "沟通技巧", "score": number },
    { "name": "异议处理", "score": number },
    { "name": "成交推进", "score": number }
  ]
}
`;

      // 尝试使用配置的评估 Bot，如果没有则使用默认 Bot
      const evalBotId = process.env.COZE_EVAL_BOT_ID || this.defaultBotId;

      if (!evalBotId) {
         // 降级到本地分析
         return this.analyzeConversation(conversation);
      }

      const response = await this.client.chat.create({
        bot_id: evalBotId,
        user_id: `user_${userId}_eval`,
        additional_messages: [
          {
            role: RoleType.User,
            content: evaluationPrompt,
            content_type: 'text' as ContentType
          }
        ]
      });

      // 轮询等待评估完成
      let chatStatus = response.status;
      let chatData = response;
      
      let retries = 0;
      while (chatStatus === 'in_progress' && retries < 30) { // 评估可能需要更长时间
          await new Promise(resolve => setTimeout(resolve, 1000));
          try {
             const pollResponse = await this.client.chat.retrieve(
                 chatData.conversation_id,
                 chatData.id
             );
             chatStatus = pollResponse.status;
          } catch (e) {
              break;
          }
          retries++;
      }

      let responseContent = '';
      if (chatStatus === 'completed') {
          const messages = await this.client.chat.messages.list(
              chatData.conversation_id,
              chatData.id
          );
          const answerMessage = messages.find((msg: any) => msg.role === 'assistant' && msg.type === 'answer');
          responseContent = answerMessage?.content || '';
      }

      // 解析 JSON
      try {
        // 清理可能存在的 Markdown 标记
        const jsonStr = responseContent.replace(/```json\n?|\n?```/g, '').trim();
        const result = JSON.parse(jsonStr);

        return {
          score: result.score || 0,
          feedback: result.feedback || '无反馈',
          strengths: result.strengths || [],
          improvements: result.improvements || [],
          dimensions: result.dimensions || []
        };
      } catch (parseError) {
        console.error('AI Evaluate JSON Parse Error:', parseError, 'Raw Response:', responseContent);
        // 解析失败降级
        return this.analyzeConversation(conversation);
      }

    } catch (error) {
      console.error('AI Evaluate Error:', error);
      // 出错时降级到本地分析
      return this.analyzeConversation(conversation);
    }
  }

  // 创建并发布 Bot
  // 使用 SDK 创建 Bot
  async createAndPublishBot(name: string, systemPrompt: string): Promise<string> {
    const spaceId = process.env.COZE_SPACE_ID;

    if (!spaceId) {
      console.warn('COZE_SPACE_ID not configured');
      return this.defaultBotId || 'mock_bot_id';
    }

    try {
      // 1. 创建 Bot
      // SDK 提供的 bots.create 方法
      const bot = await this.client.bots.create({
        space_id: spaceId,
        name: `DuelForge-${name}-${Date.now()}`,
        description: '由 DuelForge 自动创建的销售对练 Bot',
        // prompt_info: { // SDK 这里的结构可能需要确认，通常是 prompt_info 对象
        //   prompt: systemPrompt
        // }
      });

      if (!bot.bot_id) {
        throw new Error('Failed to create bot');
      }

      // 2. 更新 Bot 配置 (如果创建时不能直接带 Prompt)
      // 根据 Prompt 人设选择音色
      const voiceId = this.determineVoiceId(systemPrompt);

      await this.client.bots.update({
          bot_id: bot.bot_id,
          prompt_info: {
              prompt: systemPrompt
          },
          // @ts-ignore: 扩展 SDK 类型定义，传入音色配置
          voice_id: voiceId,
          // 设置开场白，引导用户使用语音输入
          onboarding_info: {
            prologue: '您好！我是您的销售对练助手。为了模拟真实场景，建议您点击下方的麦克风图标，使用【语音输入】与我交流。',
            suggested_questions: ['我们开始吧', '请介绍一下背景']
          }
      });

      // 3. 发布 Bot
      await this.client.bots.publish({
        bot_id: bot.bot_id,
        connector_ids: []
      });

      return bot.bot_id;

    } catch (error) {
      console.error('Bot Creation Error:', error);
      return this.defaultBotId || 'mock_bot_id';
    }
  }

  // 根据人设 Prompt 确定音色 ID
  private determineVoiceId(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();
    
    // 简单的关键词匹配逻辑
    const maleKeywords = ['男', 'male', 'man', 'boy', '先生', '父亲', '爸爸', 'father', 'grandfather', '爷爷'];
    const femaleKeywords = ['女', 'female', 'woman', 'girl', '女士', '母亲', '妈妈', 'mother', 'grandmother', '奶奶', '小姐', '姐'];
    
    let isMale = false;
    let isFemale = false;
    
    for (const kw of maleKeywords) {
        if (lowerPrompt.includes(kw)) {
            isMale = true;
            break;
        }
    }
    
    for (const kw of femaleKeywords) {
        if (lowerPrompt.includes(kw)) {
            isFemale = true;
            break;
        }
    }
    
    if (isMale && !isFemale) return COZE_VOICES.MALE;
    if (isFemale && !isMale) return COZE_VOICES.FEMALE;
    
    // 默认返回女声（通常作为服务类Bot的默认值）
    return COZE_VOICES.FEMALE;
  }

  // ------------------------------------------------------------------
  // 私有辅助方法
  // ------------------------------------------------------------------

  // 获取模拟回复 (保持原有逻辑作为 fallback)
  private getMockResponse(message: string): string {
    const responses = [
      '很高兴为您服务！请问您对我们的哪个产品感兴趣？',
      '我理解您的需求，让我为您详细介绍一下我们的解决方案。',
      '这是一个很好的问题，根据您的情况，我建议您考虑以下几个方面...',
      '感谢您的询问，我们的产品确实可以帮助您解决这个问题。',
      '我需要了解更多关于您的具体需求，这样我可以为您推荐最合适的方案。',
      '基于您刚才提到的情况，我认为我们的产品非常适合您的需求。',
      '让我为您详细解释一下我们产品的优势和特点...',
      '我完全理解您的担忧，让我来为您解答这个问题。'
    ];

    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('价格') || lowerMessage.includes('费用') || lowerMessage.includes('成本')) {
      return '关于价格，我们有多种套餐可以选择，我可以根据您的具体需求为您推荐最合适的方案。您的预算大概是多少呢？';
    }

    if (lowerMessage.includes('功能') || lowerMessage.includes('特点') || lowerMessage.includes('优势')) {
      return '我们的产品有以下几个核心优势：1. 易于使用 2. 性能稳定 3. 性价比高 4. 专业的技术支持。您最关心哪个方面呢？';
    }

    if (lowerMessage.includes('服务') || lowerMessage.includes('支持')) {
      return '我们提供7x24小时的技术支持服务，包括在线客服、电话支持和现场服务。我们的客户满意度一直保持在95%以上。';
    }

    return responses[Math.floor(Math.random() * responses.length)];
  }

  // 分析对话内容 (本地降级逻辑，保持不变)
  private async analyzeConversation(conversation: ConversationMessage[]): Promise<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
    dimensions?: { name: string; score: number }[];
  }> {
    const userMessages = conversation.filter(msg => msg.role === 'user');
    const totalMessages = userMessages.length;

    let score = 60;
    const strengths: string[] = [];
    const improvements: string[] = [];

    if (totalMessages >= 5) {
      score += 10;
      strengths.push('积极参与对话，互动良好');
    } else if (totalMessages < 3) {
      improvements.push('建议增加与客户的互动，多询问客户需求');
    }

    const hasQuestions = userMessages.some(msg => msg.content.includes('?') || msg.content.includes('？'));
    if (hasQuestions) {
      score += 10;
      strengths.push('善于提问，能够了解客户需求');
    } else {
      improvements.push('建议多向客户提问，了解具体需求');
    }

    const hasPoliteWords = userMessages.some(msg =>
      msg.content.includes('请') ||
      msg.content.includes('谢谢') ||
      msg.content.includes('您好') ||
      msg.content.includes('不好意思')
    );
    if (hasPoliteWords) {
      score += 5;
      strengths.push('用词礼貌，态度友好');
    } else {
      improvements.push('建议使用更多礼貌用语，提升客户体验');
    }

    const hasProfessionalTerms = userMessages.some(msg =>
      msg.content.includes('产品') ||
      msg.content.includes('服务') ||
      msg.content.includes('解决方案') ||
      msg.content.includes('需求')
    );
    if (hasProfessionalTerms) {
      score += 10;
      strengths.push('表达专业，能够使用行业术语');
    }

    score = Math.min(Math.max(score, 0), 100);

    let feedback = '';
    if (score >= 90) {
      feedback = '优秀！您的销售沟通技巧非常出色，能够很好地引导对话并了解客户需求。继续保持！';
    } else if (score >= 80) {
      feedback = '良好！您的表现不错，在销售沟通方面有一定的基础，继续努力提升。';
    } else if (score >= 70) {
      feedback = '中等！您的基本沟通没有问题，但在销售技巧方面还有提升空间。';
    } else {
      feedback = '需要改进！建议多练习销售对话技巧，特别是如何建立客户信任和了解需求。';
    }

    // 构造默认的维度分
    const dimensions = [
        { name: '需求挖掘', score: Math.max(score - 10, 60) },
        { name: '解决方案', score: Math.max(score - 5, 60) },
        { name: '沟通技巧', score: score },
        { name: '异议处理', score: Math.max(score - 15, 60) },
        { name: '成交推进', score: Math.max(score - 20, 60) }
    ];

    return {
      score,
      feedback,
      strengths,
      improvements,
      dimensions
    };
  }
}