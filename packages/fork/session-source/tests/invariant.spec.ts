import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import InvariantRegistry from '@knyazevai/dsh-invariants'
import { SessionId } from '@knyazevai/dsh-session'
import SessionStore, { appendPluginRecord } from '@knyazevai/dsh-session-store'
import { createLiveSession, MemorySessionDataService } from '@knyazevai/dsh-agent-loop-testkit'
import * as ForkSessionSourceInvariant from '../src/invariant.ts'

/** Read the messages of the AggregateError Cordis emits when one listener fails. */
function aggregateMessages(error: unknown): string[] {
  if (!(error instanceof AggregateError)) throw error
  return error.errors.map(String)
}

const activeContexts: Context[] = []

afterEach(async () => {
  await Promise.all(activeContexts.splice(0).map(context => context.fiber.dispose()))
})

async function setup(): Promise<Context> {
  const ctx = new Context()
  activeContexts.push(ctx)
  await ctx.plugin(MemorySessionDataService)
  await ctx.plugin(SessionStore)
  await ctx.plugin(InvariantRegistry)
  await ctx.plugin(ForkSessionSourceInvariant)
  return ctx
}

describe('fork session source invariant', () => {
  it('validates existing markers and ignores unrelated events', async () => {
    const ctx = new Context()
    activeContexts.push(ctx)
    await ctx.plugin(MemorySessionDataService)
  await ctx.plugin(SessionStore)
    await createLiveSession(ctx, {
      id: SessionId('preexisting-valid'),
      seed: [
        {
          type: 'session/title',
          seq: 0,
          time: Date.now(),
          data: { title: 'preexisting' },
        },
        {
          type: 'plugin:fork/session-source',
          seq: 1,
          time: Date.now(),
          data: { source: 'github-actions' },
          ignorable: true,
        },
      ] as never,
    })
    await ctx.plugin(InvariantRegistry)
    await ctx.plugin(ForkSessionSourceInvariant)

    const session = await createLiveSession(ctx, { id: SessionId('unrelated-dispatch') })
    const unrelatedCandidate = {
      type: 'session/title',
      seq: 0,
      time: Date.now(),
      data: { title: 'unrelated' },
    } as never
    expect(() => { ctx.events.emit('internal/dispatch', 'emit', 'session/event', [session, unrelatedCandidate]) })
      .not.toThrow()
    expect(() => { ctx.events.emit('internal/dispatch', 'emit', 'other/event', []) }).not.toThrow()
  })

  it('rejects duplicate, malformed, non-literal, and non-ignorable markers', async () => {
    const ctx = await setup()
    const duplicate = await createLiveSession(ctx, { id: SessionId('invalid-duplicate') })

    appendPluginRecord(duplicate, 'plugin:fork/session-source', { source: 'github-actions' })
    expect(() => appendPluginRecord(duplicate, 'plugin:fork/session-source', { source: 'github-actions' })).toThrow()

    const payload = await createLiveSession(ctx, { id: SessionId('invalid-payload') })
    expect(() => appendPluginRecord(payload, 'plugin:fork/session-source', { source: 'not-github-actions' } as never))
      .toThrow()
    try {
      appendPluginRecord(payload, 'plugin:fork/session-source', { source: 'not-github-actions' } as never)
      expect.unreachable()
    } catch (error: unknown) {
      expect(aggregateMessages(error).some(message => message.includes('non-literal'))).toBe(true)
    }

    const nullPayload = await createLiveSession(ctx, { id: SessionId('invalid-null-payload') })
    expect(() => appendPluginRecord(nullPayload, 'plugin:fork/session-source', null as never)).toThrow()
    try {
      appendPluginRecord(nullPayload, 'plugin:fork/session-source', null as never)
      expect.unreachable()
    } catch (error: unknown) {
      expect(aggregateMessages(error).some(message => message.includes('non-literal'))).toBe(true)
    }

    const arrayPayload = await createLiveSession(ctx, { id: SessionId('invalid-array-payload') })
    expect(() => appendPluginRecord(arrayPayload, 'plugin:fork/session-source', [] as never)).toThrow()
    try {
      appendPluginRecord(arrayPayload, 'plugin:fork/session-source', [] as never)
      expect.unreachable()
    } catch (error: unknown) {
      expect(aggregateMessages(error).some(message => message.includes('non-literal'))).toBe(true)
    }

    const marker = await createLiveSession(ctx, { id: SessionId('invalid-ignorable') })
    const unmarkedCandidate = { type: 'plugin:fork/session-source', seq: 0, time: Date.now(), data: { source: 'github-actions' } } as never
    expect(() => { ctx.events.emit('internal/dispatch', 'emit', 'session/event', [marker, unmarkedCandidate]) }).toThrow()

    const dispatchSession = await createLiveSession(ctx, { id: SessionId('invalid-dispatch') })
    const surfaceCandidate = {
      type: 'plugin:fork/session-source',
      seq: 0,
      time: Date.now(),
      data: { source: 'github-actions' },
      ignorable: true,
      surfaceOp: 'append',
    } as never
    expect(() => { ctx.events.emit('internal/dispatch', 'emit', 'session/event', [dispatchSession, surfaceCandidate]) })
      .toThrow()
    try {
      ctx.events.emit('internal/dispatch', 'emit', 'session/event', [dispatchSession, surfaceCandidate])
      expect.unreachable()
    } catch (error: unknown) {
      expect(aggregateMessages(error).some(message => message.includes('surface metadata'))).toBe(true)
    }
  })

  it('rejects an invalid marker already present in a replayed session', async () => {
    const ctx = new Context()
    activeContexts.push(ctx)
    await ctx.plugin(MemorySessionDataService)
  await ctx.plugin(SessionStore)
    await createLiveSession(ctx, {
      id: SessionId('invalid-replay'),
      seed: [{
        type: 'plugin:fork/session-source',
        seq: 0,
        time: Date.now(),
        data: { source: 'not-github-actions' },
        ignorable: true,
      } as never],
    })
    await ctx.plugin(InvariantRegistry)

    await expect(ctx.plugin(ForkSessionSourceInvariant).then(() => undefined)).rejects.toMatchObject({
      code: 'INVARIANT',
      packageName: '@knyazevai/dsh-fork-session-source',
    })
  })

  it('rejects duplicate markers already present in a replayed session', async () => {
    const ctx = new Context()
    activeContexts.push(ctx)
    await ctx.plugin(MemorySessionDataService)
  await ctx.plugin(SessionStore)
    await createLiveSession(ctx, {
      id: SessionId('duplicate-replay'),
      seed: [
        {
          type: 'plugin:fork/session-source',
          seq: 0,
          time: Date.now(),
          data: { source: 'github-actions' },
          ignorable: true,
        },
        {
          type: 'plugin:fork/session-source',
          seq: 1,
          time: Date.now(),
          data: { source: 'github-actions' },
          ignorable: true,
        },
      ] as never,
    })
    await ctx.plugin(InvariantRegistry)

    await expect(ctx.plugin(ForkSessionSourceInvariant).then(() => undefined)).rejects.toMatchObject({
      code: 'INVARIANT',
      packageName: '@knyazevai/dsh-fork-session-source',
    })
  })
})
