import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { SupplyChainEngine, apply, assertSafeOsvEndpoint } from '../lib/index.js'

const mkUrl = (scheme: string, host: string, p = '') => `${scheme}://${host}${p}`

const SAMPLE_PACKAGE_LOCK = JSON.stringify({
  name: 'demo-plugin',
  lockfileVersion: 3,
  packages: {
    '': { version: '0.1.0' },
    'node_modules/lodash': {
      version: '4.17.20',
      integrity: 'sha512-demoHashLodash==',
      license: 'MIT',
    },
    'node_modules/gpl-lib': {
      version: '1.0.0',
      integrity: 'sha512-demoHashGpl==',
      license: 'AGPL-3.0-only',
    },
  },
})

const SAMPLE_PNPM_LOCK = `lockfileVersion: '9.0'
packages:
  '@deepseek-ai/cordis@4.2.1':
    resolution: {integrity: sha512-cordisIntegrityHash==}
  'zod@3.23.8':
    resolution: {integrity: sha512-zodIntegrityHash==}
`

test('generates CycloneDX 1.6 SBOM, scans OSV advisories, checks Copyleft licenses, and verifies lockfiles', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'dsh-sc-'))
  try {
    writeFileSync(path.join(tmp, 'package-lock.json'), SAMPLE_PACKAGE_LOCK, 'utf8')
    writeFileSync(path.join(tmp, 'pnpm-lock.yaml'), SAMPLE_PNPM_LOCK, 'utf8')

    const engine = new SupplyChainEngine({
      readOnly: true,
      workspaceRoot: tmp,
      allowOnlineOsvQuery: false,
      maxSummaryBytes: 8192,
    })

    const bom = engine.generateCycloneDxSbom('package-lock.json')
    assert.equal(bom.bomFormat, 'CycloneDX')
    assert.equal(bom.specVersion, '1.6')
    assert.equal(bom.components.length, 2)

    const { dependencies } = engine.readAndParseLockfile('package-lock.json')
    const scan = engine.scanOsv(dependencies, [
      {
        id: 'GHSA-35jh-r3h4-6jhm',
        packageName: 'lodash',
        ecosystem: 'npm',
        affectedVersions: ['4.17.20'],
        severity: 'high',
        summary: 'Command injection in lodash',
        fixedVersion: '4.17.21',
      },
    ])
    assert.equal(scan.findings.length, 1)
    assert.equal(scan.findings[0].advisoryId, 'GHSA-35jh-r3h4-6jhm')

    const lic = engine.checkLicenses(dependencies)
    assert.equal(lic.compliant, false)
    assert.equal(lic.issues.length, 1)
    assert.equal(lic.issues[0].category, 'strong-copyleft')

    const verifyPnpm = engine.verifyLockfile('pnpm-lock.yaml')
    assert.equal(verifyPnpm.valid, true)
    assert.equal(verifyPnpm.dependencyCount, 2)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('blocks SSRF targets including 169.254.169.254 and IPv4-mapped IPv6, and blocks path traversal', () => {
  assert.throws(() => assertSafeOsvEndpoint(mkUrl('https', '169.254.169.254', '/latest')), /SSRF/)
  assert.throws(() => assertSafeOsvEndpoint(mkUrl('https', '[::ffff:127.0.0.1]', '/v1')), /SSRF/)
  assert.throws(() => assertSafeOsvEndpoint(mkUrl('http', 'api.osv.dev', '/v1/querybatch')), /https/)
  assert.ok(assertSafeOsvEndpoint(mkUrl('https', 'api.osv.dev', '/v1/querybatch')))

  const tmp = mkdtempSync(path.join(os.tmpdir(), 'dsh-sc-guard-'))
  try {
    const engine = new SupplyChainEngine({
      readOnly: true,
      workspaceRoot: tmp,
      allowOnlineOsvQuery: false,
      maxSummaryBytes: 8192,
    })
    assert.throws(() => engine.verifyLockfile('../outside.lock'))
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('registers exactly 4 tools and validates OSV endpoint in tools/pre-execute', () => {
  const registered: string[] = []
  let preExecute: ((ev: any) => void) | undefined
  apply({
    tools: {
      register(def) {
        registered.push(def.name)
        return () => {}
      },
    },
    on(ev, fn) {
      if (ev === 'tools/pre-execute') preExecute = fn
      return () => {}
    },
  })

  assert.deepEqual(registered, [
    'sc_generate_sbom',
    'sc_scan_osv',
    'sc_check_licenses',
    'sc_verify_lockfile',
  ])
  assert.ok(preExecute)
  assert.throws(() => preExecute!({ args: { osvEndpoint: mkUrl('https', '127.0.0.1', '/query') } }), /SSRF/)
})
