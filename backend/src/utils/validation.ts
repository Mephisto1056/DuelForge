// 登录验证模式
export const loginSchema = {
  email: {
    required: true,
    type: 'email' as const
  },
  password: {
    required: true,
    type: 'string' as const,
    minLength: 6
  }
};

// 注册验证模式
export const registerSchema = {
  username: {
    required: true,
    type: 'string' as const,
    minLength: 2,
    maxLength: 50
  },
  email: {
    required: true,
    type: 'email' as const
  },
  password: {
    required: true,
    type: 'string' as const,
    minLength: 6,
    maxLength: 100
  },
  role: {
    required: true,
    type: 'string' as const
  }
};

// 创建任务验证模式 - 支持嵌套数据结构
export const createTaskSchema = {
  basic: {
    required: true,
    type: 'object' as const,
    properties: {
      title: {
        required: true,
        type: 'string' as const,
        minLength: 1,
        maxLength: 200
      },
      description: {
        required: true,
        type: 'string' as const,
        minLength: 1,
        maxLength: 1000
      },
      industry: {
        required: true,
        type: 'string' as const
      },
      difficulty: {
        required: true,
        type: 'string' as const
      }
    }
  },
  customer: {
    required: true,
    type: 'object' as const,
    properties: {
      personality: {
        required: true,
        type: 'string' as const
      },
      knowledgeLevel: {
        required: true,
        type: 'string' as const
      },
      background: {
        required: true,
        type: 'string' as const,
        minLength: 1,
        maxLength: 500
      },
      specialRequirements: {
        type: 'string' as const,
        maxLength: 300
      }
    }
  },
  scenario: {
    required: true,
    type: 'object' as const,
    properties: {
      channel: {
        required: true,
        type: 'string' as const
      },
      stage: {
        required: true,
        type: 'string' as const
      },
      description: {
        required: true,
        type: 'string' as const,
        minLength: 1,
        maxLength: 500
      },
      objectives: {
        required: true,
        type: 'array' as const
      }
    }
  },
  knowledge: {
    required: true,
    type: 'object' as const,
    properties: {
      methodology: {
        type: 'string' as const
      },
      customMethodology: {
        type: 'string' as const,
        maxLength: 1000
      }
    }
  },
  prompt: {
    required: true,
    type: 'string' as const,
    minLength: 1
  }
};

// 更新任务验证模式
export const updateTaskSchema = {
  title: {
    type: 'string' as const,
    minLength: 1,
    maxLength: 200
  },
  description: {
    type: 'string' as const,
    minLength: 1,
    maxLength: 1000
  },
  industry: {
    type: 'string' as const
  },
  difficulty: {
    type: 'string' as const
  },
  status: {
    type: 'string' as const
  }
};

// 开始练习验证模式
export const startPracticeSchema = {
  taskId: {
    required: true,
    type: 'string' as const
  }
};

// 发送消息验证模式
export const sendMessageSchema = {
  content: {
    required: true,
    type: 'string' as const,
    minLength: 1,
    maxLength: 5000
  },
  type: {
    type: 'string' as const
  }
};

// 更新用户验证模式
export const updateUserSchema = {
  username: {
    type: 'string' as const,
    minLength: 2,
    maxLength: 50
  },
  avatarUrl: {
    type: 'string' as const
  }
};

// AI对话验证模式
export const chatSchema = {
  message: {
    required: true,
    type: 'string' as const,
    minLength: 1,
    maxLength: 5000
  },
  practiceId: {
    type: 'string' as const
  }
};

// AI评估验证模式
export const evaluateSchema = {
  practiceId: {
    required: true,
    type: 'string' as const
  },
  conversation: {
    required: true,
    type: 'array' as const
  }
};