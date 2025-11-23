import { beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';

// 测试环境设置
beforeAll(async () => {
  // 设置测试环境变量
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/duelforge_test';
  
  console.log('🧪 测试环境初始化完成');
});

afterAll(async () => {
  console.log('🧪 测试环境清理完成');
});

beforeEach(async () => {
  // 每个测试前的设置
});

afterEach(async () => {
  // 每个测试后的清理
});

// 全局测试工具函数
global.testUtils = {
  // 创建测试用户
  createTestUser: () => ({
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    role: 'trainee' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }),
  
  // 创建测试任务
  createTestTask: () => ({
    id: 'test-task-1',
    title: '测试任务',
    description: '这是一个测试任务',
    industry: 'technology',
    difficulty: 'beginner',
    status: 'published' as const,
    createdBy: '1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    data: {
      scenario: '测试场景',
      customerProfile: {
        name: '测试客户',
        company: '测试公司',
        position: '测试职位',
        background: '测试背景',
        painPoints: ['测试痛点'],
        goals: ['测试目标']
      },
      objectives: ['测试目标'],
      evaluationCriteria: [{
        category: '测试分类',
        weight: 100,
        description: '测试描述'
      }]
    }
  })
};

// 扩展全局类型
declare global {
  var testUtils: {
    createTestUser: () => any;
    createTestTask: () => any;
  };
}