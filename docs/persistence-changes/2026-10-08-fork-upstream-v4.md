---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-10-08-fork-upstream-v4

English | [中文](2026-10-08-fork-upstream-v4.zh.md)

## Summary

Retain the fork source marker and continuation attribution on current V4 sessions.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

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
## Compatibility

Existing V0–V3 generations remain unchanged. Adjacent migrations preserve the recognized ignorable fork source marker. Current writers use the native plugin-record API with the same type, payload, and ignorable envelope; its declaration is outside SessionEventMap. The historical fork/session-source event remains readable. Wake-scheduler and first-chunk recovery attribution remain optional source metadata. Unknown required events continue to refuse reconstruction.

<a id="verification"></a>
## Verification

Focused Session-format migration and fork source-marker tests pass: 38 files and 1,175 tests.

<a id="dev-note"></a>
## Dev Note

None.
