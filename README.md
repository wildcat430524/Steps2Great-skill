<div align="center">

![Steps2Great-skill · 在常用的 AI 客户端里请导师出题](./docs/assets/hero-zh.png)

<h1>Steps2Great-skill</h1>

<p><strong>在支持 Agent Skills 的 AI 客户端里学。直接在对话里作答，原答、修订和反馈留在学习文件夹里。</strong></p>

<p>
  <a href="https://github.com/wildcat430524/Steps2Great-skill/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/Steps2Great-skill/check.yml?branch=main&style=flat-square&label=CI%20check" alt="内容质检"></a>
  <img src="https://img.shields.io/badge/version-v1.3.4-148A80?style=flat-square" alt="版本 v1.3.4">
  <img src="https://img.shields.io/badge/Agent%20Skill-npx%20skills%20add-F59E0B?style=flat-square" alt="npx skills add">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Code-MIT-4B5563?style=flat-square" alt="代码 MIT"></a>
  <a href="./LICENSE-DOCS"><img src="https://img.shields.io/badge/Docs-CC%20BY%204.0-6B7280?style=flat-square" alt="文档 CC BY 4.0"></a>
</p>

<p>
  <a href="#一行命令安装">安装</a> ·
  <a href="#马上开始第一课">开始学习</a> ·
  <a href="#一轮学习如何运转">教学闭环</a> ·
  <a href="#轻量目录-vs-独立项目">双模式对比</a> ·
  <a href="#stepstogreat-开源生态">四种入口怎么选</a> ·
  <a href="./docs/readme-details.md">完整说明</a>
</p>

<p><strong>简体中文</strong> · <a href="./README.en.md">English</a></p>

</div>

---

## 一行命令安装

准备一个支持 **Agent Skills** 且能读写本地文件的 AI 客户端（Claude Code、Codex、Cursor、Windsurf、Trae、Cline、Gemini CLI、Qoder 等）。在学习目录（Node.js 22.20+）运行：

```sh
npx skills add wildcat430524/Steps2Great-skill
```

- **全局安装**：命令末尾加上 `-g`，即可在任意目录随时唤起导师。
- **手动安装**：把含 [`SKILL.md`](./SKILL.md) 的本仓库放到客户端扫描的 Skill 目录。[安装细节与排查](./docs/readme-details.md#装它安装细节) · [skills CLI](https://github.com/vercel-labs/skills#install-a-skill)

---

## 马上开始第一课

打开一个学习目录，发一句你今天真想学的事（若未自动命中，可在客户端里显式选择 `steps2great-skill` 后发送）：

```text
用 Steps2Great 做我的导师。我会 Python 循环，看到负数索引就容易混淆。
我想学会读列表切片，今天有 15 分钟。
```

> **目标清晰就直接开讲；目标模糊时**，导师会通过内置的 `grill-me` 式对话引导帮你一步步理清起点，再正式出题。正式练习后在聊天里直接作答即可，导师会把原文写进学生回答文档并重读评估。下次打开同一目录说「**继续**」。[完整学习流程](./references/docs/learning-workflow.md)

---

## 一轮学习如何运转

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/tutoring-loop-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/tutoring-loop-zh-light.png">
    <img src="./docs/assets/tutoring-loop-zh-light.png" alt="Steps2Great-skill 每轮学习如何运转">
  </picture>
</p>

**一轮对话示意：**

> **导师**　有三件商品 `["牛奶", "面包", "鸡蛋"]`。只看 `items[-2:]`，你觉得会留下哪几件？
>
> **学生**　面包。-2 是倒数第二件。
>
> **导师**　你找对了起点，`-2` 指向面包。冒号后面空着，表示从起点一直取到末尾。沿着清单往后走，面包之后还有哪一件？

- **不敷衍、不代答**：每轮出 1–3 题并一次评齐；手滑笔误直接修正解释，核心概念卡住只给 1 条针对性线索。
- **按目标练习**。比如「我要用英语做项目汇报，讲稿已经写好，想练被追问时怎么回答」。导师可以扮演听众，等你回应再追问。用文字聊时，措辞和应对可以评，发音要听到才能判断。
- **按证据推进**。[10 套学科包](./references/学科包/README.md)覆盖学科、创作、操作、表现、沟通与探究。跨科时以这一次最想做成的事为主，三项标准分别核对，适用项全通过才推进。[Skill 入口](./SKILL.md) · [五分钟演示](./references/示例/演示学科/README.md)

---

## 轻量目录 vs 独立项目

轻量目录保存学习文件和 `.steps2great.json` 标记，导师规则由已安装的 Skill 提供。独立项目还带有 `AGENTS.md`、教学协议和校验工具，换到能读写本地文件的其他 AI 客户端也可以继续。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/modes-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/modes-zh-light.png">
    <img src="./docs/assets/modes-zh-light.png" alt="轻量工作区与独立项目模式对比">
  </picture>
</p>

```sh
# 可选：生成一个自带 AGENTS.md、协议与校验脚本的独立学习项目
node scripts/init-workspace.mjs --root "./我的学习项目" --standalone

# 非破坏性升级：只更新未修改的框架文件，绝不覆盖学习档案、规则与原答
node scripts/update.mjs --root "./我的学习项目" --check
```

---

## 两层进度与自有资料

### 两层进度分开记录

模块进度只统计**通过最终复评的知识单元**；本次清单记录**当前小目标里已有作答证据验证的技能**：

**Python 列表 · 已掌握 1/4 个单元（示意）**

![Python 列表已掌握 4 个单元中的 1 个](./docs/assets/module-progress-compact-1-of-4.svg)

- [x] 找到负数索引对应的起点
- [ ] 独立预测省略终点时的切片结果

小目标完成时，导师会总结你已经掌握的能力，并给出自然停点。[进度规则](./references/协议/06_小目标进度.md)

### 用你自己的讲义或教材学习

把教材、讲义或 Markdown 笔记放进工作区的 `资料/`，告诉导师要学哪一节。导师会先定位对应小节及其中的前提与例外，再带着文件和小节出处讲解出题。扫描版 PDF 建议先做 OCR；没有本地教材时，提供可核对的一手来源即可。[检索与引用方法](./references/docs/material-retrieval.md)

---

## StepsToGreat 开源生态

**已经装了 Skill？** 直接在轻量目录开课。要换到不支持 Agent Skills 的工具，可以[生成独立项目](#轻量目录-vs-独立项目)。DSH 插件已内置导师 Skill。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/ecosystem-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/ecosystem-zh-light.png">
    <img src="./docs/assets/ecosystem-zh-light.png" alt="StepsToGreat 开源生态全景">
  </picture>
</p>

| 入口 | 使用场景 | 第一步 |
| :--- | :--- | :--- |
| [StepsToGreat](https://github.com/wildcat430524/StepsToGreat) | 用能读写本地文件的 AI 直接开课 | [下载 ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip)，解压后用 AI 打开整个文件夹 |
| **[Steps2Great-skill](#一行命令安装)** | 在支持 Agent Skills 的客户端里随时请教导师 | 在学习目录运行 `npx skills add wildcat430524/Steps2Great-skill` |
| [STG Desk](https://github.com/wildcat430524/STG-Desk) | 在 Windows 上离线读课、做题和复习 | [下载便携版](https://github.com/wildcat430524/STG-Desk/releases/latest)，打开学习文件夹或先试用演示 |
| [dsh-stg](https://github.com/wildcat430524/dsh-stg) | 留在 DeepSeek Harness 里边读边问 | [下载插件包](https://github.com/wildcat430524/dsh-stg/releases/latest)，在 DSH 安装后进入「学习」 |

**换工具前先保存。** 用另一款工具打开同一学习目录，就能接着看 Markdown 里的课程、作答和已写入的反馈。复制文件夹不会带走未保存的草稿或 DSH 对话。

轻量目录要保留隐藏文件 `.steps2great.json`。在装有 Skill 的客户端里打开包含「我的学习」的文件夹，说「用 steps2great-skill 核对上次的停点，先别改文件」。原版独立项目沿用自己的导师协议。更新插件创建的空间时，Skill 会保留原来的入门说明和客户端入口。

---

## 常见问题

<details>
<summary><strong>怎么确认 Skill 已经加载成功？</strong></summary>

在客户端的 Skill 列表里确认能看到 `steps2great-skill`；发送一条学习请求后，观察 AI 是否先读取工作区档案或引用 `references/协议/`。也可以先跑一次 `node _build/verify-skill-load.mjs` 验证本地 frontmatter 加载。

</details>

<details>
<summary><strong>怎样固定自己的学习偏好（例如「每次只出一道题」）？</strong></summary>

直接告诉导师你的偏好，或手动写进工作区的 `我的学习/我的规则.md`。`update.mjs` 升级脚手架时永远保留学生的档案、规则与原答。

</details>

<details>
<summary><strong>使用本项目收费吗？</strong></summary>

Skill 与教学协议完全开源免费，大模型 API 与客户端费用按你所选服务的计费标准结算。[更多问题全文](./docs/readme-details.md#常见问题全文)

</details>

---

## 验证、文档与贡献

- **工程化质量保证**：CI 自动验证 YAML loader 严格解析、工作区初始化与保护学生资产、`validate-state.mjs` 状态机夹具、资料检索、行为评测以及独立导出项目的严格 Mermaid 渲染。[行为评测](./references/docs/behavior-evaluation.md) · [仿真案例](./references/docs/simulations/) · [端到端报告](./references/docs/E2E-RUN-REPORT.md)
- **深入了解**：[完整说明](./docs/readme-details.md) · [客户端兼容性](./references/docs/AGENT-COMPAT.md) · [SKILL.md](./SKILL.md) · [导师协议](./references/协议/00_导师协议.md) · [学科包](./references/学科包/README.md)
- **参与贡献**：用自己的教材试学一轮，遇到漏判、引用失真或续学问题欢迎提交可复现例子！觉得好用请点一颗 ⭐ Star 支持。[贡献指南](./CONTRIBUTING.md) · [反馈问题](https://github.com/wildcat430524/Steps2Great-skill/issues)

---

## 许可

代码采用 [MIT](./LICENSE)，教学协议与文档采用 [CC BY 4.0](./LICENSE-DOCS)。转载时请保留 StepsToGreat 与 Steps2Great-skill 的署名和出处。
