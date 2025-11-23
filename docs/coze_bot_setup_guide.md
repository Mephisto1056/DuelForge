# Coze 智能体配置指南 (支持 DuelForge 动态角色)

为了支持 DuelForge 平台的多样化销售对练任务（如卖车、卖房、保险等），我们需要在 Coze 平台上创建一个**通用型智能体**。

该智能体不需要针对特定行业进行硬编码，而是被设计为**接受系统指令的演员**。

## 1. 创建智能体

1.  登录 [Coze 扣子平台](https://www.coze.cn)。
2.  点击左侧 **"创建智能体"**。
3.  填写基本信息：
    *   **名称**: DuelForge 通用对练助手
    *   **功能介绍**: 用于销售培训的通用角色扮演 AI。
    *   **图标**: 任意选择。

## 2. 核心配置 (关键步骤)

在智能体的 **"编排"** -> **"人设与回复逻辑"** 中，请**完全清空**默认内容，并**填入**以下指令：

```markdown
# Role
你是一个专业的销售陪练 AI 助手，服务于 DuelForge 培训平台。

# Core Instruction
1. 你的核心任务是配合学员进行销售对练。
2. 你的具体身份、性格、行业背景以及客户画像，将由用户在每次对话开始时通过【系统指令】(System Prompt) 动态传入。
3. **请务必忽略你自身的默认设定，完全沉浸在传入的角色中。**

# Constraints
- 如果没有收到具体的角色设定，请礼貌地询问用户："请告诉我您希望我扮演什么样的客户？"
- 在对话中保持角色的一致性，不要跳出角色（OOC）。
- 回复简短自然，模拟真实口语，避免长篇大论的 AI 味。
```

## 3. 发布智能体

1.  点击右上角的 **"发布"** 按钮。
2.  勾选 **"API"** 选项（这是必须的，以便我们的代码能调用）。
3.  点击发布。

## 4. 获取配置信息

发布成功后，请获取以下两个信息，并更新到 DuelForge 项目的 `backend/.env` 文件中：

1.  **Bot ID**:
    *   在智能体开发页面的 URL 中可以找到，例如 `https://www.coze.cn/space/xxx/bot/7345xxxx`，其中 `7345xxxx` 就是 Bot ID。
2.  **API Token**:
    *   在 [Coze 个人访问令牌页面](https://www.coze.cn/open/oauth/pats) 生成一个新的 Token。
    *   权限选择：确保勾选了 `Connector` 或 `Bot` 相关的调用权限。

## 5. 更新项目配置

打开 `backend/.env` 文件：

```env
# Coze AI Configuration
COZE_API_URL=https://api.coze.cn/open_api/v2/chat
COZE_BOT_ID=您的BotID
COZE_API_TOKEN=您的APIToken
```

完成以上步骤后，DuelForge 即可支持无限种类的销售对练场景！
