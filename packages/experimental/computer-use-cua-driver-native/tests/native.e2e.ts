/** Opt-in native SDK compatibility check without screenshots, input, or permission prompts. */
import PersistedSessionDataService from '@knyazevai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@knyazevai/dsh-session-projection'
import { executeToolFixture } from '@knyazevai/dsh-tool-testkit'

import * as NativeToolRegistry from '@knyazevai/dsh-tool-registry-native'
import { expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import ComputerUseRegistry from '@knyazevai/dsh-computer-use'
import { brandString } from '@knyazevai/dsh-brand'
import type { ToolCallId } from '@knyazevai/dsh-llm'
import SystemPrompt from '@knyazevai/dsh-system-prompt'
import ToolRuntime from '@knyazevai/dsh-tools'
import * as NativeProvider from '../src/index.ts'

it.skipIf(process.env.DSH_COMPUTER_USE_NATIVE_E2E !== '1')(
  'loads the installed native SDK, reads permission status without prompting, and shuts down',
  { retry: 0 },
  async ({ signal }) => {
    const ctx = new Context()
    try {
      await ctx.plugin(ComputerUseRegistry)
      await ctx.plugin(PersistedSessionDataService)
      await ctx.plugin(SessionProjectionRegistry)
      await ctx.plugin(SystemPrompt)
      await ctx.plugin(ToolRuntime)
      await ctx.plugin(NativeToolRegistry)
      const provider = ctx.plugin(NativeProvider)
      await provider
      expect(ctx.computerUse.providerName).toBe('cua-driver-native')
      const names = ctx.tools.getAll().map(tool => tool.name)
      expect(names).toContain('cua_driver_native__check_permissions')
      expect(names).toContain('cua_driver_native__get_window_state')
      expect(names.every(name => name.startsWith('cua_driver_native__'))).toBe(true)

      const result = await executeToolFixture(ctx, {
        name: 'cua_driver_native__check_permissions',
        callId: brandString<ToolCallId>('native-live-permissions'),
        arguments: { prompt: false },
        signal,
      })
      expect(result.isError).toBe(false)
      if (result.isError) throw new Error('Native permission-status call failed')
      if (result.value === null || typeof result.value !== 'object' || Array.isArray(result.value)) {
        throw new Error('Native permission status did not return an MCP result object')
      }
      expect(Array.isArray(result.value.content)).toBe(true)
      expect(result.content.some(block => block.type === 'text')).toBe(true)
      expect(result.content.some(block => block.type === 'image')).toBe(false)

      await provider.dispose()
      expect(ctx.tools.getAll()).toEqual([])
      expect(ctx.computerUse.providerName).toBeUndefined()
    } finally {
      await ctx.fiber.dispose()
    }
  },
)
