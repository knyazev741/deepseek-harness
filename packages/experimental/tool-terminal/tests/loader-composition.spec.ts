import { executeToolFixture } from '@knyazevai/dsh-tool-testkit'
import * as NativeToolRegistry from '@knyazevai/dsh-tool-registry-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createDetachedSession, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox, registerTestAgent } from '@knyazevai/dsh-agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import Include from '@deepseek-ai/cordis-plugin-include'
import { brandString } from '@knyazevai/dsh-brand'
import type { ToolCallId } from '@knyazevai/dsh-llm'
import { type SessionId } from '@knyazevai/dsh-session'
import AgentRegistry from '@knyazevai/dsh-agent'
import type { Agent } from '@knyazevai/dsh-agent'
import SystemPrompt from '@knyazevai/dsh-system-prompt'
import ToolRuntime from '@knyazevai/dsh-tools'
import TerminalSessionService from '@knyazevai/dsh-terminal'
import SandboxProvider from '@knyazevai/dsh-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@knyazevai/dsh-sandbox'
import SandboxPolicyService from '@knyazevai/dsh-sandbox-policy'
import PersistedSessionDataService from '@knyazevai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@knyazevai/dsh-session-projection'
import LocalSubprocessRuntime from '@knyazevai/dsh-subprocess-local'
import * as TerminalLocal from '@knyazevai/dsh-terminal-bash'
import * as ToolPty from '@knyazevai/dsh-tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = await createDetachedSession(ctx, { id })
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await registerTestAgent(ctx, value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'dsh-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@knyazevai/dsh-agent'",
      "- name: '@knyazevai/dsh-system-prompt'",
      "- name: '@knyazevai/dsh-tools'",
      "- name: '@knyazevai/dsh-tool-registry-native'",
      "- name: '@knyazevai/dsh-terminal'",
      "- name: '@knyazevai/dsh-test-sandbox'",
      "- name: '@knyazevai/dsh-session-data-persisted'",
      "- name: '@knyazevai/dsh-session-projection'",
      "- name: '@knyazevai/dsh-sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@knyazevai/dsh-subprocess-local'",
      "- name: '@knyazevai/dsh-terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@knyazevai/dsh-tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@knyazevai/dsh-agent', AgentRegistry],
      ['@knyazevai/dsh-system-prompt', SystemPrompt],
      ['@knyazevai/dsh-tools', ToolRuntime],
      ['@knyazevai/dsh-tool-registry-native', NativeToolRegistry],
      ['@knyazevai/dsh-terminal', TerminalSessionService],
      ['@knyazevai/dsh-test-sandbox', PassthroughSandbox],
      ['@knyazevai/dsh-session-data-persisted', PersistedSessionDataService],
      ['@knyazevai/dsh-session-projection', SessionProjectionRegistry],
      ['@knyazevai/dsh-sandbox-policy', SandboxPolicyService],
      ['@knyazevai/dsh-subprocess-local', LocalSubprocessRuntime],
      ['@knyazevai/dsh-terminal-bash', TerminalLocal],
      ['@knyazevai/dsh-tool-terminal', ToolPty],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const owner = await agent(context)
    const signal = new AbortController().signal
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
