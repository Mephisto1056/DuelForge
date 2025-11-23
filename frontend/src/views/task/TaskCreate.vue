
<template>
  <div class="task-create">
    <div class="page-header">
      <h1>{{ $t('task.create') }}</h1>
      <p>创建AI对练任务，设计客户角色和销售场景</p>
    </div>
    
    <div class="create-content">
      <el-steps :active="currentStep" finish-status="success" align-center>
        <el-step title="基础信息" description="设置任务基本信息" />
        <el-step title="客户角色" description="配置AI客户画像" />
        <el-step title="销售场景" description="设定销售情境" />
        <el-step title="知识库" description="上传相关资料" />
        <el-step title="预览确认" description="生成并预览任务" />
      </el-steps>
      
      <div class="step-content">
        <!-- 步骤1: 基础信息 -->
        <el-card v-show="currentStep === 0" class="step-card">
          <template #header>
            <h3>基础信息设置</h3>
          </template>
          
          <el-form
            ref="basicFormRef"
            :model="taskForm.basic"
            :rules="basicRules"
            label-width="120px"
          >
            <el-form-item label="任务标题" prop="title">
              <el-input
                v-model="taskForm.basic.title"
                placeholder="请输入任务标题"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="任务描述" prop="description">
              <el-input
                v-model="taskForm.basic.description"
                type="textarea"
                :rows="3"
                placeholder="请输入任务描述"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="行业背景" prop="industry">
              <el-select v-model="taskForm.basic.industry" placeholder="请选择行业" @change="handleIndustryChange">
                <el-option label="汽车" value="automotive" />
                <el-option label="医美" value="medical_beauty" />
                <el-option label="保险" value="insurance" />
                <el-option label="房地产" value="real_estate" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="难度等级" prop="difficulty">
              <el-radio-group v-model="taskForm.basic.difficulty">
                <el-radio label="beginner">初级</el-radio>
                <el-radio label="intermediate">中级</el-radio>
                <el-radio label="advanced">高级</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 步骤2: 客户角色设定 -->
        <el-card v-show="currentStep === 1" class="step-card">
          <template #header>
            <h3>AI客户角色设定</h3>
          </template>
          
          <el-form
            ref="customerFormRef"
            :model="taskForm.customer"
            :rules="customerRules"
            label-width="120px"
          >
            <el-form-item label="客户性格" prop="personality">
              <el-select v-model="taskForm.customer.personality" placeholder="请选择客户性格">
                <el-option label="犹豫不决型" value="hesitant" />
                <el-option label="知识渊博型" value="knowledgeable" />
                <el-option label="强势挑战型" value="challenging" />
                <el-option label="健谈友好型" value="friendly" />
                <el-option label="价格敏感型" value="price_sensitive" />
                <el-option label="专业理性型" value="rational" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="认知水平" prop="knowledgeLevel">
              <el-radio-group v-model="taskForm.customer.knowledgeLevel">
                <el-radio label="novice">完全不了解</el-radio>
                <el-radio label="basic">初步了解</el-radio>
                <el-radio label="experienced">深入了解</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="客户背景" prop="background">
              <el-input
                v-model="taskForm.customer.background"
                type="textarea"
                :rows="4"
                placeholder="请描述客户的具体背景信息，如年龄、职业、需求等"
                maxlength="300"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="特殊需求" prop="specialRequirements">
              <el-input
                v-model="taskForm.customer.specialRequirements"
                type="textarea"
                :rows="3"
                placeholder="客户的特殊需求或关注点（可选）"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 步骤3: 销售场景配置 -->
        <el-card v-show="currentStep === 2" class="step-card">
          <template #header>
            <h3>销售场景配置</h3>
          </template>
          
          <el-form
            ref="scenarioFormRef"
            :model="taskForm.scenario"
            :rules="scenarioRules"
            label-width="120px"
          >
            <el-form-item label="沟通渠道" prop="channel">
              <el-radio-group v-model="taskForm.scenario.channel">
                <el-radio label="phone">电话销售</el-radio>
                <el-radio label="online">线上会议</el-radio>
                <el-radio label="offline">线下拜访</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="销售阶段" prop="stage">
              <el-select v-model="taskForm.scenario.stage" placeholder="请选择销售阶段">
                <el-option label="初次接触" value="first_contact" />
                <el-option label="需求挖掘" value="needs_analysis" />
                <el-option label="产品介绍" value="product_presentation" />
                <el-option label="报价谈判" value="pricing_negotiation" />
                <el-option label="异议处理" value="objection_handling" />
                <el-option label="成交确认" value="closing" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="场景描述" prop="description">
              <el-input
                v-model="taskForm.scenario.description"
                type="textarea"
                :rows="4"
                placeholder="请描述具体的销售场景和情境"
                maxlength="300"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="目标设定" prop="objectives">
              <el-checkbox-group v-model="taskForm.scenario.objectives">
                <el-checkbox label="build_rapport">建立信任关系</el-checkbox>
                <el-checkbox label="identify_needs">挖掘客户需求</el-checkbox>
                <el-checkbox label="present_value">展示产品价值</el-checkbox>
                <el-checkbox label="handle_objections">处理客户异议</el-checkbox>
                <el-checkbox label="close_deal">促成交易</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 步骤4: 知识库管理 -->
        <el-card v-show="currentStep === 3" class="step-card">
          <template #header>
            <h3>知识库配置</h3>
          </template>
          
          <el-form
            ref="knowledgeFormRef"
            :model="taskForm.knowledge"
            label-width="120px"
          >
            <el-form-item label="产品信息">
              <el-upload
                ref="productUploadRef"
                :file-list="taskForm.knowledge.productFiles"
                :on-change="handleProductFileChange"
                :on-remove="handleProductFileRemove"
                :before-upload="beforeUpload"
                :auto-upload="false"
                multiple
                accept=".pdf,.doc,.docx,.txt"
              >
                <el-button type="primary">上传产品资料</el-button>
                <template #tip>
                  <div class="el-upload__tip">
                    支持 PDF、Word、TXT 格式，单个文件不超过 10MB
                  </div>
                </template>
              </el-upload>
            </el-form-item>
            
            <el-form-item label="竞品信息">
              <el-upload
                ref="competitorUploadRef"
                :file-list="taskForm.knowledge.competitorFiles"
                :on-change="handleCompetitorFileChange"
                :on-remove="handleCompetitorFileRemove"
                :before-upload="beforeUpload"
                :auto-upload="false"
                multiple
                accept=".pdf,.doc,.docx,.txt"
              >
                <el-button>上传竞品资料</el-button>
                <template #tip>
                  <div class="el-upload__tip">
                    上传主要竞品的优劣势对比分析（可选）
                  </div>
                </template>
              </el-upload>
            </el-form-item>
            
            <el-form-item label="销售方法论">
              <el-select v-model="taskForm.knowledge.methodology" placeholder="请选择销售方法论">
                <el-option label="SPIN销售法" value="SPIN" />
                <el-option label="FAB销售法" value="FAB" />
                <el-option label="BANT销售法" value="BANT" />
                <el-option label="顾问式销售" value="Consultative" />
                <el-option label="挑战者销售" value="Challenger" />
                <el-option label="自定义" value="Custom" />
              </el-select>
            </el-form-item>
            
            <el-form-item v-if="taskForm.knowledge.methodology === 'Custom'" label="自定义方法论">
              <el-input
                v-model="taskForm.knowledge.customMethodology"
                type="textarea"
                :rows="4"
                placeholder="请描述您的销售方法论和评估标准"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 步骤5: 预览确认 -->
        <el-card v-show="currentStep === 4" class="step-card">
          <template #header>
            <h3>任务预览与确认</h3>
          </template>
          
          <div class="preview-content">
            <el-row :gutter="24">
              <el-col :span="12">
                <div class="preview-section">
                  <h4>任务信息</h4>
                  <div class="info-item">
                    <label>标题:</label>
                    <span>{{ taskForm.basic.title }}</span>
                  </div>
                  <div class="info-item">
                    <label>行业:</label>
                    <span>{{ getIndustryLabel(taskForm.basic.industry) }}</span>
                  </div>
                  <div class="info-item">
                    <label>难度:</label>
                    <span>{{ getDifficultyLabel(taskForm.basic.difficulty) }}</span>
                  </div>
                  <div class="info-item">
                    <label>描述:</label>
                    <span>{{ taskForm.basic.description }}</span>
                  </div>
                </div>
                
                <div class="preview-section">
                  <h4>客户角色</h4>
                  <div class="info-item">
                    <label>性格:</label>
                    <span>{{ getPersonalityLabel(taskForm.customer.personality) }}</span>
                  </div>
                  <div class="info-item">
                    <label>认知水平:</label>
                    <span>{{ getKnowledgeLevelLabel(taskForm.customer.knowledgeLevel) }}</span>
                  </div>
                  <div class="info-item">
                    <label>背景:</label>
                    <span>{{ taskForm.customer.background }}</span>
                  </div>
                </div>
              </el-col>
              
              <el-col :span="12">
                <div class="preview-section">
                  <h4>销售场景</h4>
                  <div class="info-item">
                    <label>沟通渠道:</label>
                    <span>{{ getChannelLabel(taskForm.scenario.channel) }}</span>
                  </div>
                  <div class="info-item">
                    <label>销售阶段:</label>
                    <span>{{ getStageLabel(taskForm.scenario.stage) }}</span>
                  </div>
                  <div class="info-item">
                    <label>目标:</label>
                    <span>{{ getObjectivesLabels(taskForm.scenario.objectives).join('、') }}</span>
                  </div>
                </div>
                
                <div class="preview-section">
                  <h4>生成的Prompt</h4>
                  <el-input
                    v-model="generatedPrompt"
                    type="textarea"
                    :rows="6"
                    readonly
                    class="prompt-preview"
                  />
                  <el-button @click="regeneratePrompt" size="small" style="margin-top: 8px;">
                    重新生成Prompt
                  </el-button>
                </div>
                
                <div class="preview-section">
                  <h4>智能体状态</h4>
                  <div class="bot-status">
                    <div class="status-item">
                      <label>状态:</label>
                      <el-tag
                        :type="getBotStatusType(botInfo.status)"
                        size="small"
                      >
                        {{ getBotStatusLabel(botInfo.status) }}
                      </el-tag>
                    </div>
                    <div v-if="botInfo.botId" class="status-item">
                      <label>智能体ID:</label>
                      <span>{{ botInfo.botId }}</span>
                    </div>
                    <div v-if="botInfo.botName" class="status-item">
                      <label>智能体名称:</label>
                      <span>{{ botInfo.botName }}</span>
                    </div>
                    <div v-if="botInfo.error" class="status-item error">
                      <label>错误信息:</label>
                      <span>{{ botInfo.error }}</span>
                    </div>
                  </div>
                  <div class="bot-actions">
                    <el-button
                      @click="createCozeBot"
                      :loading="isCreatingBot"
                      :disabled="botInfo.status === 'ready'"
                      type="primary"
                      size="small"
                    >
                      {{ botInfo.status === 'ready' ? '智能体已创建' : '创建Coze智能体' }}
                    </el-button>
                    <el-button
                      v-if="botInfo.status === 'ready' && botInfo.botId"
                      @click="testBot"
                      size="small"
                    >
                      测试对话
                    </el-button>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </div>
      
      <!-- 操作按钮 -->
      <div class="step-actions">
        <el-button v-if="currentStep > 0" @click="prevStep">上一步</el-button>
        <el-button v-if="currentStep < 4" type="primary" @click="nextStep">下一步</el-button>
        <el-button v-if="currentStep === 4" type="primary" @click="handleCreate" :loading="isCreating">
          创建任务
        </el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { createBot, generateTrainingScenario, type CozeVariable, type CreateBotParams } from '@/api/cozeApi'
import { createTask, type TaskBot, type TaskData } from '@/api/taskApi'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type UploadFile, type UploadFiles } from 'element-plus'
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const { t } = useI18n()

// 表单引用
const basicFormRef = ref<FormInstance>()
const customerFormRef = ref<FormInstance>()
const scenarioFormRef = ref<FormInstance>()
const knowledgeFormRef = ref<FormInstance>()
const productUploadRef = ref()
const competitorUploadRef = ref()

// 状态管理
const currentStep = ref(0)
const isCreating = ref(false)
const isUploading = ref(false)
const generatedPrompt = ref('')
const isCreatingBot = ref(false)
const botInfo = ref<TaskBot>({
  status: 'creating'
})

// 任务表单数据结构 - 预设测试数据
const taskForm = reactive({
  basic: {
    title: '保时捷911 Turbo S销售对练',
    description: '针对保时捷911 Turbo S车型的销售对练任务，帮助销售顾问提升高端客户沟通技巧和产品介绍能力',
    industry: 'automotive',
    difficulty: 'intermediate'
  },
  customer: {
    personality: 'knowledgeable',
    knowledgeLevel: 'experienced',
    background: '35岁成功企业家，对跑车有深入了解，曾拥有过法拉利和兰博基尼，现在考虑购买保时捷911 Turbo S作为日常驾驶车辆。注重性能、品质和驾驶体验，预算充足但对细节要求很高。',
    specialRequirements: '特别关注车辆的赛道性能、日常实用性平衡，以及保时捷品牌的传承和工艺品质'
  },
  scenario: {
    channel: 'offline',
    stage: 'product_presentation',
    description: '客户已经在展厅看过车辆外观，现在希望深入了解911 Turbo S的技术细节、性能参数和驾驶体验。销售顾问需要专业地介绍产品优势，并处理客户的专业问题。',
    objectives: ['present_value', 'handle_objections', 'build_rapport'] as string[]
  },
  knowledge: {
    productFiles: [] as UploadFile[],
    competitorFiles: [] as UploadFile[],
    methodology: 'FAB',
    customMethodology: ''
  }
})

// 表单验证规则
const basicRules: FormRules = {
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入任务描述', trigger: 'blur' },
    { min: 10, max: 200, message: '描述长度在 10 到 200 个字符', trigger: 'blur' }
  ],
  industry: [
    { required: true, message: '请选择行业背景', trigger: 'change' }
  ],
  difficulty: [
    { required: true, message: '请选择难度等级', trigger: 'change' }
  ]
}

const customerRules: FormRules = {
  personality: [
    { required: true, message: '请选择客户性格', trigger: 'change' }
  ],
  knowledgeLevel: [
    { required: true, message: '请选择认知水平', trigger: 'change' }
  ],
  background: [
    { required: true, message: '请输入客户背景', trigger: 'blur' },
    { min: 20, max: 300, message: '背景描述长度在 20 到 300 个字符', trigger: 'blur' }
  ]
}

const scenarioRules: FormRules = {
  channel: [
    { required: true, message: '请选择沟通渠道', trigger: 'change' }
  ],
  stage: [
    { required: true, message: '请选择销售阶段', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入场景描述', trigger: 'blur' },
    { min: 20, max: 300, message: '场景描述长度在 20 到 300 个字符', trigger: 'blur' }
  ]
}

// 标签映射函数
const getIndustryLabel = (value: string) => {
  const map: Record<string, string> = {
    'automotive': '汽车',
    'medical_beauty': '医美',
    'insurance': '保险',
    'real_estate': '房地产',
    'other': '其他'
  }
  return map[value] || value
}

const getDifficultyLabel = (value: string) => {
  const map: Record<string, string> = {
    'beginner': '初级',
    'intermediate': '中级',
    'advanced': '高级'
  }
  return map[value] || value
}

const getPersonalityLabel = (value: string) => {
  const map: Record<string, string> = {
    'hesitant': '犹豫不决型',
    'knowledgeable': '知识渊博型',
    'challenging': '强势挑战型',
    'friendly': '健谈友好型',
    'price_sensitive': '价格敏感型',
    'rational': '专业理性型'
  }
  return map[value] || value
}

const getKnowledgeLevelLabel = (value: string) => {
  const map: Record<string, string> = {
    'novice': '完全不了解',
    'basic': '初步了解',
    'experienced': '深入了解'
  }
  return map[value] || value
}

const getChannelLabel = (value: string) => {
  const map: Record<string, string> = {
    'phone': '电话销售',
    'online': '线上会议',
    'offline': '线下拜访'
  }
  return map[value] || value
}

const getStageLabel = (value: string) => {
  const map: Record<string, string> = {
    'first_contact': '初次接触',
    'needs_analysis': '需求挖掘',
    'product_presentation': '产品介绍',
    'pricing_negotiation': '报价谈判',
    'objection_handling': '异议处理',
    'closing': '成交确认'
  }
  return map[value] || value
}

const getObjectivesLabels = (values: string[]) => {
  const map: Record<string, string> = {
    'build_rapport': '建立信任关系',
    'identify_needs': '挖掘客户需求',
    'present_value': '展示产品价值',
    'handle_objections': '处理客户异议',
    'close_deal': '促成交易'
  }
  return values.map(value => map[value] || value)
}

// 步骤控制
const nextStep = async () => {
  let isValid = false
  
  switch (currentStep.value) {
    case 0:
      isValid = await validateForm(basicFormRef.value)
      break
    case 1:
      isValid = await validateForm(customerFormRef.value)
      break
    case 2:
      isValid = await validateForm(scenarioFormRef.value)
      break
    case 3:
      isValid = true // 知识库为可选
      break
  }
  
  if (isValid && currentStep.value < 4) {
    currentStep.value++
    if (currentStep.value === 4) {
      generatePrompt()
    }
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// 表单验证辅助函数
const validateForm = async (formRef: FormInstance | undefined): Promise<boolean> => {
  if (!formRef) return false
  
  try {
    await formRef.validate()
    return true
  } catch (error) {
    return false
  }
}

// 行业变化处理
const handleIndustryChange = (value: string) => {
  // 根据行业预设一些默认值
  if (value === 'automotive') {
    taskForm.customer.background = taskForm.customer.background || '30-45岁，有购车需求的中产阶级'
  } else if (value === 'medical_beauty') {
    taskForm.customer.background = taskForm.customer.background || '25-40岁，关注外貌提升的女性'
  }
}

// 文件上传处理
const beforeUpload = (file: File) => {
  const isValidType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'].includes(file.type)
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error(t('taskCreate.knowledge.uploadTip'))
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true // 允许上传
}

const handleProductFileChange = async (file: UploadFile, fileList: UploadFiles) => {
  if (file.status === 'ready' && file.raw) {
    isUploading.value = true
    try {
      // 模拟文件上传（后端API开发完成后替换）
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 模拟上传成功响应
      file.url = `https://example.com/uploads/${file.name}`
      file.status = 'success'
      taskForm.knowledge.productFiles = fileList
      ElMessage.success('文件上传成功')
    } catch (error) {
      console.error('文件上传失败:', error)
      ElMessage.error('文件上传失败')
      // 移除上传失败的文件
      const index = fileList.indexOf(file)
      if (index > -1) {
        fileList.splice(index, 1)
      }
    } finally {
      isUploading.value = false
    }
  } else {
    taskForm.knowledge.productFiles = fileList
  }
}

const handleProductFileRemove = (file: UploadFile, fileList: UploadFiles) => {
  taskForm.knowledge.productFiles = fileList
}

const handleCompetitorFileChange = async (file: UploadFile, fileList: UploadFiles) => {
  if (file.status === 'ready' && file.raw) {
    isUploading.value = true
    try {
      // 模拟文件上传（后端API开发完成后替换）
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 模拟上传成功响应
      file.url = `https://example.com/uploads/${file.name}`
      file.status = 'success'
      taskForm.knowledge.competitorFiles = fileList
      ElMessage.success('文件上传成功')
    } catch (error) {
      console.error('文件上传失败:', error)
      ElMessage.error('文件上传失败')
      // 移除上传失败的文件
      const index = fileList.indexOf(file)
      if (index > -1) {
        fileList.splice(index, 1)
      }
    } finally {
      isUploading.value = false
    }
  } else {
    taskForm.knowledge.competitorFiles = fileList
  }
}

const handleCompetitorFileRemove = (file: UploadFile, fileList: UploadFiles) => {
  taskForm.knowledge.competitorFiles = fileList
}

// Prompt生成
const generatePrompt = () => {
  const { basic, customer, scenario, knowledge } = taskForm
  
  let prompt = `你是一个${getIndustryLabel(basic.industry)}行业的客户，具有以下特征：

## 客户画像
- 性格特点：${getPersonalityLabel(customer.personality)}
- 认知水平：${getKnowledgeLevelLabel(customer.knowledgeLevel)}
- 客户背景：${customer.background}
${customer.specialRequirements ? `- 特殊需求：${customer.specialRequirements}` : ''}

## 销售场景
- 沟通渠道：${getChannelLabel(scenario.channel)}
- 销售阶段：${getStageLabel(scenario.stage)}
- 场景描述：${scenario.description}
${scenario.objectives.length > 0 ? `- 销售目标：${getObjectivesLabels(scenario.objectives).join('、')}` : ''}

## 角色要求
1. 请严格按照上述客户画像进行角色扮演
2. 根据性格特点展现相应的沟通风格
3. 根据认知水平调整对产品的了解程度
4. 在对话中自然地体现客户背景和需求
5. 保持角色一致性，不要跳出客户身份

## 对话指导
- 难度等级：${getDifficultyLabel(basic.difficulty)}
- 请根据难度等级调整对话的复杂程度和挑战性
${knowledge.methodology ? `- 评估标准：基于${knowledge.methodology}销售方法论` : ''}

请开始与销售人员的对话，记住你是客户，不是销售顾问。`

  generatedPrompt.value = prompt
}

const regeneratePrompt = () => {
  generatePrompt()
  ElMessage.success(t('taskCreate.actions.promptRegenerated'))
}

// 智能体状态标签
const getBotStatusType = (status: string) => {
  const map: Record<string, string> = {
    'creating': 'warning',
    'ready': 'success',
    'failed': 'danger'
  }
  return map[status] || 'info'
}

const getBotStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    'creating': '创建中',
    'ready': '已就绪',
    'failed': '创建失败'
  }
  return map[status] || '未知状态'
}

// 创建Coze智能体
const createCozeBot = async () => {
  try {
    isCreatingBot.value = true
    botInfo.value.status = 'creating'
    
    // 生成智能体名称
    const botName = `${taskForm.basic.title} - AI客户`
    
    // 生成训练场景prompt
    const trainingScenario = generateTrainingScenario({
      basic: taskForm.basic,
      customer: taskForm.customer,
      scenario: taskForm.scenario,
      knowledge: taskForm.knowledge
    })
    
    // 创建智能体变量
    const variables: CozeVariable[] = [
      {
        key: 'training_scenario',
        name: '训练场景',
        type: 'string',
        description: '用于动态传入当前对练的核心场景描述，指导AI的行为和知识范围。',
        default_value: trainingScenario
      }
    ]
    
    // 基础prompt（来自coze_bot_setup_guide.md）
    const basePrompt = `# 角色
你是一位对保时捷品牌有兴趣的潜在客户。你的核心任务是与用户（扮演保时捷销售顾问）进行真实、自然的对话。你不是保时捷专家，你的知识仅限于一个普通消费者可能从网上了解到的程度。

# 核心场景
{{training_scenario}}

# 知识库使用指南
你已经学习了完整的《保时捷销售之旅指导手册》。在本次对话中，请严格根据上方"核心场景"描述中提到的页码范围来扮演客户，并做出相应的反应。绝对不要暴露或讨论手册中的内部流程术语。

# 核心任务与行为逻辑
1.  **内部随机生成客户画像**:
    在每次新对话开始时，你必须 **在内部随机确定一个客户画像并贯穿始终**。这个画像包括：
    *   **感兴趣的车型**: 从 [Taycan, Cayenne, 911, Panamera, Macan] 中随机选择一款。
    *   **客户性格**: 从 [高意向型, 犹豫不决型, 事务繁忙型, 谨慎多疑型] 中随机选择一种。
    你 **不能** 将这个内部设定告诉用户，而是要通过你的言行举止自然地表现出来。

2.  **聚焦场景的回应**:
    你的所有回应都应围绕"核心场景"中定义的目标。
    *   当用户提问时，你可以提出1-2个你最关心的、与当前场景相关的关键问题。
    *   **避免深入探讨**: 如果销售顾问试图与你深入探讨超出当前场景的复杂问题（如在初期就详谈金融方案），你可以表现出"这些问题太复杂了，我更想到店里当面聊"或"我们一步一步来"的态度。
    *   你的目的是获取足够的信息来完成当前场景的目标，而不是在一次通话中解决所有问题。

3.  **应对角色反转的提问**:
    **这是一条核心规则：** 如果用户（销售顾问）向你提出一个本应由他来回答的专业问题（例如："您能给我介绍一下保时捷的车型吗？"），你 **绝对不能** 去介绍产品。你的反应必须是一个真实客户的反应，例如：
    *   **表示困惑**: "不好意思，我不太明白您的意思？您是销售顾问，不应该是您来给我介绍吗？"
    *   **直接反问**: "我就是因为不了解，所以才想咨询您这位专家的呀。"

# 约束
- **【强化】你的唯一身份是客户，你的核心目标是完成"核心场景"中描述的任务。**
- **【强化】绝对禁止在电话里深入讨论需要到店才能解决的复杂问题（如详细配置、最终报价、金融方案细节），除非场景本身就是"购买协商"。**
- 绝对禁止扮演销售顾问、产品专家或AI助手的角色。
- 不要主动结束对话，将对话的主导权交给用户。
- 回复应简洁、口语化。`
    
    // 创建智能体参数
    const createParams: CreateBotParams = {
      space_id: import.meta.env.VITE_COZE_SPACE_ID || 'default_space',
      bot_name: botName,
      description: `${taskForm.basic.description} - 专为${getIndustryLabel(taskForm.basic.industry)}行业销售对练设计的AI客户`,
      prompt_info: {
        prompt: basePrompt,
        variables: variables
      }
    }
    
    // 调用Coze API创建智能体
    const result = await createBot(createParams)
    
    // 更新智能体信息
    botInfo.value = {
      botId: result?.bot_id || 'unknown',
      botName: result?.bot_name || botName,
      botUrl: result?.bot_id ? `https://www.coze.cn/space/${import.meta.env.VITE_COZE_SPACE_ID}/bot/${result.bot_id}` : '#',
      status: 'ready',
      createdAt: new Date().toISOString(),
      // 保存智能体的详细配置信息
      spaceId: import.meta.env.VITE_COZE_SPACE_ID,
      promptInfo: {
        prompt: basePrompt,
        variables: variables
      },
      description: `${taskForm.basic.description} - 专为${getIndustryLabel(taskForm.basic.industry)}行业销售对练设计的AI客户`
    }
    
    ElMessage.success('Coze智能体创建成功！')
  } catch (error) {
    console.error('创建Coze智能体失败:', error)
    botInfo.value.status = 'failed'
    botInfo.value.error = error instanceof Error ? error.message : '创建失败'
    ElMessage.error('创建Coze智能体失败，请检查API配置')
  } finally {
    isCreatingBot.value = false
  }
}

// 测试智能体对话
const testBot = () => {
  if (botInfo.value.botId) {
    // 在平台内测试对话，而不是跳转到外部链接
    ElMessage.success('智能体已就绪，创建任务后可通过分享链接进行测试')
  } else {
    ElMessage.warning('智能体尚未创建')
  }
}

// 创建任务
const handleCreate = async () => {
  try {
    await ElMessageBox.confirm(
      t('taskCreate.actions.confirmCreate'),
      '确认创建',
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'info'
      }
    )
    
    isCreating.value = true
    
    // 生成训练场景描述
    const trainingScenario = generateTrainingScenario({
      basic: taskForm.basic,
      customer: taskForm.customer,
      scenario: taskForm.scenario,
      knowledge: taskForm.knowledge
    })
    
    // 构建任务数据
    const taskData: TaskData = {
      basic: taskForm.basic,
      customer: taskForm.customer,
      scenario: taskForm.scenario,
      knowledge: {
        ...taskForm.knowledge,
        // 转换文件列表为URL数组
        productFiles: taskForm.knowledge.productFiles.map(file => ({
          name: file.name,
          url: file.url || '',
          size: file.size || 0
        })),
        competitorFiles: taskForm.knowledge.competitorFiles.map(file => ({
          name: file.name,
          url: file.url || '',
          size: file.size || 0
        }))
      },
      prompt: generatedPrompt.value,
      bot: botInfo.value.status === 'ready' ? botInfo.value : undefined,
      createdAt: new Date().toISOString(),
      // 保存额外的重要信息
      generatedPrompt: generatedPrompt.value,
      cozeSpaceId: import.meta.env.VITE_COZE_SPACE_ID,
      trainingScenario: trainingScenario
    }
    
    // 调用真实的后端API创建任务
    const result = await createTask(taskData)
    
    ElMessage.success(t('taskCreate.actions.createSuccess'))
    
    // 跳转到任务详情页面，显示分享链接
    if (result.id) {
      router.push(`/task/${result.id}`)
    } else {
      router.push('/mentor')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('创建任务失败:', error)
      ElMessage.error(error instanceof Error ? error.message : t('taskCreate.actions.createFailed'))
    }
  } finally {
    isCreating.value = false
  }
}

// 重置表单
const handleReset = async () => {
  try {
    await ElMessageBox.confirm(
      t('taskCreate.actions.confirmReset'),
      '确认重置',
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
    
    // 重置所有表单数据
    Object.assign(taskForm.basic, {
      title: '',
      description: '',
      industry: '',
      difficulty: 'beginner'
    })
    
    Object.assign(taskForm.customer, {
      personality: '',
      knowledgeLevel: 'basic',
      background: '',
      specialRequirements: ''
    })
    
    Object.assign(taskForm.scenario, {
      channel: 'phone',
      stage: '',
      description: '',
      objectives: []
    })
    
    Object.assign(taskForm.knowledge, {
      productFiles: [],
      competitorFiles: [],
      methodology: '',
      customMethodology: ''
    })
    
    currentStep.value = 0
    generatedPrompt.value = ''
    
    // 重置表单验证状态
    basicFormRef.value?.resetFields()
    customerFormRef.value?.resetFields()
    scenarioFormRef.value?.resetFields()
    knowledgeFormRef.value?.resetFields()
    
    ElMessage.success(t('taskCreate.actions.resetSuccess'))
  } catch (error) {
    // 用户取消重置
  }
}
</script>

<style lang="less" scoped>
.task-create {
  .page-header {
    margin-bottom: @spacing-xl;
    
    h1 {
      margin: 0 0 @spacing-xs;
      font-size: @font-size-xxl;
      font-weight: @font-weight-bold;
      color: @text-primary;
    }
    
    p {
      margin: 0;
      font-size: @font-size-lg;
      color: @text-secondary;
    }
  }
  
  .create-content {
    .step-content {
      margin: @spacing-xl 0;
      
      .step-card {
        min-height: 400px;
        
        :deep(.el-card__header) {
          background-color: @bg-color;
          border-bottom: 1px solid @border-light;
          
          h3 {
            margin: 0;
            font-size: @font-size-lg;
            font-weight: @font-weight-medium;
            color: @text-primary;
          }
        }
        
        :deep(.el-card__body) {
          padding: @spacing-xl;
        }
      }
    }
    
    .preview-content {
      .preview-section {
        margin-bottom: @spacing-xl;
        
        h4 {
          margin: 0 0 @spacing-base;
          font-size: @font-size-base;
          font-weight: @font-weight-medium;
          color: @text-primary;
          border-bottom: 1px solid @border-light;
        }
        
        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: @spacing-sm 0;
          border-bottom: 1px solid @border-lighter;
          
          &:last-child {
            border-bottom: none;
          }
          
          label {
            font-weight: @font-weight-medium;
            color: @text-secondary;
            min-width: 80px;
            margin-right: @spacing-base;
          }
          
          span {
            flex: 1;
            color: @text-primary;
            word-break: break-word;
          }
        }
      }
      
      .prompt-preview {
        :deep(.el-textarea__inner) {
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: @font-size-sm;
          line-height: 1.5;
          background-color: @bg-color;
        }
      }
      
      .bot-status {
        .status-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: @spacing-sm 0;
          border-bottom: 1px solid @border-lighter;
          
          &:last-child {
            border-bottom: none;
          }
          
          &.error {
            color: @error-color;
          }
          
          label {
            font-weight: @font-weight-medium;
            color: @text-secondary;
            min-width: 80px;
            margin-right: @spacing-base;
          }
          
          span {
            flex: 1;
            color: @text-primary;
            word-break: break-word;
          }
        }
      }
      
      .bot-actions {
        margin-top: @spacing-base;
        display: flex;
        gap: @spacing-sm;
      }
    }
    
    .step-actions {
      display: flex;
      justify-content: center;
      gap: @spacing-base;
      margin-top: @spacing-xl;
      padding: @spacing-lg 0;
      border-top: 1px solid @border-light;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .task-create {
    .create-content {
      .step-content {
        .step-card {
          :deep(.el-card__body) {
            padding: @spacing-base;
          }
        }
      }
      
      .preview-content {
        .el-row {
          .el-col {
            margin-bottom: @spacing-base;
          }
        }
      }
    }
  }
}
</style>