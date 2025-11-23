export default {
  // 通用
  common: {
    confirm: '确认',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    add: '添加',
    search: '搜索',
    reset: '重置',
    submit: '提交',
    back: '返回',
    next: '下一步',
    prev: '上一步',
    loading: '加载中...',
    success: '操作成功',
    error: '操作失败',
    warning: '警告',
    info: '提示',
    welcome: '欢迎'
  },
  
  // 导航
  nav: {
    dashboard: '仪表盘',
    trainee: '学员中心',
    mentor: '讲师中心',
    taskCreate: '创建任务',
    practice: 'AI对练',
    profile: '个人资料',
    logout: '退出登录'
  },
  
  // 认证
  auth: {
    login: '登录',
    register: '注册',
    username: '用户名',
    email: '邮箱',
    phone: '手机号',
    password: '密码',
    confirmPassword: '确认密码',
    forgotPassword: '忘记密码',
    loginSuccess: '登录成功',
    loginFailed: '登录失败',
    registerSuccess: '注册成功',
    registerFailed: '注册失败',
    invalidCredentials: '用户名或密码错误',
    passwordMismatch: '两次输入的密码不一致',
    emailRequired: '请输入邮箱',
    passwordRequired: '请输入密码',
    phoneRequired: '请输入手机号'
  },
  
  // 用户角色
  role: {
    trainee: '学员',
    mentor: '讲师',
    admin: '管理员'
  },
  
  // 任务相关
  task: {
    create: '创建任务',
    title: '任务标题',
    description: '任务描述',
    industry: '行业',
    customerType: '客户类型',
    difficulty: '难度',
    status: '状态',
    createdAt: '创建时间',
    updatedAt: '更新时间'
  },
  
  // 任务创建
  taskCreate: {
    // 步骤
    steps: {
      basic: '基础信息',
      customer: '客户角色',
      scenario: '销售场景',
      knowledge: '知识库',
      preview: '预览确认'
    },
    
    // 基础信息
    basic: {
      title: '任务标题',
      description: '任务描述',
      industry: '行业背景',
      difficulty: '难度等级',
      titlePlaceholder: '请输入任务标题',
      descriptionPlaceholder: '请输入任务描述'
    },
    
    // 客户角色
    customer: {
      personality: '客户性格',
      knowledgeLevel: '认知水平',
      background: '客户背景',
      specialRequirements: '特殊需求',
      backgroundPlaceholder: '请描述客户的具体背景信息，如年龄、职业、需求等',
      requirementsPlaceholder: '客户的特殊需求或关注点（可选）'
    },
    
    // 销售场景
    scenario: {
      channel: '沟通渠道',
      stage: '销售阶段',
      description: '场景描述',
      objectives: '目标设定',
      descriptionPlaceholder: '请描述具体的销售场景和情境'
    },
    
    // 知识库
    knowledge: {
      productFiles: '产品信息',
      competitorFiles: '竞品信息',
      methodology: '销售方法论',
      customMethodology: '自定义方法论',
      uploadProduct: '上传产品资料',
      uploadCompetitor: '上传竞品资料',
      uploadTip: '支持 PDF、Word、TXT 格式，单个文件不超过 10MB',
      competitorTip: '上传主要竞品的优劣势对比分析（可选）',
      methodologyPlaceholder: '请描述您的销售方法论和评估标准'
    },
    
    // 预览
    preview: {
      taskInfo: '任务信息',
      customerRole: '客户角色',
      salesScenario: '销售场景',
      generatedPrompt: '生成的Prompt',
      regeneratePrompt: '重新生成Prompt'
    },
    
    // 操作
    actions: {
      nextStep: '下一步',
      prevStep: '上一步',
      createTask: '创建任务',
      reset: '重置',
      confirmCreate: '确定要创建这个任务吗？',
      confirmReset: '确定要重置所有表单数据吗？此操作不可恢复。',
      createSuccess: '任务创建成功！',
      createFailed: '创建任务失败',
      resetSuccess: '表单已重置',
      promptRegenerated: 'Prompt已重新生成'
    }
  },
  
  // 对练相关
  practice: {
    start: '开始对练',
    end: '结束对练',
    pause: '暂停',
    resume: '继续',
    recording: '录音中',
    thinking: 'AI思考中...',
    sendMessage: '发送消息',
    inputPlaceholder: '请输入您的回复...'
  },
  
  // 评估相关
  evaluation: {
    score: '评分',
    feedback: '反馈',
    aiAnalysis: 'AI分析',
    mentorComment: '讲师评语',
    strengths: '优势',
    improvements: '改进建议',
    keyPoints: '关键要点',
    coverage: '覆盖率'
  },
  
  // 仪表盘
  dashboard: {
    overview: '概览',
    recentTasks: '最近任务',
    statistics: '统计数据',
    progress: '进度',
    ranking: '排行榜',
    achievements: '成就'
  }
}