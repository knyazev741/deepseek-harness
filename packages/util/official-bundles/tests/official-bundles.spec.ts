/** Shipped profile templates, and the offline catalogs that do not depend on installed provider packages or registry requests. */

import { describe, expect, it } from 'vitest'
import {
  CONNECTOR_BUNDLES, EXPERIMENTAL_BUNDLES, HIDDEN_BUNDLES, MORE_BUNDLES, OFFICIAL_CONNECTOR_CATALOG,
  OFFICIAL_ON_DEMAND_CATALOG, ON_DEMAND_BUNDLES, OPTIONAL_BUNDLES, PROFILE_TEMPLATES,
} from '../src/index.ts'

describe('Official catalogs', () => {
  it('offers exactly the two native subagent integrations on demand', () => {
    expect(ON_DEMAND_BUNDLES).toEqual(['@knyazevai/dsh-subagent-claude-code', '@knyazevai/dsh-subagent-codex'])
  })

  it.each([
    ['on-demand', ON_DEMAND_BUNDLES, OFFICIAL_ON_DEMAND_CATALOG],
    ['connector', CONNECTOR_BUNDLES, OFFICIAL_CONNECTOR_CATALOG],
  ] as const)('embeds offline localized metadata for each %s bundle in list order', (_list, names, catalog) => {
    expect(catalog.map(entry => entry.packageName)).toEqual(names)
    for (const entry of catalog) {
      expect(entry.meta.icon).toMatch(/^data:image\/svg\+xml;base64,/)
      for (const text of [entry.meta.title, entry.meta.description]) {
        expect(text.en).toMatch(/\S/)
        expect(text.zh).toMatch(/\S/)
      }
      expect(entry).not.toHaveProperty('version')
    }
  })
})

describe('Optional Office bundle', () => {
  it('ships disabled by default and appears in More with the Experimental badge', () => {
    const office = '@knyazevai/dsh-office-frame-forwarding-bundle'
    expect(OPTIONAL_BUNDLES).toContain(office)
    expect(MORE_BUNDLES).toContain(office)
    expect(EXPERIMENTAL_BUNDLES.has(office)).toBe(true)
    expect(HIDDEN_BUNDLES.has(office)).toBe(false)
    for (const template of Object.values(PROFILE_TEMPLATES)) {
      expect(template.bundles).not.toContain(office)
    }
  })
})

describe('Shipped profile templates', () => {
  it('stack each mode bundle on base except the standalone minimal SDK and Computer Use MCP trees, and the preset roster on the SDK app', () => {
    expect(PROFILE_TEMPLATES).toEqual({
      'fork-web': { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-web-app', '@knyazevai/dsh-fork-base', '@knyazevai/dsh-fork-web'] },
      'fork-headless': { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-headless', '@knyazevai/dsh-fork-base'] },
      acp: { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-acp-app'] },
      web: { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-web-app'] },
      headless: { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-headless'] },
      sdk: { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-sdk-app'] },
      'sdk-preset': { bundles: ['@knyazevai/dsh-base', '@knyazevai/dsh-sdk-app', '@knyazevai/dsh-sdk-preset'] },
      'sdk-minimal': { bundles: ['@knyazevai/dsh-sdk-minimal'] },
      'cua-mcp': { bundles: ['@knyazevai/dsh-cua-mcp'] },
    })
  })

  it('keep every template bundle off the plugin manager page and out of the optional list', () => {
    for (const name of Object.values(PROFILE_TEMPLATES).flatMap(template => template.bundles)) {
      expect(HIDDEN_BUNDLES.has(name)).toBe(true)
      expect(OPTIONAL_BUNDLES).not.toContain(name)
    }
  })
})
