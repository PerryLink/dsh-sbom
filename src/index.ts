import type { OsvAdvisoryRecord, SupplyChainConfig } from './contracts.js'
import { SupplyChainEngine } from './core.js'
import { assertSafeOsvEndpoint, truncateSummaryJson } from './guards.js'
import { toStructuredSetupHint } from './internal/setup-hint.js'

const renderValue = (_args: unknown, value: unknown): Array<{ type: 'text'; text: string }> => [
  { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value ?? null) },
]

const SETUP_HINT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['code', 'summary', 'nextAction'],
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

const SUMMARY_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'summary'],
  properties: {
    ok: { type: 'boolean' },
    summary: { type: 'string' },
  },
}

const SBOM_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'componentCount', 'summary'],
  properties: {
    ok: { type: 'boolean' },
    componentCount: { type: 'number' },
    summary: { type: 'string' },
  },
}

const OSV_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'summary'],
  properties: {
    ok: { type: 'boolean' },
    summary: { type: 'string' },
    setupHint: SETUP_HINT_SCHEMA,
  },
}

export const name = 'dsh-sbom'
export const inject = ['tools'] as const

const defaults = {
  readOnly: true,
  workspaceRoot: process.cwd(),
  allowOnlineOsvQuery: false,
  maxSummaryBytes: 8192,
} satisfies SupplyChainConfig

export const Config = {
  ...defaults,
  '~standard': {
    version: 1,
    vendor: 'dsh-sbom',
    validate(value: unknown) {
      if (value === undefined) return { value: {} }
      if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return { issues: [{ message: 'dsh-sbom config must be an object' }] }
      }
      return { value }
    },
  },
}

export interface CordisContextLike {
  fiber?: { isDisposed?: boolean; signal?: AbortSignal }
  provide?: (serviceName: string, value: unknown) => void
  effect?: (fn: () => (() => void) | void) => void
  on?: (event: string, listener: (...args: any[]) => any) => () => void
  tools?: {
    register?: (def: {
      name: string
      description: string
      parameters: Record<string, unknown>
      isConcurrencySafe?: () => boolean
      output: {
        schema: Record<string, unknown>
        render: (args: unknown, value: unknown) => Array<{ type: 'text'; text: string }>
      }
      execute: (input: Record<string, unknown>) => Promise<unknown>
    }) => () => void
  }
}

export function apply(ctx: CordisContextLike, rawConfig: Partial<SupplyChainConfig> = {}): void {
  const fiber = ctx.fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const config: SupplyChainConfig = {
    readOnly: true,
    workspaceRoot: rawConfig.workspaceRoot ?? process.cwd(),
    allowOnlineOsvQuery: rawConfig.allowOnlineOsvQuery ?? false,
    osvEndpoint: rawConfig.osvEndpoint,
    deniedLicenses: rawConfig.deniedLicenses,
    maxSummaryBytes: Math.min(rawConfig.maxSummaryBytes ?? 8192, 8192),
  }

  const engine = new SupplyChainEngine(config)
  ctx.provide?.('perrylinkSupplyChainOps', engine)

  const registerLifecycle = () => {
    const disposers: Array<() => void> = []

    const addTool = (
      toolName: string,
      description: string,
      inputSchema: Record<string, unknown>,
      outputSchema: Record<string, unknown>,
      execute: (input: Record<string, unknown>) => Promise<unknown>,
    ) => {
      if (!ctx.tools?.register) return
      const dispose = ctx.tools.register({
        name: toolName,
        description,
        parameters: inputSchema,
        isConcurrencySafe: () => true,
        output: {
          schema: outputSchema,
          render: renderValue,
        },
        execute,
      })
      if (typeof dispose === 'function') disposers.push(dispose)
    }

    addTool(
      'sc_generate_sbom',
      'Parse lockfile into CycloneDX 1.6 JSON SBOM (strictly read-only).',
      { type: 'object', required: ['lockfilePath'], properties: { lockfilePath: { type: 'string' } } },
      SBOM_OUTPUT_SCHEMA,
      async (input) => {
        const bom = engine.generateCycloneDxSbom(String(input.lockfilePath ?? ''))
        return { ok: true, componentCount: bom.components.length, summary: truncateSummaryJson(bom, config.maxSummaryBytes) }
      },
    )

    addTool(
      'sc_scan_osv',
      'Scan lockfile dependencies against offline or SSRF-guarded OSV advisories.',
      {
        type: 'object',
        required: ['lockfilePath'],
        properties: {
          lockfilePath: { type: 'string' },
          advisories: { type: 'array' },
          osvEndpoint: { type: 'string' },
        },
      },
      OSV_OUTPUT_SCHEMA,
      async (input) => {
        const { dependencies } = engine.readAndParseLockfile(String(input.lockfilePath ?? ''))
        const advisories = Array.isArray(input.advisories) ? (input.advisories as OsvAdvisoryRecord[]) : []
        const endpoint = typeof input.osvEndpoint === 'string' ? input.osvEndpoint : undefined
        const result = engine.scanOsv(dependencies, advisories, endpoint)
        return {
          ok: true,
          summary: truncateSummaryJson(result, config.maxSummaryBytes),
          ...(!config.allowOnlineOsvQuery && advisories.length === 0
            ? {
                setupHint: toStructuredSetupHint({
                  code: 'E_SBOM_OFFLINE_NO_ADVISORIES',
                  summary: '当前处于离线模式且未传入本地 advisories 列表，未执行在线 OSV 查询',
                  nextAction: '请传入本地离线 advisories 数据，或在插件配置中将 allowOnlineOsvQuery 设为 true 并指定可信 osvEndpoint',
                  yamlSnippet: 'plugins:\n  dsh-sbom:\n    allowOnlineOsvQuery: true',
                }),
              }
            : {}),
        }
      },
    )

    addTool(
      'sc_check_licenses',
      'Audit dependency licenses for Copyleft (GPL/AGPL/SSPL) and missing SPDX identifiers.',
      {
        type: 'object',
        required: ['lockfilePath'],
        properties: { lockfilePath: { type: 'string' }, deniedLicenses: { type: 'array', items: { type: 'string' } } },
      },
      SUMMARY_OUTPUT_SCHEMA,
      async (input) => {
        const { dependencies } = engine.readAndParseLockfile(String(input.lockfilePath ?? ''))
        const extra = Array.isArray(input.deniedLicenses) ? input.deniedLicenses.map(String) : []
        const result = engine.checkLicenses(dependencies, extra)
        return { ok: true, summary: truncateSummaryJson(result, config.maxSummaryBytes) }
      },
    )

    addTool(
      'sc_verify_lockfile',
      'Verify lockfile version pinning and cryptographic integrity hashes.',
      { type: 'object', required: ['lockfilePath'], properties: { lockfilePath: { type: 'string' } } },
      SUMMARY_OUTPUT_SCHEMA,
      async (input) => {
        const result = engine.verifyLockfile(String(input.lockfilePath ?? ''))
        return { ok: true, summary: truncateSummaryJson(result, config.maxSummaryBytes) }
      },
    )

    if (ctx.on) {
      const disposeHook = ctx.on('tools/pre-execute', (event: { arguments?: { osvEndpoint?: string }; args?: { osvEndpoint?: string } }, next?: () => unknown) => {
        if (fiber?.isDisposed || fiber?.signal?.aborted) return typeof next === 'function' ? next() : undefined
        const osvEndpoint = event?.arguments?.osvEndpoint ?? event?.args?.osvEndpoint
        if (osvEndpoint) {
          assertSafeOsvEndpoint(String(osvEndpoint))
        }
        return typeof next === 'function' ? next() : undefined
      })
      if (typeof disposeHook === 'function') disposers.push(disposeHook)
    }

    return () => {
      for (const dispose of disposers) dispose()
    }
  }

  if (ctx.effect) ctx.effect(registerLifecycle)
  else registerLifecycle()

}

export * from './contracts.js'
export * from './guards.js'
export * from './core.js'
