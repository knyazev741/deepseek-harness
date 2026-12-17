/** The official connectors the Connectors tab offers, in display order. */

/** Dictionary prefix of one connector's title and description: its package name without the scope prefix. */
export type ConnectorId = 'feishu' | 'wecom' | 'dingtalk' | 'tencent-meeting' | 'notion' | 'tencent-docs' | 'linear'

/** One official connector bundle. */
export interface Connector {
  /** Dictionary prefix of its title and description. */
  readonly id: ConnectorId
  /** npm package name of its bundle, released with DSH at the same version. */
  readonly packageName: string
}

/** Every official connector, in display order. */
export const CONNECTORS: readonly Connector[] = [
  { id: 'feishu', packageName: '@knyazevai/dsh-feishu' },
  { id: 'wecom', packageName: '@knyazevai/dsh-wecom' },
  { id: 'dingtalk', packageName: '@knyazevai/dsh-dingtalk' },
  { id: 'tencent-meeting', packageName: '@knyazevai/dsh-tencent-meeting' },
  { id: 'notion', packageName: '@knyazevai/dsh-notion' },
  { id: 'tencent-docs', packageName: '@knyazevai/dsh-tencent-docs' },
  { id: 'linear', packageName: '@knyazevai/dsh-linear' },
]
