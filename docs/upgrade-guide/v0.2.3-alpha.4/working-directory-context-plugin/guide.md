---
kind: upgrade-guide
description: "@knyazevai/dsh-working-directory no longer adds the Current working directory line to model requests or checks the directory before each request; the new @knyazevai/dsh-working-directory-context plugin does."
---

# `Current working directory` moves to `@knyazevai/dsh-working-directory-context`

English | [中文](guide.zh.md)

## Change

`@knyazevai/dsh-working-directory` used to register the required runtime-context line `Current working directory: "<path>".` and to validate the Session's directory before every prompt assembly, restoring the original project when the directory had disappeared. It now only records the directory, folds it into Session projections, and queues a notice when the directory changes; its `inject` no longer includes `systemPrompt`. The line and the check before each request belong to the new [`@knyazevai/dsh-working-directory-context`](../../../../packages/context/working-directory-context/README.md) plugin, which the `dsh-base` and `dsh-sdk-minimal` bundles mount.

You are affected when your `cordis.yml`, profile, patch, or SDK host mounts `@knyazevai/dsh-working-directory` without either bundle. Model requests from that composition carry no working-directory line, and nothing validates the directory before a request is assembled: a vanished directory is replaced by the original project only when a tool or another plugin next calls `ensure`. Compositions built on `dsh-base` or `dsh-sdk-minimal` need no change.

## Migration

1. Add the plugin after the working-directory row:

   ```yaml
   - name: '@knyazevai/dsh-working-directory'
   - name: '@knyazevai/dsh-working-directory-context'
   ```

   An SDK host that composes plugins in code mounts `@knyazevai/dsh-working-directory-context` the same way, after `@knyazevai/dsh-working-directory` and `@knyazevai/dsh-system-prompt`.
2. Install the package where your composition resolves plugins, such as `npm install @knyazevai/dsh-working-directory-context`.
3. Start a Session and send one message. Confirm that the request's runtime context contains `Current working directory:` followed by the Session's directory.
