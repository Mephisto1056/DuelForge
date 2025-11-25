// 共享的API类型定义
export interface ApiResponse<T> {
  httpCode: number;
  message: string;
  result: T;
  timestamp: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'trainee' | 'mentor' | 'admin';
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  industry: string;
  difficulty: string;
  status: 'draft' | 'published' | 'archived';
  courseCode?: string; // 课程代码，6位英文数字组合
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  data: TaskData;
}

export interface TaskData {
  scenario: string;
  customerProfile: {
    name: string;
    company: string;
    position: string;
    background: string;
    painPoints: string[];
    goals: string[];
    personality?: string[] | string; // 添加 personality 字段
  };
  objectives: string[];
  evaluationCriteria: {
    category: string;
    weight: number;
    description: string;
  }[];
  timeLimit?: number;
  resources?: string[];
  // 扩展字段以支持前端期望的嵌套结构
  basic?: {
    title: string;
    description: string;
    industry: string;
    difficulty: string;
  };
  customer?: {
    personality: string;
    knowledgeLevel: string;
    background: string;
    specialRequirements?: string;
  };
  scenarioDetails?: {
    channel: string;
    stage: string;
    description: string;
    objectives: string[];
  };
  knowledge?: {
    productFiles: any[];
    competitorFiles: any[];
    methodology: string;
    customMethodology?: string;
  };
  prompt?: string;
  bot?: {
    botId?: string;
    botName?: string;
    botUrl?: string;
    status: 'creating' | 'ready' | 'failed';
    createdAt?: string;
    error?: string;
    spaceId?: string;
    description?: string;
    promptInfo?: {
      prompt: string;
      variables?: any[];
    };
  };
}

export interface Practice {
  id: string;
  taskId: string;
  userId: number;
  status: 'in_progress' | 'pending_review' | 'completed' | 'abandoned';
  startTime: string;
  endTime?: string;

  // 综合评分/最终评分
  score?: number;
  feedback?: string;

  // AI评分详情
  aiScore?: number;
  aiFeedback?: string;
  aiAnalysis?: {
    strengths: string[];
    improvements: string[];
    dimensions: { name: string; score: number; comment?: string }[];
  };

  // 讲师评分详情
  mentorScore?: number;
  mentorFeedback?: string;

  conversation: ConversationMessage[];
  cozeConversationId?: string; // Coze 对话 ID
  messages?: ConversationMessage[]; // 添加前端期望的messages字段
  task?: Task; // 添加关联的任务信息
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    type?: 'text' | 'image' | 'file';
    fileName?: string;
    fileSize?: number;
    duration?: number;
    audioUrl?: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: 'trainee' | 'mentor';
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  industry: string;
  difficulty: string;
  data: TaskData;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  status?: 'draft' | 'published' | 'archived';
}

export interface StartPracticeRequest {
  taskId: string;
}

export interface SendMessageRequest {
  practiceId: string;
  content: string;
  type?: 'text' | 'image' | 'file';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// 错误类型
export interface ApiError {
  httpCode: number;
  message: string;
  details?: any;
  timestamp: number;
}

// 文件上传类型
export interface FileUploadResponse {
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  url: string;
}