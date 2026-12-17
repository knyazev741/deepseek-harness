---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-10-08-fork-upstream-v4

[English](2026-10-08-fork-upstream-v4.md) | 中文

## 概述

在当前 V4 会话中保留分支来源标记与继续执行的归属信息。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

```yaml persistence-change
schemaVersion: 1
id: 2026-10-08-fork-upstream-v4
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-25-latest-reminder-source"
    after: "fc7d6967b27b052e06111d7083dd5fd85eecd081de55a694a85f96c565defec7"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "5f5c36533607229676a6a4c0fab50c50f83450e34beff16c1c14ccf4c12ba636"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-25-latest-reminder-source"
    after: "20a056d93c5e75e8f31f7047c4a11f7d22e51701e905bcfc960eaed16ed3c5f8"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "19d340d97602fad2059cbcc81a07d86776f38bc74c49d58f089bd3795dd10cb1"
    decision: same-version
```

<a id="compatibility"></a>
## 兼容性

已有 V0–V3 代际文件保持不变。相邻迁移保留已识别的 ignorable 分支来源标记。当前写入方使用原生插件记录 API，保持相同的类型、载荷和 ignorable 信封；声明位于 SessionEventMap 之外。历史 fork/session-source 事件仍然可读。唤醒调度与首块恢复的归属信息仍是可选来源元数据。未知必需事件仍会拒绝重建。

<a id="verification"></a>
## 验证

聚焦的 Session 格式迁移与分支来源标记测试通过：38 个文件、1,175 个测试。

<a id="dev-note"></a>
## 开发备注

无。
