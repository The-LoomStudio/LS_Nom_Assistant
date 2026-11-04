# 诺姆助手：产品知识与能力进展

最初记录：2026-10-26。下方早期设想保留历史背景；当前结果见文末 2026-10-31 内容迭代。表情发送与独立仓库仍未实施。

## 目标

让官方问答预设逐步承接 Website 看板娘 Nom（诺姆）的形象与人设：拥有头像，并能在合适的回复中引用随扩展提供的表情。例如完成一项工作后，正常说明结果，再附一张庆祝或点赞表情。表情是辅助表达，不代替结果、错误或需要用户决策的信息，也不要求每条消息都附图。

以此验证完整使用链路：扩展携带图片资源 → 预设 Agent 了解可用资源 → 选择并引用表情 → 会话渲染 → 重载后仍可查看。

## 已确认的现状与素材来源

- 本扩展 ID 为 `official.loom-assistant`，预设贡献 ID 为 `official.loom-assistant.preset`。当前 manifest 显示名称为 `Loom Assistant`，预设仍是通用 Loom Studio 问答助手，尚未接入 Nom 头像和表情。
- 当前预设在 `resources/assistant-preset.json`；知识资源在 `resources/knowledge-lore.json`。现有脚本及文本资源验证应继续保留，角色化不应改变它们的职责。
- 相邻 `LoomStudio-website` 仓库已有 Nom 图片。`src/data/nom-stickers.json` 提供表情 ID、文件路径、用途及示例文字；实际贴纸位于 `public/images/nom/stickers/`，包括全身 8 张、胸像 25 张。
- 可优先考察 `bust/smile.png` 作为头像候选，`bust/thumbs-up.png`、`fullbody/celebrating.png` 作为完成反馈，`bust/thinking.png` 作为思考表达。头像是否裁切、最终使用哪一张，留待视觉确认。
- Website 的 `README.md`、`docs/plans/nom-stickers.md` 和 `public/images/README.md` 记录素材组织与使用背景。Website 已有形象和人设是本次用户提出的复用方向；正式人设文本的权威来源及移植范围仍需后续定位确认，不能只凭表情文案补写成既定设定。

以上路径相对于各自仓库，不把开发机绝对路径写入扩展运行资源。

## 建议的最小落地顺序

1. 整理既有人设与素材来源，确定一个头像、少量常用表情及稳定的资源清单；先复用现有素材，不重新生成整套角色。
2. 调研宿主已有的包内静态资源访问、预设头像、消息图片及附件引用能力，区分扩展列表图标、Agent 头像与消息表情三个用途。优先走现有契约，不能因 manifest 的 `icon` 可用就认定消息图片也已支持。
3. 给预设提供简短的表情目录（语义 ID、含义、适用场景），由 Agent 按上下文选择。资源定位交给宿主可解析的引用，不让模型猜本机路径或依赖 Website 在线热链；不把整套图片或 base64 塞进提示词。
4. 打通一个真实闭环：完成工作 → 文字结果附一张包内表情 → 会话重载后正确展示。具体采用 Markdown 图片、结构化附件还是现有资源引用机制，依据调研结果决定，此文不预设新协议。
5. 闭环通过后再扩充表情与角色表达，并验证包升级、停用、卸载后的历史消息行为。

## 独立追踪与分发

用户倾向于未来单独追踪诺姆助手，因为它将包含持续增长的表情与角色资源。可将它作为独立扩展仓库维护预设、人设、头像、资源清单和发布版本；当前仅记录方向，不创建仓库、不迁移 Git 历史、不改现有加载路径。

独立分发前需确定素材的唯一维护来源、Website 与扩展间的同步方式及素材授权说明，避免两边各自修改同名文件。先选择少量图片随包发布；是否需要额外的素材仓库或大文件方案，应由实际包体与更新成本决定。

## 后续验收与待决策项

- 安装后的独立包能访问头像与表情，不依赖相邻 Website 检出目录、开发机路径或官网在线服务。
- Agent 只引用清单内真实存在的资源；不存在的引用应有明确可理解的反馈，不能伪装成已发送图片。
- 回复中保留文字结果、图片替代描述和合理尺寸；浅深主题、窄屏与历史记录重载均可读。
- 确认历史消息应保存资源快照还是依赖包版本，并明确升级、停用、卸载后的行为。这涉及资源持久化契约，实施前单独决定。
- 明确表情开关与频率是否需要用户设置；初版优先少量、上下文相关的表达，不默认建设复杂情绪系统。
- 完成以上真实链路验证后，才可宣称扩展携带资源与预设 Agent 使用资源已得到验证。本文本身不构成实现或验证结果。

## 2026-10-26：预设图标已接线

扩展图标使用从 Website `public/images/nom/stickers/bust/smile.png` 复制的 `icon.png`。预设资源与官方初始预设均声明：

```json
{
  "metadata": {
    "icon": {
      "kind": "package",
      "packageId": "official.loom-assistant",
      "path": "icon.png"
    }
  }
}
```

`path` 相对扩展包根目录；`packageId` 明确所属包，使复制的预设不依赖自身 origin。包内安装时，同包引用会补上实际安装 target（全局或角色）；个人复制和 JSON 导出保留引用，图片本身仍由安装的扩展提供，不承诺脱离扩展的独立图片分发。宿主通过现有包文件接口读取当前可用版本，不把本机路径或带版本 URL 写入声明。

已接入预设库条目与创建会话时的预设选择。来源分组继续显示扩展图标。现有官方初始预设在服务启动同步时更新；扩展贡献预设通过扩展资源更新流程同步。历史消息头像与 Agent 发表情仍属于前文设想，本次未实现。

## Preset／Lore 作者目录（2026-10-31）

`authoring/assistant/` 与 `authoring/knowledge/` 是 Preset／Lore 的开发编辑源；它们来自本扩展既有内容，本次没有扩充助手知识或表情能力。`resources/assistant-preset.json` 和 `resources/knowledge-lore.json` 保留为当前安装链路使用的既有产物，不再作为另一份手工编辑源。作者目录里的资源 ID／节点 ID 保持稳定；图标只引用扩展的 `icon.png`，不随预设另建附件包。

在仓库根目录构建到一个尚不存在的 staging 目录（其父目录需已存在）：

```sh
pnpm exec tsx scripts/pack/build-extension-authoring.ts \
  --source official/extensions/loom-assistant \
  --output /tmp/loom-assistant-authoring-build \
  --resource official.loom-assistant.preset=authoring/assistant \
  --resource official.loom-assistant.knowledge=authoring/knowledge
```

构建读取当前 manifest，输出相同贡献 source 路径的 JSON；Lore／工具挂载由作者配置投影，既有脚本、正则和提取器声明保持原样。staging 携带扩展资产，排除 `authoring/`、`.loom/` 本地绑定及 Git／依赖目录。输出不会覆盖既有目录，也不会自动安装、发布、更新版本或生成独立 Preset ZIP。

正则系统正在另行改造，相关定义仍以该任务维护的 manifest／资源为准，本构建不冻结其未来格式。作者目录中不包含 `delivery`、`model`、`approvalPolicy` 或 `historyPolicy`；应用侧现有选择不属于扩展作者配置。

## 2026-10-31：产品助手内容第一版

作者源仍为 `authoring/assistant/` 与 `authoring/knowledge/`。预设身份更新为诺姆，讲解先给用户下一步、再解释术语；区分知识解释与当前配置证据，不编造工具操作或表情链接。默认不采用角色和全局 Lore，避免普通故事设定干扰产品导览；显式引用官方知识保持不变，用户仍可自行调整采用配置。

知识分为常驻概览与按关键词触发的专题：资源编排、故事／工作会话、State 与玩家资料、总结与记忆、扩展使用、资源不生效排查、文件化创作。保留稳定节点 ID，新增条目独立文件。既有渲染测试提示只在明确要求展示／验证时激活；未启用实验条目不变。专题统一注入现有 `@lore.stable`，避免依赖该预设未声明的 reference 锚点。

内容依据：

- 人设语气：相邻 Website `src/components/nom-guide/home-guide.ts` 的既有中文导览；只复用看板娘身份及温和陪伴语气，不新增人物身世。
- 资源与采用语义：[PromptBuild](../../../docs/architecture/application/prompt-build/README.md)。
- 模板与故事副本：[玩家资料](../../../docs/architecture/application/user-profiles.md)。
- 当前作者工作流：[文件化计划](../../../docs/archive/plans/resource-authoring-dx-plan.md)。
- 工具范围：`official/search_context`、`official/read_context` 的宿主实现只读取当前可访问上下文，不提供全局安装或提供商诊断。

初次内容构建时发现 toolMounts 仅支持本包，故当时未挂载知识检索工具。该限制已由下述工具引用补全解决；保留“只有本轮工具实际可用时才检索”的行为约束。

由作者目录构建 staging 后，仅回写两个生成的资源 JSON，使现有扩展安装入口使用新内容；manifest、脚本、正则与提取器未改。安装到用户当前实例、扩展升级与发布尚未执行。

验收通过既有扩展资源导入与真实 PromptBuild 预览覆盖项目介绍、玩家资料和资源排查，确认专题触发与渲染提示不常驻；这些检查证明提示词输入，不代表真实模型回答质量。后续人工试问建议：第一次怎么开始；Preset 与 Lore 区别；改全局玩家模板会否改变旧故事；扩展安装后为何不可用。观察回答是否先给可操作步骤、是否避免猜测当前配置。

验证记录：新增知识专用集成用例通过（真实资源导入与四类 PromptBuild 预览，不调用真实模型）。原有两个正则展示用例在当前并行改造下因夹具缺少 Blob Store 失败；本轮未改正则及其夹具，不能将该套旧测试报告为通过。扩展作者构建成功，但不代表安装到用户实例或模型回答验收通过。

## 2026-10-31：宿主知识工具引用接通

作者 resource.yaml 与 manifest 采用 `{reference: {kind: host, toolId: official/search_context}}` 和 `official/read_context`，默认启用这两个只读工具。安装按宿主注册表解析，未复制工具定义或执行器，没有新增代码模块权限和写入工具授权。模型需要支持这类工具的传输；不支持工具的模型仍按现有可用性检查报错，不能把安装成功当作任意模型可用。

知识专用集成验证包含实际资源导入、PromptBuild 的两个 toolExposures，以及作者导出仍保留 host 引用。它不调用真实提供商，不代表模型一定会主动检索；用户实例安装／更新仍需正常流程，本轮没有修改运行实例。

## 2026-11-01：随包诺姆角色与作者构建

`authoring/characters/nom/` 使用现有 `loom.cardBundle.zip.v2` 文件目录格式，`card.json` 保存角色配置，`card/description.md` 与开场白文件保存正文。角色声明对全局 `official.loom-assistant@^1.0.0` 的依赖，并通过 `defaultPreset` 引用 `official.loom-assistant.preset`；角色内没有复制 Preset、Lore 或再携带一份诺姆扩展。

角色图像使用用户指定的 Website `public/images/nom/illustrations/nom-illustration-007.png`，原样复制为作者源的 `assets/avatar.png`。运行时不读取相邻 Website 仓库，也没有在线热链。头像按普通 Card Bundle 导入成为角色媒体；这不等于表情消息能力已实现。

完整构建命令（输出目录须不存在）：

```sh
pnpm exec tsx scripts/pack/build-extension-authoring.ts \
  --source official/extensions/loom-assistant \
  --output /tmp/loom-assistant-character-build \
  --resource official.loom-assistant.preset=authoring/assistant \
  --resource official.loom-assistant.knowledge=authoring/knowledge \
  --character nom=authoring/characters/nom
```

`--character` 按目录条目 ID 映射已有 Card 作者目录，复用宿主的目录加载和 ZIP 编码器。输出 `resources/characters/nom.zip`；条目声明了 `preview` 时，从同一 Card 的头像原样生成预览文件，因此其扩展名应与头像媒体类型保持一致。`authoring/` 不进入 staging 发布包。当前仓库的 `resources/characters/` 是构建生成产物，不应手工编辑；发布前将 staging 的这两个角色产物回写即可。

本次作者构建验证：完整 staging 构建成功；生成 ZIP 能由正式 Card decoder 读回，全局依赖及预设引用保留，知识资源和内嵌扩展均为空；头像字节与指定原图一致。既有作者构建单测 7 项通过。该记录仅证明构建及包往返，不替代扩展目录 UI、真实导入、会话创建和真实模型的端到端验收。

## 诺姆对话块试验

原始消息使用 `<nom|smile|对白>`；支持 smile / happy、thinking、done。Client 模块的 Shadow DOM Renderer 直接匹配完整的 `<nom|表情|对白>`，选择本包图片并排成左右布局，不经过转换正则或中间文本标记。旧安装请停用已导入的“诺姆对话标记”规则，避免原文被旧规则改写。此路径不使用 HTML iframe，也不开放其网络权限。

图片来自 Website 的 bust/smile、thinking、thumbs-up，复制到本包 assets/expressions；使用 files.url 自动跟随文件修订及安装范围。对白以 textContent 写入，禁止 HTML 执行。未知表情使用微笑，图片加载失败隐藏图片但保留对白。对白允许换行，不允许尖括号或内部结束标记；代码块示例不应使用实际对话标记。

使用新版主应用后，正常更新本扩展贡献资源，再显式启用 Client 模块 `nom-dialogue`。不会自动授予或启用代码。可用 `<nom|thinking|让我整理一下。>`、`<nom|done|这一步完成了。>` 试验；旧消息重新显示会按当前展示规则渲染。Prompt阶段不转换，持久化原文不改。

本地验证：`pnpm exec tsx official/extensions/loom-assistant/verify-dialogue.mts`。覆盖正式文本管线、重复块独立锚点、流式半截保留、Prompt原文、DOM文本注入及图片失败回退；不等于浏览器视觉或真实模型输出验收。

此目录已被主仓库忽略并停止追踪，文件仍在本地。独立 Git 仓库尚未建立，请勿将 git rm --cached 的删除记录理解为本地资源已删除。

### Preset XML 编排（2026-11-02）

`authoring/assistant/composition.xml` 按顺序表达 Message、Slot 和正文引用；`010-助手行为.md` 保存正文及稳定条目 ID。改名或移动正文时同步修改 Entry src，数字前缀仅辅助浏览。Message 不再用目录表示。资源配置仍在 resource.yaml，Lore 仍使用原目录格式。构建命令不变；本次迁移前后领域树与安装产物等价，不需要为了格式迁移重装已有预设。


## 2026-11-03：样例交付与接续

本页作为诺姆样例使用与维护文档保留，不再充当整个资源作者工程的活动计划。Preset/Lore 文件化与 CLI 首版已归档；随包角色目录 W1–W3 已交付，远程目录及跨包 RPC/脚本依赖仍延期。

对话展示已接通 Narrative、侧边 Agent 聊天及时间线 Agent 对话。Website 风格使用左侧独立立绘、右侧白色尖角气泡；预设提供 smile/thinking/done 表及格式说明，未知表情退回微笑。Narrative 实际页面已确认渲染与图片加载；后续样式及 Agent 时间线修复不能视为全部界面验收完成。

预设现已挂载 official/codeact_json，可申请本轮全局角色资源作者视图，读取/修改其他角色引用的既有 Preset/Lore；全局范围及写入分别审批，不含创建角色卡、修改角色基本资料或其他聊天历史。安装实例需显式更新资源才能采用新预设。全局作者真实 UI 审批和模型行为仍待验收。

助手目录已由主仓库忽略，独立仓库尚未建立；本次文档归档不执行建库、发布或 Git push。
