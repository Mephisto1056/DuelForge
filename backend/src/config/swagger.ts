import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

// Swagger配置选项
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DuelForge API',
      version: '1.0.0',
      description: 'DuelForge AI销售对练平台 API 文档',
      contact: {
        name: 'DuelForge Team',
        email: 'support@duelforge.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '开发环境'
      },
      {
        url: 'https://api.duelforge.com',
        description: '生产环境'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            httpCode: {
              type: 'integer',
              description: 'HTTP状态码'
            },
            message: {
              type: 'string',
              description: '响应消息'
            },
            result: {
              description: '响应数据'
            },
            timestamp: {
              type: 'integer',
              description: '时间戳'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '用户ID'
            },
            username: {
              type: 'string',
              description: '用户名'
            },
            email: {
              type: 'string',
              format: 'email',
              description: '邮箱'
            },
            role: {
              type: 'string',
              enum: ['trainee', 'mentor', 'admin'],
              description: '用户角色'
            },
            avatarUrl: {
              type: 'string',
              description: '头像URL'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: '创建时间'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: '更新时间'
            }
          }
        },
        Task: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: '任务ID'
            },
            title: {
              type: 'string',
              description: '任务标题'
            },
            description: {
              type: 'string',
              description: '任务描述'
            },
            industry: {
              type: 'string',
              description: '行业'
            },
            difficulty: {
              type: 'string',
              description: '难度'
            },
            status: {
              type: 'string',
              enum: ['draft', 'published', 'archived'],
              description: '状态'
            },
            createdBy: {
              type: 'string',
              description: '创建者ID'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: '创建时间'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: '更新时间'
            },
            data: {
              type: 'object',
              description: '任务数据'
            }
          }
        },
        Practice: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: '练习ID'
            },
            taskId: {
              type: 'string',
              description: '任务ID'
            },
            userId: {
              type: 'integer',
              description: '用户ID'
            },
            status: {
              type: 'string',
              enum: ['in_progress', 'completed', 'abandoned'],
              description: '状态'
            },
            startTime: {
              type: 'string',
              format: 'date-time',
              description: '开始时间'
            },
            endTime: {
              type: 'string',
              format: 'date-time',
              description: '结束时间'
            },
            score: {
              type: 'number',
              description: '得分'
            },
            feedback: {
              type: 'string',
              description: '反馈'
            },
            conversation: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/ConversationMessage'
              },
              description: '对话记录'
            }
          }
        },
        ConversationMessage: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: '消息ID'
            },
            role: {
              type: 'string',
              enum: ['user', 'assistant', 'system'],
              description: '角色'
            },
            content: {
              type: 'string',
              description: '消息内容'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: '时间戳'
            },
            metadata: {
              type: 'object',
              description: '元数据'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            httpCode: {
              type: 'integer',
              description: 'HTTP状态码'
            },
            message: {
              type: 'string',
              description: '错误消息'
            },
            result: {
              type: 'null',
              description: '错误时结果为null'
            },
            timestamp: {
              type: 'integer',
              description: '时间戳'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.ts', // 路由文件路径
    './src/controllers/*.ts' // 控制器文件路径
  ]
};

// 生成Swagger规范
const specs = swaggerJsdoc(options);

// 设置Swagger UI
export const setupSwagger = (app: Express): void => {
  // Swagger UI选项
  const swaggerOptions = {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'DuelForge API Documentation'
  };

  // 设置API文档路由
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, swaggerOptions));
  
  // 提供JSON格式的API规范
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });

  console.log('📚 API文档已启用:');
  console.log('   - Swagger UI: http://localhost:3000/api-docs');
  console.log('   - JSON规范: http://localhost:3000/api-docs.json');
};

export default specs;