---
description: "Fork distribution package ownership and configuration."
kind: "package-bundle"
---

# `@knyazevai/dsh-fork-base`

English | [中文](README.zh.md)

## Summary

The opt-in Host fork overlay: [`cordis.patch.yml`](cordis.patch.yml) inserts four independently owned fork packages after [`dsh-base`](../base/README.md) and overrides upstream model rows with portable Knyazev AI defaults. Add this bundle after `@knyazevai/dsh-base` when a deployment wants the fork Host capabilities and the Knyazev AI route.

## Table of Contents

- [Composition](#composition)
- [Mounted capabilities](#mounted-capabilities)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="composition"></a>
## Composition

The patch first inserts `fork-session-source`, `fork-workspace-session-state`, `fork-llm-first-chunk-timeout`, and `fork-llm-rate-limit-cooldown` in that order, then replaces the complete config of the upstream `llm-retry`, `llm-pi-ai`, `agent-default-model`, and `compaction-basic` rows by id. The `llm-retry` row sets `forceAlways: true`, which turns every provider route into unbounded exponential retry, including routes whose saved policy selects normal mode, while preserving each route's backoff budget. The global compaction row enables persistent summary recovery with a ten-second fallback for non-Web profiles too. The timeout row carries `firstChunkIdleTimeoutMs: 500000` and `maxFirstChunkCompactionRetries: 100`; the cooldown row carries `cooldownMs: 10000` and uses `retryableCodes: ['*']` to retry normalized provider failures whenever other recovery declines. Both rows cover routes added through provider settings. The model row configures the `KnyazevAI API` route `knyazev-ai` with `api: openai-completions` at `https://knyazevai.work/v1`, `streamIdleTimeoutMs: 600000`, `timeoutMs: 1800000`, `compat.thinkingFormat: openai`, `compat.supportsReasoningEffort: true`, and `retryPolicy.mode: always`, with `backoff.initialDelayMs: 500`, `backoff.maxDelayMs: 10000`, and `backoff.jitterRatio: 0.1`. Its models mirror the live API catalog: `deepseek-v4-flash` (context window `400000`, max tokens `40000`, effort `off/high/max`), `glm-5.3-flash` (`400000`, `40000`, effort `low/high/max`), and `minimax-2.7` (`204800`, `40000`, non-reasoning). The default-model row selects `knyazev-ai/deepseek-v4-flash` and intentionally carries no `reasoningEffort` composition field, so the API keeps each model's own default.

The route sends selected reasoning levels as `reasoning_effort`; KnyazevAI API normalizes those levels for DeepSeek and accepts them directly for GLM. DeepSeek sends an explicit `off` because the API defaults it to thinking, GLM does not offer Off, and MiniMax explicitly exposes no reasoning selector. Endpoint discovery preserves published reasoning levels so adopting a model list does not silently remove the Effort menu.

The route stores only the credential reference `apiKeyEnv: KNYAZEV_AI_API_KEY`; the key value remains in the external credentials or environment layer and never enters Git. The user settings document is above this composition base, so partial `llm-pi-ai` or `agent-default-model` settings override matching fields while omitted fields inherit the portable defaults. A profile, home, or `--patch` row still replaces its targeted plugin config wholesale. The bundle does not mount the provider-neutral external-session registry or any Codex provider.

Saved `providers.knyazev-ai.retryPolicy` and `streamIdleTimeoutMs` values override these provider defaults, including their backoff; set the saved route to the same always policy and ten-minute stream-idle timeout when adopting them. `llm-retry.forceAlways: true` still makes every route unbounded even when a saved policy selects normal mode, so persistent recovery survives settings changes. A previously saved `providers.knyazev-ai.models` array replaces this catalog even after the checkout updates. Use **Fetch available models → Adopt → Apply** once to restore published reasoning metadata without changing tuned capacities, and remove any retired `kimi-2.6` row manually.

The session-state row waits for the `workspaceRegistry` supplied by a Host surface. This keeps the fork bundle reusable across Host compositions while preserving Loader dependency ordering.

<a id="mounted-capabilities"></a>
## Mounted capabilities

- [`fork-session-source/`](../../fork/session-source/README.md) records the optional GitHub Actions source marker and exposes its nullable projection.
- [`fork-workspace-session-state/`](../../fork/workspace-session-state/README.md) persists the ordered workspace-session pin list and exposes its generated Remote.
- [`fork-llm-first-chunk-timeout/`](../../fork/llm-first-chunk-timeout/README.md) bounds the idle wait before the first LLM stream result and, after durable compaction, queues a `continue` follow-up in a new turn.
- [`fork-llm-rate-limit-cooldown/`](../../fork/llm-rate-limit-cooldown/README.md) retries every normalized provider failure after `cooldownMs` when other recovery declines. `llm-retry.forceAlways` already supplies unbounded exponential request retries for every route; this cooldown remains the fallback when that executor is absent or delegates. All three Gonka models enable persistent summary recovery with `summarizerCooldownMs: 10000` in the standard, ptc, and cordis presets.

Each capability remains owned by its package and can be removed or replaced independently when the upstream base changes.

<a id="model-experience"></a>
## Model Experience

### Host overlay rows

#### What the model sees

No prompt section or tool schema is added. The portable route changes the default provider/model and request endpoint. When first-chunk timeout recovery compacts successfully, it adds a durable plugin-authored user-role message containing `continue` and opens a new request; the source identity and pin rows remain Host-only.

#### Token effect

Zero for successful requests. Successful first-chunk timeout recovery adds the short `continue` message and a new model request after compaction.

#### KV Cache effect

Successful first-chunk timeout recovery uses the compaction replacement surface and appends `continue`, so that new request has a different model-visible prefix. Requests that do not enter recovery are unaffected.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The workspace-session row requires a Host composition that provides `workspaceRegistry`; a profile that does not mount that service leaves the row waiting for its declared dependency.
- `KNYAZEV_AI_API_KEY` must resolve through the process environment or credentials service before a Knyazev AI request can authenticate; a missing value fails the request instead of being committed to the bundle.
- Every fork provider route is effectively always because `llm-retry.forceAlways` is enabled; permanent provider errors also retry, and credit alone does not repair an invalid model, endpoint, or credential. Cancellation and disposal remain authoritative. Provider Retry-After values above the route’s ten-second cap use local backoff.
- A user settings section can replace the portable provider or default-model values, and a later patch can replace their complete plugin configs by id.
- The bundle intentionally leaves external-session provider selection and the Codex integration to a future, explicitly composed overlay.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Maintenance context</summary>

Retain focused fork tests when adapting this package to upstream APIs. Configuration and behavior are documented above.

</details>
