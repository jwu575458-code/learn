`# AI 核心概念入门：Skill、MCP、应用、插件与 Agent

## 先用一句话串起来

可以把一个 AI 助手想成一位会按说明办事、也能使用工具的助手：
**Skill 提供做事方法，
工具或应用提供实际能力，
MCP 通讯协议帮助模型连接外部工具与数据，以上三部分组成了插件
大模型负责理解和推理
把插件+大模型组织起来成为了agent，围绕目标执行任务。**
不同产品会用不同方式实现这些能力；有些工具不通过 MCP，有些 Agent 也不需要 Skill。
Codex 是一个以大模型为核心的编程 Agent。

## 一张表记住它们

| 名词 | 主要回答的问题 | 简单例子 |
| --- | --- | --- |
| 大模型 | 谁来理解和生成？ | 理解“把邮件改礼貌些”并写出新版本 |
| Skill | 这类任务按什么方法做？ | 按固定结构整理会议纪要 |
| 工具 | 能执行什么动作？ | 搜索网页、创建日历事件 |
| 应用/服务 | 能力属于哪个软件或服务？ | 日历应用、云盘服务 |
| MCP | AI 与外部能力按什么协议连接？ | 按统一约定调用文件搜索服务 |
| 插件/集成 | 某个产品怎样接入外部能力？ | 在 AI 助手中连接云盘 |
| Agent | 怎样围绕目标组织并执行多步工作？ | 查空档并安排会议 |

## 用“安排会议”看它们如何配合

1. **用户目标：**“帮我下周和小林开半小时会议。”
2. **大模型：**理解目标，并判断需要查日历、安排时间。
3. **Skill（可选）：**提供安排会议的规则，例如优先工作时间、避开已有日程。
4. **工具：**提供“读取日历空档”和“创建日历事件”等操作。
5. **应用：**日历服务保存并显示会议。
6. **MCP（如果采用）：**约定 AI 客户端如何连接并调用日历服务提供的工具。
7. **Agent：**协调这些步骤，检查结果；必要时向用户确认。

## 最后记忆口诀

**模型想和说，
Skill 教方法，
工具做动作，
应用提供服务，
MCP 约定连接，
插件负责集成，
Agent 围绕目标把流程组织起来。**

### Skill（技能）

> **是什么：**把一类任务的做法、规则和步骤写成可复用的说明，让模型在遇到相应任务时按约定工作。Skill 通常是指导模型“怎么做”，本身不必直接执行外部操作。

> **例子：**一个“会议纪要整理” Skill 可以规定：先提取决定事项，再列行动项和负责人，最后保留未解决的问题。模型依照这些步骤整理用户给的会议记录。

### 自己创建的 Skill 放在哪里

一个 Skill 通常是一个文件夹，里面有必需的 `SKILL.md`，还可以放脚本、参考资料或模板。

- **只在一个项目使用：**放在项目的 `.agents/skills/` 下。
- **多个项目都使用：**放在用户目录 `~/.agents/skills/` 下。Windows 上通常对应 `C:\Users\你的用户名\.agents\skills\`。

**例子：**本项目的示例 Skill 位于 `.agents/skills/test-note/SKILL.md`，用途是整理测试记录。

`SKILL.md` 简单写明技能名称、适用场景和操作步骤。Codex 发现 Skill 后，可以在对话中输入 `$test-note` 调用，也可以直接说“用 test-note 技能整理这段测试记录”。

如果刚创建的 Skill 没被识别，重新启动 Codex 会话后再试。

### MCP（Model Context Protocol）

> **是什么：**一种开放协议，用于让 AI 应用以约定的方式连接外部工具、数据源或其他上下文。协议规定了双方如何发现能力、交换请求和返回结果；它不是某一个具体应用，也不是某项具体操作。

> **例子：**可以把 MCP 想成统一的插头与插座标准：一个支持 MCP 的 AI 客户端，能够按约定连接一个提供文件搜索能力的 MCP 服务端，并请求搜索某个目录。文件搜索本身是工具能力，MCP 约定连接和交互方式。

### 插件（Plugin / 集成）

> **是什么：**产品对外部服务或能力的一种集成方式。不同平台对“插件”的定义不同；它可能包含连接配置、授权、工具描述、界面和调用逻辑，也可能使用 MCP 或其他接口技术。

> **例子：**一个云盘集成让 AI 搜索云盘文件。云盘是外部应用，搜索文件是工具能力，集成负责让 AI 产品能够安全地使用该能力；实现方式可能是 MCP，也可能是专用 API。

> **对你原来理解的修正：**插件不一定等于“Skill + 应用 + MCP”。它是一个较宽泛的集成概念，不同产品实现方式不同；Skill 可以与插件配合，但不是插件的必备组成。

### Agent（智能体）

> **是什么：**一个围绕目标运行的 AI 系统。它通常使用大模型来理解和规划，并可能结合指令或 Skill、工具、外部应用、状态记录及执行控制，完成多步任务。是否需要人确认，取决于任务、权限和产品设计。

> **例子：**你说“帮我安排下周和小林的半小时会议”。Agent 可以先查询你的日历空档，再通过日历工具创建事件；如果还要联系小林，它可能需要邮件或消息工具，也可能先请你确认时间。

> **对你原来理解的修正：**“插件 + 大模型 = Agent”可以作为粗略印象，但并不完整。更稳妥的理解是：**Agent 是一种组织模型、指令、工具和执行流程来完成目标的系统**；插件只是可选的能力来源之一。


### SubAgent（子代理）(记忆会跟主agent分开不会互相污染)

> **是什么：**主 Agent 把一个较大的任务拆成几个清楚、彼此独立的小任务，交给多个子代理并行处理；主 Agent 负责汇总结果、协调和整合。

> **例子：**开发“设备巡检记录生成报告”的 Python 工具。先让主 Agent 制定开发计划并等你确认；确认后，可让三个 SubAgent 分别检查现有记录格式、整理测试用例、查找相似开源项目及其许可证。主 Agent 汇总这些结果后再实施。实现时，也可以把互不冲突的模块交给不同代理。

> **怎么调用：**在 Codex 中直接说“请把以下独立任务交给多个 SubAgent 并行处理”，并列出每个代理的任务、是否允许修改文件、希望返回什么结果。桌面版可查看代理活动；CLI 中可用 `/subagents` 查看或切换代理。

> **使用建议：**适合并行调研、检查不同模块、编写互相独立的测试。简单任务或前后依赖很强的任务通常不适合拆分；多个代理同时改同一文件容易冲突，且会增加 Token 用量。没有单独设置时，子代理继承主代理的模型和推理强度。

参考：[Codex Subagents 官方说明](https://learn.chatgpt.com/docs/agent-configuration/subagents)。

## AGENTS.md：Codex 的工作说明文件
**一句话记忆：**个人 `AGENTS.md` 管“你通常希望 Codex 怎么工作”，项目 `AGENTS.md` 管“在这个项目里要遵守什么”。

`AGENTS.md` 是写给 Codex 等编码 Agent 的说明文件。它通常不是程序代码，也不是一个会自己运行的 Agent；它更像是 Agent 开始工作前会读取的“工作约定”，用来告诉 Agent 项目背景、做事规则和偏好。Codex 会根据当前任务所在目录查找适用的说明文件。它的具体发现规则可能受产品版本和运行环境影响。

### 个人目录中的 AGENTS.md

个人级说明文件通常放在 Codex 的个人配置目录，例如本机的 `C:\Users\wu\.codex\AGENTS.md`。它适合记录你希望 Codex 在**多个项目中都遵守**的偏好。

> **例子：**“默认用中文回复；解释新概念时给一个简单例子；修改文件前先了解现有内容。”这些习惯无论你在哪个项目工作通常都适用。

> 可以把它想成你的“个人工作习惯说明”。它不属于某个项目；修改它是为了改变跨项目的通用偏好。

### learn 项目目录中的 AGENTS.md

项目级说明文件放在项目根目录，例如 `C:\Users\wu\Desktop\ai\codex\learn\AGENTS.md`。它适合记录**只对 learn 项目有效**的背景和规则。

> **例子：**“本项目用于整理 AI 入门学习笔记；新增说明优先使用中文 Markdown；概念尽量配通俗例子。”这些规则只针对 learn 项目，不一定适用于你的其他代码库。

> **截至本次整理，learn 目录里还没有 `AGENTS.md`。如果创建它，之后在该项目中工作时，Codex 就可以参考其中的项目约定。

### 两者如何一起生效

当两份文件都适用于当前任务时，可以把它们理解成**通用偏好 + 项目补充**：个人文件提供跨项目习惯，项目文件补充当前项目的专属要求。若规则发生冲突，Codex 通常按更具体、离当前工作目录更近的项目说明来处理；但实际行为也会受更高优先级的系统规则、安全要求和产品运行方式影响。项目说明不会修改个人文件本身。

> **例子：**个人文件写“默认中文回复”，learn 项目文件再写“术语第一次出现时附英文全称”。在 learn 项目里，Codex 可以同时遵守两条；中文是通用偏好，补充英文全称是项目的额外约定。

### 怎么选择写在哪里

- 你希望 Codex **到处都这么做**：写入个人目录的 `AGENTS.md`。
- 你希望 Codex **只在 learn 项目这么做**：写入 learn 根目录的 `AGENTS.md`。
- 同一条规则不要在多处重复很多遍；长期规则写清楚、简短具体，效果通常更好。

## Codex 对话里的 `/`、`@` 和 `$`

- **`/` 斜杠：**输入斜杠命令，查看或执行 Codex 提供的操作。例：输入 `/skills` 查看 Skill，输入 `/plugins` 打开插件列表。可用命令以输入框弹出的菜单为准。
- **`@` 艾特：**在支持的界面里提及或插入对象，例如文件、应用或 Skill Creator。例：`@skill-creator 帮我创建一个整理测试记录的 Skill`。输入 `@` 后看候选菜单，具体支持项会因界面而异。
- **`$` 美元符号：**显式调用 Skill。例：`$test-note 整理这段测试记录`。`$` 后应使用已安装且当前会话可识别的 Skill 名称。

**简单记忆：**`/` 找命令，`@` 选或提及对象，`$` 调用 Skill。输入符号后优先从弹出的候选项中选择，避免猜名称。

## 不同主题使用不同对话

为了减少上下文混杂，**不同主题尽量新开一个对话；需要在同一任务中隔离并行子任务时，可以使用 SubAgent**。

- **新开对话：**适合主题或目标不同的工作。例如记账本开发、现场故障排查、学习 Git，分别放在不同对话里。
- **使用 SubAgent：**适合把同一任务中彼此独立的小工作分开处理。例如开发记账本时，让一个 SubAgent 调研相似开源项目，另一个检查需求文档，再由主 Agent 汇总结果。交办时要写清任务、范围和交付内容。
- **继续原对话：**适合同一主题或项目的连续工作，便于沿用已有背景。若目标明显改变或旧对话包含大量无关内容，建议新开对话，并说明项目位置和当前目标。

SubAgent 能帮助隔离子任务的处理过程，但主对话仍负责整体目标、汇总和决策；它不等于一个完全独立的新主题对话。

## 如何使用 Codex 计划模式

计划模式适合复杂任务：Codex 先了解需求、分析方案并列出步骤，供你查看和调整，然后再进入实施。

1. 在 Codex 输入框输入 `/plan`，选择计划模式。具体选项以当前界面为准。
2. 描述目标和要求，例如：“做一个 Python 记账本，支持收入、支出和月度统计，先制定计划。”
3. 查看计划，提出修改意见；满意后按界面提示进入实施，也可以明确告诉 Codex“按这个计划执行”。
4. 按需要在模型选择器中切换模型：复杂规划可选推理能力较强的模型，实施时可选足以完成任务的模型。是否能切换、费用或用量如何计算，以实际界面和账户规则为准。

普通聊天里说“先列计划”也能得到计划，但不一定会开启正式的计划模式。
**开发程序时的原则：**先用计划模式明确目标、主要功能、实现步骤和关键风险；计划需要调整时，先讨论并确认，再开始开发。前期计划越充分，开发时越少返工，后期维护越容易。

**简单例子：**开发记账本前，先确认收入与支出、分类、月度统计、数据保存方式和运行环境，再按确定的计划开始编码。

参考：[OpenAI：使用 Codex 处理长期任务](https://developers.openai.com/blog/run-long-horizon-tasks-with-codex)。

## Codex 里的终端为什么会置灰

如果菜单中的“终端”是灰色，先检查当前模式。ChatGPT/Work 模式主要用于对话和工作；Codex 模式才用于本地项目、终端和开发工具。

**例子：**点击左上角的模式切换菜单，从 ChatGPT/Work 切换到 **Codex**，再打开本地项目。若仍然置灰，再检查是否已进入本地项目，以及应用是否需要更新或重启。

## Git 最常用命令

你主要需要记住三件事：**保存一个版本、切到历史版本、选择一个版本继续修改。**以下命令都在项目目录的终端中运行。

### 1. 提交当前版本

修改程序后，用 `git add` 选择要保存的文件，再用 `git commit` 保存成一个版本：

```bash
git add app.py
git commit -m "增加减法功能"
```

例子：第一次提交是“计算器支持加法”，修改后提交“增加减法功能”。Git 会保留这两个版本，之后可以查看或切换。

### 2. 列出版本并切换查看

```bash
git log --oneline
```

可能看到：

```text
a1b2c3d 增加减法功能
e4f5g6h 创建加法计算器
```

左边的短编号代表版本。临时切换到旧版本查看或运行：

```bash
git switch --detach e4f5g6h
```

看完后回到原来的最新分支：

```bash
git switch main
```

如果你的主分支叫 `master`，就用 `git switch master`。临时查看历史版本时，Git 会提示处于“分离 HEAD”；这是正常的，适合查看，不适合直接在这个状态下继续开发。

### 3. 选择某个版本继续修改

**从最新版本继续：**切回主分支后修改文件并提交，新版本会接在最新版本后面。

```bash
git switch main
```

然后编辑 `app.py`，再运行 `git add app.py` 和 `git commit -m "改进计算器界面"`。

**从历史版本开一条新开发线：**用历史版本编号创建分支。这样旧版本和主线互不覆盖：

```bash
git switch -c old-version-experiment e4f5g6h
```

例子：你发现旧版加法计算器更适合做一个简洁版本，就从它创建 `old-version-experiment` 分支，在这条分支上修改和提交；主分支仍保留最新的加减法版本。以后可用 `git switch main` 回到主线，或用 `git switch old-version-experiment` 回到这条旧版本开发线。

### 记忆方法

```text
保存版本：git add 文件名 → git commit -m "说明"
查看版本：git log --oneline
临时看旧版：git switch --detach 版本编号
从旧版继续改：git switch -c 新分支名 版本编号
回到最新主线：git switch main（或 master）
```

切换前先运行 `git status`。如果有未提交的修改，先提交或备份；不要用 `git reset --hard` 作为普通切换方法，它会直接丢弃未保存的改动。



### 用 Git 管理整个 Python 项目

把 Git 仓库放在项目最外层文件夹，就能一起管理里面的所有 Python 文件和说明文档。初学时记住：**每次改完项目，保存一个整体版本。**

例如项目结构：

```text
设备测试工具/
├── main.py
├── report.py
├── checks/
│   └── network_check.py
├── README.md
└── .gitignore
```

第一次设置时，在 `设备测试工具` 项目根目录打开终端，运行：

```bash
git init
git add .
git commit -m "创建设备测试工具"
```

以后每次修改完，不用逐个挑文件，直接运行下面两行，把整个项目的改动一起保存为一个新版本：

```bash
git add .
git commit -m "说明这次改了什么"
```

例如：

```bash
git add .
git commit -m "增加网络检查功能"
```

`.gitignore` 用来排除不需要保存的文件。Python 项目先放入下面三行即可：

```text
.venv/
__pycache__/
*.pyc
```
**例子：**项目目录里的 `.gitignore` 写有 `.venv/`，那么运行 `git add .` 时，Git 会提交 `app.py` 等项目文件，但跳过 `.venv` 文件夹。

**需要自己创建吗？**需要在项目根目录创建一次。新建名为 `.gitignore` 的普通文本文件（注意开头有点，文件名没有 `.txt` 扩展名），把要忽略的内容写进去并保存：

```text
.venv/
__pycache__/
*.pyc
```

之后每次提交项目时，Git 会按这个文件里的规则自动忽略这些内容。

这样 `.venv` 虚拟环境和 Python 缓存不会被提交。记住这三步就够了：**项目根目录建一次仓库；每次改完运行 `git add .`；再用 `git commit -m "改动说明"` 保存版本。**
总结一句话类似于虚拟机快照，但是更强大git可以将不同分支合并形成一个主分支，大家可以对同一个项目的不同功能各自修改，然后大家最后全部合入主干分支，完成多人协同开发一个项目的目的

























## Codex 聊天、Git 工作树、分支与合并实战

> 记录于 2026-12-13。第十一节中的工作树、分支及提交状态为当时的快照。

我们从零开始讲。这次先不急着操作你的项目，而是通过一个完整的例子，搞明白 **Git 仓库、分支、工作树、Codex 聊天、提交、合并**之间的关系。

学完这个例子，你应该就能明白为什么经常发生分支占用，以及新工作树开发完成后，如何把成果合并回来。

### 一、首先理解六个基本概念

假设你准备开发一个叫作 `TestTool` 的自动化测试工具。

| 名称 | 英文 | 通俗理解 |
|---|---|---|
| 仓库 | Repository | 整个项目及其版本历史 |
| 分支 | Branch | 一条独立的开发路线 |
| 工作树 | Worktree | 实际存放项目文件的工作目录 |
| 聊天 | Chat | 负责完成任务的 AI 对话 |
| 提交 | Commit | 将当前修改保存为一个 Git 版本 |
| 合并 | Merge | 将一条开发路线的成果整合到另一条路线 |

我们用一个工厂的例子来理解。

| Git 概念 | 工厂中的对应事物 |
|---|---|
| 仓库 | 工厂 |
| 分支 | 产品设计方案 |
| 工作树 | 生产车间 |
| Codex 聊天 | 工程师 |
| 提交 | 保存一版设计成果 |
| 合并 | 整合不同工程师的设计成果 |
| GitHub | 远程资料库 |

这里有三个非常重要的关系：

- 一个仓库可以有多个分支。
- 一个仓库可以有多个工作树。
- 多个工作树共享同一个 Git 仓库的版本历史，但分别拥有自己的项目文件。

### 二、第一阶段：最开始只有一个项目

假设你在电脑桌面创建了一个自动化测试工具项目。

```text
C:\Users\wu\Desktop\TestTool
│
├── .git
├── main.py
├── report.py
└── README.md
```

目前只有一个功能，生成测试报告。

生成的报告如下：

| 测试项目 | 测试结果 |
|---|---|
| CPU 测试 | PASS |
| 内存测试 | PASS |
| 网络测试 | FAIL |

你将这个版本提交到了 Git。

我们把这次提交叫作 `A`。

此时的关系如下。

```mermaid
flowchart TD
    R[Git 仓库 TestTool]
    R --> M[main 主分支]
    M --> A[提交 A<br/>初始版本]
    W[桌面工作树] --> M
    C[聊天 1] --> W
    style W fill:#dbeafe,stroke:#2563eb
    style M fill:#dcfce7,stroke:#16a34a
```

| 项目 | 当前状态 |
|---|---|
| 仓库数量 | 1 |
| 工作树数量 | 1 |
| 分支数量 | 1 |
| 聊天数量 | 1 |
| 当前分支 | main |
| 当前提交 | A |

**注意，你最开始创建的桌面项目目录，本身就是一个工作树，称为主工作树。**

即使你从来没有点击过 Codex 的工作树功能，它也已经存在。

---

### 三、第二阶段：在新工作树中创建聊天

现在你有两个需求，想让 Codex 同时完成。

- 聊天 1：继续维护原来的程序。
- 聊天 2：给测试报告增加一列「测试时间」。

你希望聊天 2 开发过程中，不影响聊天 1 的正常使用。

于是你在 Codex 中选择：

**新建聊天 → 工作树 → 选择以 main 为基础 → 输入任务。**

例如输入：

> 请给测试报告增加一列测试时间，记录每个测试项目的执行时长。

Codex 就会创建一个新的独立工作目录。

假设新目录叫作 `abcd`。

```text
C:\Users\wu\Desktop\TestTool
│
├── main.py
├── report.py
└── README.md


C:\Users\wu\.codex\worktrees\abcd\TestTool
│
├── main.py
├── report.py
└── README.md
```

现在你电脑上就有两套项目文件了。

```mermaid
flowchart TD
    R[同一个 Git 仓库]
    R --> A[提交 A]
    A --> W1[旧工作树<br/>桌面 TestTool]
    A --> W2[新工作树<br/>abcd/TestTool]
    W1 --> C1[聊天 1<br/>维护原有功能]
    W2 --> C2[聊天 2<br/>增加测试时间]
    style W1 fill:#dbeafe,stroke:#2563eb
    style W2 fill:#fef3c7,stroke:#d97706
```

此时两个目录中的文件内容一模一样。

但是聊天 2 修改自己的 `report.py`，聊天 1 目录中的 `report.py` 不会跟着改变。

这就是工作树的文件隔离作用。

#### 这里有一个特别容易误解的地方

**新建工作树，是否一定会创建一个新的 Git 分支？**

答案是：不一定。

Codex 默认创建工作树时，通常采用 `Detached HEAD`，也就是分离头指针状态。

按照 OpenAI 官方说明，选择 `main` 作为工作树的基础，意味着使用 `main` 当前指向的提交作为起点，Codex 默认会以分离状态开始工作。[官方工作树文档](https://developers.openai.com/codex/app/worktrees/)

此时实际情况如下：

| 工作树 | 使用的分支 | 所处版本 |
|---|---|---|
| 旧工作树 | main | A |
| 新工作树 | Detached HEAD | A |

它们处在同一个版本，但是只有旧工作树占用了 `main` 分支。

---

### 四、第三阶段：理解 Detached HEAD（分离状态）

这个概念是你目前容易混乱的地方，我们单独讲一下。

Git 中每次提交都有一个唯一编号，例如：

```text
0dc8f7f
6907f3e
0e96df9
```

可以把这些编号理解为版本编号。

而分支本质上是一个可以移动的指针，指向某次提交。

例如：

```text
main
  ↓
提交 A
```

当你再次提交代码时：

```text
          main
            ↓
提交 A ──→ 提交 B
```

`main` 指针会自动移动到最新的提交 B。

##### 正常分支状态

```text
工作树
  ↓
main 分支
  ↓
提交 A
```

##### Detached HEAD 状态

```text
工作树
  ↓
提交 A
```

分离状态下，工作树直接指向某次提交。

它依然可以：

- 查看代码。
- 修改代码。
- 运行程序。
- 测试程序。
- 提交代码。
- 创建新分支。

不过如果你准备长期保留开发成果，建议创建一个有名字的分支，方便后续管理和合并。

---

### 五、第四阶段：给新工作树创建一个分支

回到我们的例子。

现在聊天 2 已经在新工作树中，我们给它创建一个分支：

```text
codex/add-time
```

你可以直接对聊天 2 说：

> 请在当前工作树中创建一个名为 codex/add-time 的分支，后续在这个分支中开发测试时间功能。

对应的 Git 命令是：

```bash
git switch -c codex/add-time
```

此时关系如下。

```mermaid
flowchart TD
    R[Git 仓库]
    R --> A[提交 A]
    M[main 分支] --> A
    F[codex/add-time 分支] --> A
    W1[旧工作树] --> M
    W2[新工作树] --> F
    C1[聊天 1] --> W1
    C2[聊天 2] --> W2
    style W1 fill:#dbeafe,stroke:#2563eb
    style W2 fill:#fef3c7,stroke:#d97706
    style M fill:#dcfce7,stroke:#16a34a
    style F fill:#f3e8ff,stroke:#9333ea
```

| 对比项目 | 旧工作树 | 新工作树 |
|---|---|---|
| 聊天 | 聊天 1 | 聊天 2 |
| 目录 | 桌面 TestTool | abcd/TestTool |
| 分支 | main | codex/add-time |
| 当前版本 | A | A |
| 文件内容 | 相同 | 相同 |
| 是否可以独立开发 | 可以 | 可以 |

虽然创建了两个分支，但它们目前指向同一次提交 A。

---

### 六、为什么经常出现分支占用问题？

现在进入你最关心的部分。

#### 1. Git 的基本限制

**同一个 Git 仓库中的一个本地分支，默认只能同时被一个工作树检出使用。**

例如下面这种情况允许：

```mermaid
flowchart LR
    W1[旧工作树] --> M[main]
    W2[新工作树] --> F[codex/add-time]
    style M fill:#dcfce7,stroke:#16a34a
    style F fill:#dcfce7,stroke:#16a34a
```

两个工作树使用不同的分支，正常。

但是下面这种情况就会出现占用问题：

```mermaid
flowchart LR
    W1[旧工作树] --> M[main]
    W2[新工作树] -.尝试切换.-> M
    M --> E[Git 拒绝切换]
    style M fill:#fee2e2,stroke:#dc2626
    style E fill:#fee2e2,stroke:#dc2626
```

因为旧工作树正在使用 `main`，新工作树也想切换到 `main`。

Git 会返回类似错误：

```text
fatal: 'main' is already used by worktree at
'C:/Users/wu/Desktop/TestTool'
```

翻译过来就是：

> main 分支已经被另一个工作树使用。

#### 2. 为什么 Git 要这样限制？

假设 Git 允许两个工作树同时使用 `main`。

最开始：

```text
旧工作树 → main → 版本 A
新工作树 → main → 版本 A
```

接下来旧工作树提交了新版本 B。

```text
旧工作树文件：版本 B
新工作树文件：版本 A

main 已经指向版本 B
```

这时候新工作树的实际文件和它所使用的分支版本就不一致了。

如果两边继续提交、回退或者合并，就容易产生混乱。

因此 Git 默认限制一个本地分支同时只能被一个工作树使用。

#### 3. 哪些情况允许，哪些情况不允许？

| 旧工作树 | 新工作树 | 是否允许 |
|---|---|---|
| main | main | ❌ |
| main | codex/add-time | ✅ |
| main | Detached HEAD | ✅ |
| codex/test | codex/test | ❌ |
| Detached HEAD | Detached HEAD | ✅ |
| main 指向版本 A | 其他分支指向版本 A | ✅ |

请特别记住：

**同一个提交可以被多个工作树同时使用，同一个本地分支默认只能被一个工作树使用。**

---

### 七、第五阶段：在新工作树中开发功能

现在聊天 2 开始修改程序。

原来的测试报告如下：

| 测试项目 | 测试结果 |
|---|---|
| CPU 测试 | PASS |
| 内存测试 | PASS |
| 网络测试 | FAIL |

聊天 2 修改完成后：

| 测试项目 | 测试结果 | 测试时间 |
|---|---|---|
| CPU 测试 | PASS | 5 秒 |
| 内存测试 | PASS | 8 秒 |
| 网络测试 | FAIL | 3 秒 |

此时的状态：

| 对比项目 | 旧工作树 | 新工作树 |
|---|---|---|
| 分支 | main | codex/add-time |
| 测试时间功能 | 没有 | 已完成 |
| 当前提交 | A | A |
| 是否有未提交修改 | 否 | 是 |

注意：虽然聊天 2 已经把程序写好了，但是还没有提交到 Git。

接下来你对聊天 2 说：

> 请测试新增的测试时间功能，确认正常后，将修改提交到当前分支。

对应的 Git 操作示例：

```bash
git add report.py
git commit -m "增加测试时间功能"
```

我们把这次提交叫作 B。

此时版本关系变成：

```mermaid
flowchart LR
    A((提交 A)) --> B((提交 B))
    M[main] --> A
    F[codex/add-time] --> B
    W1[旧工作树] --> M
    W2[新工作树] --> F
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
```

| 工作树 | 分支 | 版本 |
|---|---|---|
| 旧工作树 | main | A |
| 新工作树 | codex/add-time | B |

现在新工作树的开发成果已经保存到 Git 中。

但是旧工作树依然没有测试时间功能。

---

### 八、第六阶段：如何把新工作树的成果合并到旧工作树？

**这是整个流程中最重要的一步。**

你的目标是让旧工作树中的 `main` 分支，也拥有新工作树开发的测试时间功能。

需要执行 Git 合并操作。

#### 第一步：回到旧工作树的聊天

也就是聊天 1。

确认它正在使用 `main` 分支。

#### 第二步：让 Codex 执行合并

你可以直接向聊天 1 发送：

> 请检查当前工作树是否干净，将 codex/add-time 分支的开发成果合并到当前 main 分支。如果发生冲突，先告诉我冲突内容。合并后进行测试。

对应的核心 Git 命令：

```bash
git merge codex/add-time
```

这里有一个非常重要的知识点。

**合并操作是在接收成果的分支中执行。**

```text
当前所在分支：main

执行：
git merge codex/add-time

含义：
把 codex/add-time 的成果合并进 main
```

[Git 官方合并说明](https://git-scm.com/docs/git-merge)

#### 第三步：合并完成

由于我们的例子中 `main` 没有其他新提交，Git 可以进行快进合并（Fast-forward）。

```mermaid
flowchart LR
    A((提交 A)) --> B((提交 B))
    M[main] --> B
    F[codex/add-time] --> B
    W1[旧工作树] --> M
    W2[新工作树] --> F
    style B fill:#dcfce7,stroke:#16a34a
```

现在两个分支都指向版本 B。

| 对比项目 | 旧工作树 | 新工作树 |
|---|---|---|
| 分支 | main | codex/add-time |
| 当前版本 | B | B |
| 测试时间功能 | ✅ | ✅ |
| 文件内容 | 相同 | 相同 |

此时你打开桌面上的项目，就可以看到新增的测试时间功能了。

##### 这里特别注意

合并过程中：

- 不需要手动复制文件夹。
- 不需要把两个工作树切换到同一个分支。
- 不需要先删除新工作树。
- 本地分支之间合并不需要经过 GitHub。
- 新工作树仍然可以继续使用自己的分支。

**即使 `codex/add-time` 正被新工作树占用，旧工作树依然可以合并它。**

分支占用限制的是切换检出，读取和合并该分支是允许的。

这也是你之前可能一直困惑的地方。

---

### 九、如果两个工作树同时进行了开发怎么办？

接下来我们增加一点难度。

假设两个聊天同时工作。

| 聊天 | 分支 | 开发内容 |
|---|---|---|
| 聊天 1 | main | 增加测试人员列 |
| 聊天 2 | codex/add-time | 增加测试时间列 |

原始版本为 A。

聊天 1 开发后提交为 C。

聊天 2 开发后提交为 B。

```mermaid
flowchart LR
    A((A 初始版本)) --> C((C 增加测试人员))
    A --> B((B 增加测试时间))
    C --> M[main]
    B --> F[codex/add-time]
    style C fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
```

现在两个分支都有了各自的新成果。

##### 聊天 1 的报告

| 测试项目 | 测试结果 | 测试人员 |
|---|---|---|
| CPU 测试 | PASS | 张三 |

##### 聊天 2 的报告

| 测试项目 | 测试结果 | 测试时间 |
|---|---|---|
| CPU 测试 | PASS | 5 秒 |

我们依然在旧工作树的 `main` 分支执行：

```bash
git merge codex/add-time
```

如果两边修改的位置没有冲突，Git 可以自动合并。

如果两边恰好修改了同一段代码，就可能出现合并冲突，需要确认如何整合。

解决完成后，生成新的提交 D。

```mermaid
flowchart LR
    A((A)) --> C((C 测试人员))
    A --> B((B 测试时间))
    C --> D((D 合并版本))
    B --> D
    D --> M[main]
    B --> F[codex/add-time]
    style D fill:#dcfce7,stroke:#16a34a
```

最终希望得到的测试报告：

| 测试项目 | 测试结果 | 测试人员 | 测试时间 |
|---|---|---|---|
| CPU 测试 | PASS | 张三 | 5 秒 |

这样，两个聊天的成果就整合到了一起。

这就是 Git 并行开发的基本原理。

---

### 十、「移动到工作树」和「合并」有什么区别？

回到你之前截图中的那个按钮。

这几个操作一定要区分开。

| 操作 | 作用 |
|---|---|
| 在新工作树中创建聊天 | 新建独立的工作环境和聊天 |
| 移动到工作树 | 将现有聊天和开发状态移交到独立工作目录 |
| 移交回本地 | 将现有聊天和开发状态移回本地工作目录 |
| 创建分支 | 创建一条新的开发路线 |
| 切换分支 | 当前工作目录改为使用另一个分支 |
| 提交 | 保存一版修改成果 |
| 合并 | 整合两个分支的开发成果 |
| 推送 | 将本地提交发送到远程仓库 |
| 创建 Pull Request | 向远程仓库提出合并请求 |

举个最简单的例子：

- **移动到工作树**：让工程师换一个车间继续工作。
- **新工作树中创建聊天**：安排另一名工程师去独立车间工作。
- **合并分支**：将工程师完成的设计整合到正式产品中。
- **推送 GitHub**：将成果上传到远程资料库。

---

#### Codex 工作树移交与 Git 分支合并

##### 一、三个功能分别有什么作用？

| 功能 | 作用 | 是否自动合并到 main |
|---|---|---|
| 移动到工作树 | 将当前聊天和开发任务移至独立工作目录 | 否 |
| 移动到主检出 | 将当前聊天和开发任务移回本地项目目录 | 否 |
| Git Merge | 将开发分支的成果合入目标分支 | 目标为 main 时，是 |

首先要区分两个概念：

- **主检出（Main Checkout）**：电脑上原始的项目工作目录。
- **主分支（main）**：Git 仓库中的主开发分支。

主检出可以使用不同的分支，例如 `main`、`codex/dev`、`codex/test`。

---

##### 二、完整操作流程图

假设你正在开发一个自动化测试工具，使用 `codex/dev` 开发分支，开发到一半时，突然需要处理现场紧急故障。

```mermaid
flowchart TD
    A[主检出：桌面项目目录<br/>聊天 A 使用 codex/dev 分支<br/>新功能开发进度 50%]
    A --> B[① 点击移动到工作树]

    B --> C[独立工作树<br/>codex/dev 分支]
    B --> D[主检出<br/>切换到 main 分支]

    C --> E[聊天 A 继续开发新功能]
    D --> F[新建聊天 B<br/>修复现场紧急故障]

    E --> G[新功能开发完成<br/>Git Commit 提交]
    F --> H[现场故障修复完成<br/>Git Commit 提交]

    G --> I[② 点击移动到主检出]
    H --> I

    I --> J[主检出切换到 codex/dev 分支<br/>可以看到新增功能]
    I --> K[独立工作树<br/>释放 codex/dev 分支]

    J --> L[本地使用 VS Code 调试和测试]
    L --> M[测试通过并提交所有修改]

    M --> N[③ git switch main<br/>切换到主分支]
    N --> O[④ git merge codex/dev<br/>合并开发分支]

    O --> P{是否存在冲突}
    P -->|有| Q[解决冲突并完成合并提交]
    P -->|无| R[合并完成]
    Q --> R

    R --> S[main 同时拥有新功能<br/>和现场故障修复成果]
    S --> T[验证程序运行正常]
    T --> U[⑤ git push origin main<br/>同步到 GitHub]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
    style D fill:#dbeafe,stroke:#2563eb
    style I fill:#fef3c7,stroke:#d97706
    style J fill:#dbeafe,stroke:#2563eb
    style K fill:#eeeeee,stroke:#888888
    style N fill:#f3e8ff,stroke:#9333ea
    style O fill:#f3e8ff,stroke:#9333ea
    style P fill:#fee2e2,stroke:#dc2626
    style S fill:#dcfce7,stroke:#16a34a
    style U fill:#dcfce7,stroke:#16a34a
```

##### 三、各阶段的详细说明

###### ① 移动到工作树

将正在进行的开发任务转移到独立工作目录中，腾出本地项目目录处理其他任务。

| 工作位置 | 使用分支 | 负责的任务 |
|---|---|---|
| 主检出 | main | 修复现场故障 |
| 独立工作树 | codex/dev | 开发新功能 |

两个聊天可以同时开发，各自修改自己的项目文件。

###### ② 移动到主检出

新功能开发完成后，将聊天及开发状态移回桌面项目目录，方便使用 VS Code 进行运行、调试和测试。

| 工作位置 | 使用分支 | 状态 |
|---|---|---|
| 主检出 | codex/dev | 可以看到新功能 |
| 独立工作树 | 通常为分离状态 | 释放开发分支 |
| main 分支 | 暂时未被检出 | 保留故障修复成果 |

**此时虽然桌面项目已经能够看到新增功能，但新增功能还没有合入 main 主分支。**

###### ③ 切换到 main 主分支

确认开发分支的所有修改均已提交，然后执行：

```bash
git switch main
```

此时桌面项目重新显示 `main` 分支的文件。

刚才开发的新功能可能会暂时消失，因为它仍然保存在 `codex/dev` 分支中。

###### ④ 将开发成果合并到 main

执行：

```bash
git merge codex/dev
```

含义是将 `codex/dev` 分支的开发成果合并到当前所在的 `main` 分支。

```mermaid
flowchart LR
    A[初始版本] --> B[main 分支<br/>修复现场故障]
    A --> C[codex/dev 分支<br/>增加新功能]
    B --> D[Git Merge]
    C --> D
    D --> E[main 最新版本<br/>故障修复 + 新增功能]
    style B fill:#dbeafe,stroke:#2563eb
    style C fill:#dcfce7,stroke:#16a34a
    style D fill:#fef3c7,stroke:#d97706
    style E fill:#dcfce7,stroke:#16a34a
```

合并成功后，`main` 主分支才正式拥有两边的开发成果。

###### ⑤ 推送到 GitHub

检查远程分支状态、完成必要的同步并验证合并结果后，执行：

```bash
git push origin main
```

将本地 `main` 分支的最新提交同步到 GitHub。

---

##### 四、整个操作过程的状态变化

| 操作阶段 | 主检出使用的分支 | 独立工作树使用的分支 | main 是否拥有完整新功能 |
|---|---|---|---|
| 开始开发 | codex/dev | 无 | ❌ |
| 移动到工作树 | main | codex/dev | ❌ |
| 工作树开发完成并提交 | main | codex/dev | ❌ |
| 移动到主检出 | codex/dev | 分离状态 | ❌ |
| 本地调试完成 | codex/dev | 分离状态 | ❌ |
| 切换到 main | main | 分离状态 | ❌ |
| Git Merge 合并完成 | main | 分离状态 | ✅ |
| Git Push 推送完成 | main | 分离状态 | ✅ |

以上为典型操作示例，实际移交时的分支安排取决于当前环境和分支占用情况。

---

##### 五、能否省略移动到主检出，直接合并？

**完全可以，而且这种方式更加简单。**

如果独立工作树中的功能已经开发完成并通过测试，就可以直接在使用 `main` 分支的主检出中执行合并。

```mermaid
flowchart TD
    A[主检出开发新功能] --> B[移动到工作树]
    B --> C[独立工作树<br/>codex/dev 开发新功能]
    B --> D[主检出<br/>main 修复故障]
    C --> E[开发完成并提交]
    D --> F[修复完成并提交]
    E --> G[在主检出的 main 分支执行<br/>git merge codex/dev]
    F --> G
    G --> H[验证合并结果]
    H --> I[git push origin main]
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
    style D fill:#dbeafe,stroke:#2563eb
    style G fill:#f3e8ff,stroke:#9333ea
    style I fill:#dcfce7,stroke:#16a34a
```

即使 `codex/dev` 分支仍然被独立工作树占用，也可以合并它。

Git 的分支占用限制主要针对分支检出操作，允许其他工作树读取和合并该分支。

###### 两种方式如何选择？

| 使用场景 | 推荐方式 |
|---|---|
| 需要回到桌面项目继续开发 | 移动到主检出 |
| 需要使用本地 VS Code 调试 | 可以移动到主检出 |
| 工作树已经完成开发和测试 | 直接合并 |
| 多个工作树的成果需要汇总 | 在 main 中分别合并 |
| 需要将成果上传到 GitHub | 合并完成后推送 |

---

##### 六、以后可以直接使用的 Codex 提示词

**第一步：在独立工作树中。**

> 检查当前工作树的修改内容，完成测试后，将修改提交到当前开发分支。

**第二步：在 main 分支所在的工作树中。**

> 将 codex/dev 分支的开发成果合并到 main 主分支，检查是否存在冲突，保留双方有效修改，合并后验证功能是否正常。

**第三步：发布到 GitHub。**

> 检查本地 main 和远程 main 的差异，确认没有问题后推送到 GitHub。

**第四步：清理工作树。**

> 检查开发分支是否已全部合入 main，确认没有遗漏的修改和未提交的文件后，清理对应工作树和开发分支。

---

##### 七、最终总结

| 功能 | 一句话理解 |
|---|---|
| 移动到工作树 | 把工作搬出去 |
| 移动到主检出 | 把工作搬回来 |
| Git Commit | 保存开发成果 |
| Git Switch | 切换开发路线 |
| Git Merge | 汇总开发成果 |
| Git Push | 上传开发成果 |

**最重要的结论：**

移动到工作树和移动到主检出，解决的是**在哪里工作**的问题。

Git Merge 解决的是**如何将开发成果合入主分支**的问题。

如果最终目的只是把工作树中的修改合入 `main` 主分支，那么在工作树完成提交后，直接在 `main` 所在的工作目录执行 `git merge 开发分支名` 即可。

---

### 十一、结合你电脑上的真实情况

我刚刚重新检查了你的 `learn` 仓库。

当前共有 **8 个工作树、8 个本地分支**。两者数量相同只是碰巧。

#### 1. 当前工作树情况

| 工作树 | 当前分支 | 提交版本 |
|---|---|---|
| 桌面 learn | 🟢 `codex/2` | 0e96df9 |
| 2b0e | 分离状态 | 1c03bc4 |
| 32c8 | 分离状态 | 0e96df9 |
| 3e12 | 分离状态 | 6907f3e |
| 62e0 | 分离状态 | 22ed29b |
| 8ce5 | 分离状态 | 0dc8f7f |
| ba7e | 🔴 `main` | 0dc8f7f |
| c2c0 | 分离状态 | 0dc8f7f |

#### 2. 当前分支占用情况

| 分支名称 | 占用情况 | 桌面项目能否直接切换 |
|---|---|---|
| `main` | ba7e 工作树使用中 | ❌ |
| `codex/2` | 桌面正在使用 | 当前分支 |
| `codex/2333` | 空闲 | ✅ |
| `codex/2hhhhh` | 空闲 | ✅ |
| `codex/branch-1` | 空闲 | ✅ |
| `codex/branch-2` | 空闲 | ✅ |
| `codex/branch-3` | 空闲 | ✅ |
| `codex/learn2` | 空闲 | ✅ |

上表中的可切换状态仅考虑分支占用条件。

你之前频繁遇到分支占用，就是因为在不同工作树中来回切换同一个分支，或者 Codex 移交过程中需要使用已经被占用的分支。

另外，你当前的本地 `main` 和远程 `origin/main` 已经出现分叉，本地领先 1 个提交、落后 2 个提交。正式合并之前还需要检查这些提交的具体内容。

本次仅进行了检查，没有修改你的项目。

---

### 十二、以后建议你采用的开发模式

对于你这种个人开发、学习以及自动化测试工具开发场景，我建议采用下面这种结构。

```mermaid
flowchart TD
    G[GitHub 远程仓库]
    G <--> M[桌面主工作树<br/>main]
    A[工作树 A<br/>codex/network-test] -->|开发完成后合并| M
    B[工作树 B<br/>codex/server-test] -->|开发完成后合并| M
    C[工作树 C<br/>codex/report] -->|开发完成后合并| M
    A1[聊天 A<br/>交换机测试] --> A
    B1[聊天 B<br/>服务器测试] --> B
    C1[聊天 C<br/>报告生成] --> C
    style M fill:#dcfce7,stroke:#16a34a
    style G fill:#dbeafe,stroke:#2563eb
```

##### 日常使用规则

1. 桌面项目尽量固定使用 `main`。
2. 每个独立开发任务创建一个新工作树。
3. 每个需要保留成果的工作树使用独立的功能分支。
4. 在各自工作树中开发、测试、提交。
5. 回到桌面项目，将功能分支合并到 `main`。
6. 测试通过后推送 GitHub。
7. 确认成果已经合并、工作区干净后，再清理不需要的工作树和分支。

### 十三、以后可以直接这样指挥 Codex

你不必记住所有 Git 命令。

##### 在新工作树的聊天中说

> 基于 main 创建独立的 codex/network-test 分支，在当前工作树中开发交换机测试功能。开发完成后测试并提交到当前功能分支，暂时不要合并和推送。

##### 在旧工作树的聊天中说

> 检查 codex/network-test 分支的提交内容以及与 main 的差异，确认没有问题后合并到 main，运行测试，验证功能是否正常。

##### 开发完成后说

> 检查对应工作树是否有未提交的文件，确认所有开发成果已经合并到 main 后，清理这个任务使用的工作树和功能分支。

---

**最后，你只需要记住这四句话：**

- **工作树解决的是在哪里开发。**
- **分支解决的是沿着哪条路线开发。**
- **提交解决的是如何保存开发成果。**
- **合并解决的是如何把不同的开发成果整合到一起。**

你之前一直想通过切换分支，把新工作树的成果带回来。对于这个需求，应该使用的功能是 **Git Merge（合并）**。

---

## Skills、MCP 与插件清单

> **最近更新：2026-12-09。**在 2026-12-07 的清单上，依据本机 Codex 配置、插件清单和本次会话可用工具补充记录。日期表示盘点时间。插件的安装状态、MCP 的连通状态和当前会话可见的应用能力需分别确认。

### Skills（技能）

#### 个人用户目录

- **brainstorming**：开始新功能或创意任务前梳理需求与方案。
- **caveman**：用简短直接的风格回答。
- **find-skills**：搜索适合任务的现成 Skill。
- **markitdown-convert**：指导把文档转换为 Markdown，不擅自安装转换程序。
- **playwright**：自动操作浏览器、填写网页和检查网页流程。
- **using-superpowers**：先检查并按适用 Skill 的流程工作。

#### Codex、编程与通用能力

- **desktop-review**：整理 Codex 桌面代码评审评论和 PR 差异链接。
- **computer-use**：操作 Windows 桌面应用。
- **create-statusline**：创建并启用 Codex CLI 状态栏。
- **review-agent**：对指定代码改动做只读、以缺陷为重点的审查。
- **openai-docs**：查阅 Codex 和 ChatGPT 功能、配置说明。
- **skill-creator**：创建或修改可复用的 Codex Skill。
- **skill-installer**：从精选目录或 GitHub 仓库安装 Skill。
- **plugin-management**：发现插件、查看权限和管理插件连接。
- **visualize**：创建图表、模拟、地图或交互式可视化。
- **imagegen**：生成或编辑位图图片。

#### Superpowers 插件提供的开发流程 Skills

Superpowers 是一套可组合的开发流程。下列 Skills 帮助 Agent 按任务需要梳理需求、规划、实现、调试和评审；其中 brainstorming 和 using-superpowers 与个人技能目录中的技能同名。

- **brainstorming**：先澄清需求并讨论设计。
- **using-superpowers**：检查并调用适用的 Superpowers 流程。
- **writing-plans**：把已确认的设计拆成可执行步骤。
- **executing-plans**：按计划逐项实施并复核。
- **subagent-driven-development**：将独立实施任务交给子 Agent，并做阶段评审。
- **dispatching-parallel-agents**：并行处理互相独立的子任务。
- **test-driven-development**：按先测试、再实现、再重构的循环开发。
- **systematic-debugging**：按步骤定位问题根因。
- **verification-before-completion**：完成前核实结果和证据。
- **requesting-code-review**：请求对改动进行代码评审。
- **receiving-code-review**：分析并处理收到的评审意见。
- **using-git-worktrees**：用独立工作区隔离并行开发分支。
- **finishing-a-development-branch**：检查分支成果并整理后续合并或保留步骤。
- **writing-skills**：编写和改进可复用的 Skills。
- **superpowers**：介绍并引导使用 Superpowers 开发流程。

#### Ponytail 插件提供的开发 Skills

- **ponytail**：用满足需求的最小改动完成开发，保留必要的校验和错误处理。
- **ponytail-review**：检查一次代码改动及相关代码的正确性、风险、性能和复杂度。
- **ponytail-audit**：只读检查整个仓库的缺陷、风险和可精简之处。
- **ponytail-debt**：汇总代码中明确标注的临时方案与技术债。
- **ponytail-gain**：查看项目公布的基准对比结果。
- **ponytail-help**：查看使用等级和命令速查。

#### Obsidian 插件提供的笔记 Skills

- **obsidian-markdown**：编写支持双向链接、嵌入、标注框和属性的 Obsidian Markdown 笔记。
- **obsidian-bases**：编辑 `.base` 文件，为笔记创建表格、卡片等视图并配置筛选和公式。
- **json-canvas**：创建和编辑 `.canvas` 文件中的节点、分组和连线。
- **obsidian-cli**：通过官方 CLI 搜索、读取和管理本地笔记。使用时需开启 Obsidian 桌面应用及其 CLI 功能。
- **obsidian-headless**：通过 Obsidian Headless 在命令行使用 Sync 或 Publish，适合无需打开桌面应用的同步和发布任务。
- **defuddle**：用 Defuddle CLI 将网页正文转成 Markdown。
- **knap**：用 Knap CLI 将 JSON 或 CSV 数据按模板生成 Markdown。

#### Remotion 视频 Skills

- **remotion-best-practices**：根据视频任务选择合适的 Remotion Skill。
- **remotion-create**、**remotion-markup**：新建视频并编写画面、动画和特效。
- **remotion-interactivity**、**remotion-studio**：让图层、时序和样式能在 Remotion Studio 编辑，并预览视频。
- **remotion-captions**、**remotion-maps**、**remotion-multimedia**：处理字幕、地图动画和音视频素材。
- **remotion-render**：导出视频、静帧或 OpenTimelineIO 时间线。
- **remotion-docs**、**remotion-license**、**remotion-upgrade**、**remotion-saas**：查阅文档和许可信息、升级 Remotion、构建使用 Remotion 的应用。

#### Canva 设计能力

- **canva-agent-guide**：选择合适的 Canva 工作流程和工具。
- **canva-autofill**：用结构化内容填充 Canva 品牌模板。
- **canva-brand-check**：检查设计是否符合品牌颜色、字体和语气。
- **canva-bulk-create**：根据表格批量生成 Canva 设计。
- **canva-cli**：用命令行调用 Canva API。
- **canva-create-flyer**：创建单页宣传传单。
- **canva-design-feedback**：评审设计布局、文案和可读性。
- **canva-edit-design**：修改现有设计的文字、图片和版式。
- **canva-implement-feedback**：根据评审意见修改设计。
- **canva-instagram-post**：制作 Instagram 帖子、快拍或轮播图。
- **canva-product-ad**：用产品图片制作电商广告。
- **canva-resize-for-social-media**：调整设计以适配不同社交平台尺寸。
- **canva-social-media-campaign**：制作配套的社交媒体图文和短视频。
- **canva-thumbnail-maker**：制作 YouTube 视频缩略图。

#### 文档、协作与办公

- **documents**：读取、创建、修改和检查 Word 文档。
- **pdf**：读取、创建、检查和渲染 PDF。
- **Presentations**：创建、读取或修改演示文稿。
- **Spreadsheets**：创建、修改、分析和可视化电子表格。
- **excel-live-control**：操作当前打开的 Excel 工作簿。
- **maintain-space**：根据新资料更新 ChatGPT Space 页面。
- **manage-schedules**：管理 Space 页面的定时任务。
- **organize-space**：整理 ChatGPT Space 页面结构。
- **write-page**：创建或修改 ChatGPT Pages 内容。
- **page-comments**：在已有的 Page、演示文稿或工作簿评论讨论中回复。

#### 网站与动态宠物

- **sites**：创建、修改和发布网站。
- **sites-remix**：基于已有 Site 创建新副本。
- **create-pet**：创建、修复和预览 ChatGPT 动态宠物。
- **pets**：查看、选择、下载或删除 ChatGPT 动态宠物。
- **update-pet**：检查和更新已有 ChatGPT 动态宠物。

#### 办公模板 Skills

- **artifact-template-analytics-dashboard**：生成业务数据分析仪表板。
- **artifact-template-business-review**：生成业务表现回顾演示文稿。
- **artifact-template-design-report**：生成设计评审报告。
- **artifact-template-experiment-analysis**：生成实验分析报告。
- **artifact-template-financial-budget**：生成预算和财务情景预测表。
- **artifact-template-investment-committee-memo**：生成投资委员会备忘录。
- **artifact-template-legal-memorandum**：生成法律分析备忘录。
- **artifact-template-market-trends-report**：生成市场趋势演示文稿。
- **artifact-template-minimal-letterhead**：生成简洁信头格式的商务信函。
- **artifact-template-operating-calendar**：生成年度运营日历。
- **artifact-template-operating-review**：生成运营回顾演示文稿。
- **artifact-template-project-kickoff**：生成项目启动演示文稿。
- **artifact-template-project-tracker**：生成项目任务跟踪表。
- **artifact-template-sales-pipeline**：生成销售机会跟踪表。
- **artifact-template-simple-dark-mode**：生成简洁深色风格演示文稿。
- **artifact-template-simple-light-mode**：生成简洁浅色风格演示文稿。
- **artifact-template-strategy-memorandum**：生成战略决策备忘录。
- **artifact-template-system-design**：生成系统架构设计文档。
- **artifact-template-team-alignment**：生成团队目标与行动对齐演示文稿。
- **artifact-template-three-statement-forecast**：生成三张财务报表联动预测表。
- **template-creator**：把参考样式整理成可复用的模板 Skill。

### 独立配置的 MCP

| 名称 | 用途 | 本次确认的状态 |
| --- | --- | --- |
| `obsidian` | 通过 Obsidian 的 Local REST API with MCP 社区插件连接本地笔记库 | 用户级配置已启用，地址为 `https://127.0.0.1:27124/mcp/`，从环境变量 `OBSIDIAN_LOCAL_REST_API_KEY` 读取令牌。`codex mcp list` 已列出该项，实际连通性待验证。 |

这条 MCP 配置由 Codex 单独管理。要使用它，需在 Obsidian 打开目标笔记库、启用社区插件并在本机配置令牌。上面的 Obsidian CLI Skill 可以通过官方 CLI 访问笔记库，无需配置这条 MCP。[社区插件说明](https://community.obsidian.md/plugins/obsidian-local-rest-api)

### 插件与工具包

#### Codex 内置插件

- **browser**：提供浏览器页面交互能力。
- **chrome**：连接并操作 Chrome 浏览器。
- **codex-app-tools**：管理 Codex 聊天、项目和桌面功能。
- **computer-use**：操作电脑上的窗口和控件。
- **unified-computer-use**：统一提供浏览器与桌面应用操作能力。
- **visualize**：提供对话中的图表和交互式可视化。

#### 已安装的本地插件

- **Obsidian 1.2.3**（`obsidian@obsidian-skills`）：提供上面的七个笔记 Skills。本机已启用该插件，之前单独安装的 `obsidian-vault` Skill 已卸载。[Obsidian 官方仓库](https://github.com/obsidianmd/obsidian-skills)
- **Ponytail 5.3.3**（`ponytail@ponytail`）：提供简化实现、代码评审、仓库审计和技术债盘点等 Skills。本机已启用。

#### 已安装的远程插件

- **Canva**：创建、读取和编辑 Canva 设计、图片与视频。
- **GitHub**：查看和管理 GitHub 仓库、Issue 与 Pull Request。
- **OpenAI Templates**：提供可复用的文档、表格和演示模板能力。
- **Pages**：读写和整理 ChatGPT Space 页面。
- **Plugin Management**：搜索、检查和管理插件连接。
- **Remotion 4.0.544**：提供视频制作、预览和渲染的 Skills。版本来自本机插件缓存，本次会话可见相应 Skills。
- **Superpowers**：提供需求梳理、开发计划、TDD、系统化调试、子 Agent 协作、代码评审和分支收尾等编程工作流。
- **Sites**：创建、维护和发布网站。
- **Visualize**：提供可视化能力，与内置可视化用途相近。
- **Work Pets**：创建和管理 ChatGPT 动态宠物。
- **1 Billion Brain Cells**：在聊天中玩排序、找不同、路径和序列记忆等小游戏。
- **Caveman Mode**：在聊天中选择并启用回答风格，与用户目录里的 `caveman` Skill 分开提供。
- **drawDash - Sketch Challenge!**：在聊天中限时画图，由 ChatGPT 猜题。

以上三款聊天应用均有本机安装记录，本次会话也可见其工具。

#### 办公文档工具包

- **Documents**：处理 Word 文档。
- **PDF**：处理 PDF 文件。
- **Presentations**：处理演示文稿。
- **Spreadsheets**：处理电子表格。
- **Template Creator**：创建可复用的办公文档模板 Skill。

#### 当前会话可用的其他应用连接

- **ChatGPT Space**：访问 Space 页面和协作资料。
- **Codex Document Control**：操作当前连接的文档会话。
- **Hotline**：查询所在地的危机援助热线信息。
- **Safety Settings**：查看或管理 ChatGPT 家长控制与安全设置。
- **Automations**：创建和管理提醒与定时任务。
- **Wallet**：管理购物使用的支付方式和联系资料。

本次会话还提供 **Artifact Session**（编辑当前关联的表格和演示文稿）和 **Node REPL**（运行可保留变量的 JavaScript 会话）。会话工具是否可见取决于当前运行环境和账号配置。








































