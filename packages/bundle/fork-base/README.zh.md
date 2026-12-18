---
description: "分支发行版的包职责和配置。"
kind: "package-bundle"
---

# `@knyazevai/dsh-fork-base`

[English](README.md) | 中文

## 概述

可选的 Host fork 组合包：[`cordis.patch.yml`](cordis.patch.yml) 在 [`dsh-base`](../base/README.zh.md) 之后插入四个由独立包拥有的 fork 包，并以可移植的 Knyazev AI 默认值覆盖上游模型行。当部署需要 fork Host 能力和 Knyazev AI 路由时，将此组合包添加到 `@knyazevai/dsh-base` 之后。

## 目录

- [组合方式](#composition)
- [挂载的能力](#mounted-capabilities)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

<a id="composition"></a>
## 组合方式

该 patch 先按顺序插入 `fork-session-source`、`fork-workspace-session-state`、`fork-llm-first-chunk-timeout` 和 `fork-llm-rate-limit-cooldown`，再按 id 完整替换上游 `llm-retry`、`llm-pi-ai`、`agent-default-model` 和 `compaction-basic` 行的 config。`llm-retry` 行设置 `forceAlways: true`，让每条提供方路由都进入无上限指数重试，包括已保存策略选择 normal mode 的路由，同时保留各路由的退避配置。全局压缩行也为非 Web profile 启用持续摘要恢复，并使用十秒回退延迟。超时行携带 `firstChunkIdleTimeoutMs: 500000` 和 `maxFirstChunkCompactionRetries: 100`；冷却行携带 `cooldownMs: 10000`，并使用 `retryableCodes: ['*']` 重试其他恢复机制未处理的所有规范化提供方失败。这两项也适用于通过设置添加的提供方路由。模型行配置 `KnyazevAI API` 路由 `knyazev-ai`，使用 `api: openai-completions` 和 `https://knyazevai.work/v1`，并设置 `streamIdleTimeoutMs: 600000`、`timeoutMs: 1800000`、`compat.thinkingFormat: openai`、`compat.supportsReasoningEffort: true`，以及 `retryPolicy.mode: always`，其中 `backoff.initialDelayMs: 500`、`backoff.maxDelayMs: 10000`、`backoff.jitterRatio: 0.1`。模型与线上 API 目录一致：`deepseek-v4-flash`（context window `400000`、max tokens `40000`、effort `off/high/max`）、`glm-5.3-flash`（`400000`、`40000`、effort `low/high/max`）和 `minimax-2.7`（`204800`、`40000`、不支持 reasoning）。default-model 行选择 `knyazev-ai/deepseek-v4-flash`，并有意不在 composition 中携带 `reasoningEffort` 字段，因此每个模型保留 API 自己的默认值。

该路由把选择的 reasoning 等级作为 `reasoning_effort` 发送；KnyazevAI API 会为 DeepSeek 归一化这些等级，并直接把它们用于 GLM。由于 API 默认让 DeepSeek 思考，DeepSeek 的 Off 会显式发送 `off`；GLM 不提供 Off，而 MiniMax 明确不显示 reasoning 选择器。端点发现会保留 API 发布的 reasoning 等级，因此采纳模型列表不会再静默移除 Effort 菜单。

路由只保存凭据引用 `apiKeyEnv: KNYAZEV_AI_API_KEY`；密钥值保留在外部凭据或环境层，绝不进入 Git。用户 settings 文档位于该 composition base 之上，因此不完整的 `llm-pi-ai` 或 `agent-default-model` 设置会覆盖对应字段，省略字段则继承可移植默认值。profile、home 或 `--patch` 行仍会按 id 整体替换目标插件的 config。该组合包不挂载 provider-neutral external-session registry，也不挂载 Codex provider。

已保存的 `providers.knyazev-ai.retryPolicy` 和 `streamIdleTimeoutMs` 会覆盖这些提供方默认值（包括退避）；采用新值时，将保存的路由设置为相同的 always 策略和十分钟流空闲超时。即使保存的策略选择 normal mode，`llm-retry.forceAlways: true` 仍会让每条路由无上限重试，因此设置变化不会丢失持续恢复。以前保存的 `providers.knyazev-ai.models` 数组即使在 checkout 更新后仍会替换该目录。请执行一次 **Fetch available models → Adopt → Apply**，在不改变用户调整容量的情况下恢复已发布的 reasoning 元数据，并手工删除已退役的 `kimi-2.6` 行。

会话状态行等待 Host 表层提供 `workspaceRegistry`。这样 fork 组合包可以在不同 Host 组合中复用，同时保持 Loader 的依赖顺序。

<a id="mounted-capabilities"></a>
## 挂载的能力

- [`fork-session-source/`](../../fork/session-source/README.zh.md) 记录可选的 GitHub Actions 来源标记，并提供可空 projection。
- [`fork-workspace-session-state/`](../../fork/workspace-session-state/README.zh.md) 持久化有序的工作区会话置顶列表，并提供生成的 Remote。
- [`fork-llm-first-chunk-timeout/`](../../fork/llm-first-chunk-timeout/README.zh.md) 限制 LLM 流首个结果之前的空闲等待，并在压缩产生持久进展后于新一轮排入 `continue` follow-up。
- [`fork-llm-rate-limit-cooldown/`](../../fork/llm-rate-limit-cooldown/README.zh.md) 在其他恢复机制不处理时，等待 `cooldownMs` 后重试所有规范化的提供方错误。`llm-retry.forceAlways` 已为每条路由提供无上限指数请求重试；该冷却仅在执行器缺失或委派时作为回退。三个 Gonka 模型在 standard、ptc 和 cordis 预设中启用持续摘要恢复，并设置 `summarizerCooldownMs: 10000`。

每项能力仍由自己的包拥有；上游 base 更新时可以分别移除或替换它们。

<a id="model-experience"></a>
## 模型体验

### Host 表层行

#### 模型看到的内容

不会添加 prompt section 或工具 schema。可移植路由会改变默认 provider/model 和请求 endpoint。首个分片超时恢复成功压缩后，会添加一条内容为 `continue`、由插件生成的持久 user-role 消息，并开启新请求；来源和置顶行始终仅属于 Host。

#### Token 影响

成功请求为零。首个分片超时恢复成功时，会在压缩后添加短消息 `continue` 和一次新的模型请求。

#### KV Cache 影响

首个分片超时恢复成功时会使用压缩后的替换 surface 并追加 `continue`，因此该新请求具有不同的模型可见前缀。未进入恢复路径的请求不受影响。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- 工作区会话状态行需要提供 `workspaceRegistry` 的 Host 组合；不挂载该服务的 profile 会让该行等待其声明的依赖。
- Knyazev AI 请求鉴权前必须通过进程环境或 credentials service 解析 `KNYAZEV_AI_API_KEY`；缺少该值时请求会失败，而该值不会写入组合包。
- 由于启用了 `llm-retry.forceAlways`，每条 fork 提供方路由实际上都使用 always 策略；永久性提供方错误也会重试，余额无法修复无效模型、接口地址或凭据。取消和释放仍优先于重试。提供方 Retry-After 超过路由的十秒上限时，使用本地退避。
- 用户 settings 分节可以替换可移植 provider 或 default-model 值，后续 patch 也可以按 id 整体替换它们的插件 config。
- 该组合包有意将 external-session provider 选择和 Codex 集成留给未来显式组合的 overlay。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护背景</summary>

将此包适配到上游 API 时，保留针对分支的测试。配置和行为以上文为准。

</details>
