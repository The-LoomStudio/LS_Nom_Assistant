---
id: official.loom-assistant.knowledge.experimental-agents
category: lore
meta: 关键词 · System
enabled: false
capabilities:
  activation:
    kind: keyword
    keywords:
      - Agent
      - 子 Agent
      - 多智能体
  targetAnchorId: "@lore.reference"
  localDepth: 50
  roleHint: system
---
多 Agent 能力由扩展贡献 Agent Preset、工具和相关资源；具体运行时只加载当前调用链实际需要的部分。