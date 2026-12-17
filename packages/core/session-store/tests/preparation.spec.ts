import { memoryContext } from './context.ts'
import { fixtureSession } from './fixtures.ts'
import { describe, expect, it, vi } from 'vitest'
import type { SessionId } from '@knyazevai/dsh-session'
import { SessionPreparation } from '@knyazevai/dsh-session-store'
import { brandString } from '@knyazevai/dsh-brand'

describe('SessionPreparation', () => {
  it('retains the exact Session and releases provider state only once', async () => {
    const ctx = await memoryContext()
    const session = (await fixtureSession(ctx, brandString<SessionId>('prepared')))
    const release = vi.fn()
    {
      using preparation = SessionPreparation.create(session, { release })
      expect(preparation.session).toBe(session)
      preparation[Symbol.dispose]()
      expect(release).toHaveBeenCalledOnce()
    }
    expect(release).toHaveBeenCalledOnce()
  })

  it('disposes a preparation without provider state', async () => {
    const ctx = await memoryContext()
    using preparation = SessionPreparation.create((await fixtureSession(ctx, brandString<SessionId>('unretained'))))
    expect(() => { preparation[Symbol.dispose]() }).not.toThrow()
  })
})
