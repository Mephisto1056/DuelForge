// API相关常量
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    PROFILE: '/api/auth/profile'
  },
  USERS: {
    LIST: '/api/users',
    DETAIL: '/api/users/:id',
    UPDATE: '/api/users/:id',
    DELETE: '/api/users/:id'
  },
  TASKS: {
    LIST: '/api/tasks',
    CREATE: '/api/tasks',
    DETAIL: '/api/tasks/:id',
    UPDATE: '/api/tasks/:id',
    DELETE: '/api/tasks/:id',
    PUBLISH: '/api/tasks/:id/publish'
  },
  PRACTICE: {
    START: '/api/practice/start',
    LIST: '/api/practice',
    DETAIL: '/api/practice/:id',
    MESSAGE: '/api/practice/:id/message',
    END: '/api/practice/:id/end'
  },
  AI: {
    CHAT: '/api/ai/chat',
    EVALUATE: '/api/ai/evaluate'
  }
} as const;

// HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500
} as const;

// 用户角色
export const USER_ROLES = {
  TRAINEE: 'trainee',
  MENTOR: 'mentor',
  ADMIN: 'admin'
} as const;

// 任务状态
export const TASK_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived'
} as const;

// 练习状态
export const PRACTICE_STATUS = {
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned'
} as const;

// 消息类型
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file'
} as const;

// 消息角色
export const MESSAGE_ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
} as const;

// 难度等级
export const DIFFICULTY_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert'
} as const;

// 行业类型
export const INDUSTRIES = {
  TECHNOLOGY: 'technology',
  FINANCE: 'finance',
  HEALTHCARE: 'healthcare',
  EDUCATION: 'education',
  RETAIL: 'retail',
  MANUFACTURING: 'manufacturing',
  REAL_ESTATE: 'real_estate',
  CONSULTING: 'consulting',
  OTHER: 'other'
} as const;

// 文件上传限制
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  UPLOAD_PATH: '/uploads'
} as const;

// 分页默认值
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
} as const;

// JWT配置
export const JWT = {
  ACCESS_TOKEN_EXPIRES: '1h',
  REFRESH_TOKEN_EXPIRES: '7d'
} as const;

// 错误消息
export const ERROR_MESSAGES = {
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '权限不足',
  NOT_FOUND: '资源不存在',
  VALIDATION_ERROR: '数据验证失败',
  INTERNAL_ERROR: '服务器内部错误',
  INVALID_CREDENTIALS: '用户名或密码错误',
  USER_EXISTS: '用户已存在',
  TASK_NOT_FOUND: '任务不存在',
  PRACTICE_NOT_FOUND: '练习记录不存在',
  FILE_TOO_LARGE: '文件大小超出限制',
  INVALID_FILE_TYPE: '不支持的文件类型'
} as const;

// 成功消息
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: '登录成功',
  REGISTER_SUCCESS: '注册成功',
  LOGOUT_SUCCESS: '退出成功',
  TASK_CREATED: '任务创建成功',
  TASK_UPDATED: '任务更新成功',
  TASK_DELETED: '任务删除成功',
  PRACTICE_STARTED: '练习开始',
  PRACTICE_ENDED: '练习结束',
  MESSAGE_SENT: '消息发送成功',
  FILE_UPLOADED: '文件上传成功'
} as const;