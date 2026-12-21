import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import type {
  CycloneDxBom,
  CycloneDxComponent,
  LicenseAuditResult,
  LicenseCheckIssue,
  LockfileEcosystem,
  LockfileVerificationResult,
  OsvAdvisoryRecord,
  OsvScanFinding,
  ParsedDependency,
  SupplyChainConfig,
} from './contracts.js'
import { assertSafeOsvEndpoint, assertSafeWorkspacePath } from './guards.js'

const STRONG_COPYLEFT_RE = /\b(AGPL|GPL|SSPL|EUPL)(?:-\d+(?:\.\d+)?(?:-only|-or-later)?)?\b/i
const UNPINNED_VERSION_RE = /^(\^|~|\*|>=|<=|>|<|latest|next|canary|workspace:\*)/i

function makePurl(ecosystem: LockfileEcosystem, name: string, version: string): string {
  const encoded = name.startsWith('@') ? name.replace('@', '%40') : name
  return `pkg:${ecosystem}/${encoded}@${version}`
}

export function parsePackageLockJson(content: string): ParsedDependency[] {
  const doc = JSON.parse(content) as {
    packages?: Record<string, { version?: string; integrity?: string; license?: string }>
    dependencies?: Record<string, { version?: string; integrity?: string }>
  }
  const deps: ParsedDependency[] = []

  if (doc.packages && typeof doc.packages === 'object') {
    for (const [pkgPath, meta] of Object.entries(doc.packages)) {
      if (!pkgPath || !meta?.version) continue
      const cleanName = pkgPath.replace(/^.*node_modules\//, '')
      if (!cleanName) continue
      deps.push({
        name: cleanName,
        version: meta.version,
        ecosystem: 'npm',
        purl: makePurl('npm', cleanName, meta.version),
        integrity: meta.integrity,
        license: meta.license,
      })
    }
    return deps
  }

  if (doc.dependencies && typeof doc.dependencies === 'object') {
    for (const [name, meta] of Object.entries(doc.dependencies)) {
      if (!meta?.version) continue
      deps.push({
        name,
        version: meta.version,
        ecosystem: 'npm',
        purl: makePurl('npm', name, meta.version),
        integrity: meta.integrity,
      })
    }
  }
  return deps
}

export function parsePnpmLockYaml(content: string): ParsedDependency[] {
  const deps: ParsedDependency[] = []
  const lines = content.split(/\r?\n/)
  let inPackages = false
  let current: ParsedDependency | null = null

  for (const line of lines) {
    if (/^packages:\s*$/.test(line)) {
      inPackages = true
      continue
    }
    if (inPackages && /^\S/.test(line)) {
      inPackages = false
      current = null
      continue
    }
    if (!inPackages) continue

    const pkgMatch = line.match(/^\s{2}['"]?\/?((?:@[^/@\s]+\/)?[^/@:\s]+)@([^'":\s(]+)(?:\([^)]*\))?['"]?:\s*$/)
    if (pkgMatch) {
      const [, name, version] = pkgMatch
      current = {
        name,
        version,
        ecosystem: 'npm',
        purl: makePurl('npm', name, version),
      }
      deps.push(current)
      continue
    }

    if (current) {
      const integrityMatch = line.match(/integrity:\s*['"]?([^'"\s}]+)['"]?/)
      if (integrityMatch) current.integrity = integrityMatch[1]
    }
  }
  return deps
}

export function parseCargoLock(content: string): ParsedDependency[] {
  const deps: ParsedDependency[] = []
  const blocks = content.split(/\[\[package\]\]/).slice(1)
  for (const block of blocks) {
    const name = block.match(/name\s*=\s*"([^"]+)"/)?.[1]
    const version = block.match(/version\s*=\s*"([^"]+)"/)?.[1]
    const checksum = block.match(/checksum\s*=\s*"([^"]+)"/)?.[1]
    if (name && version) {
      deps.push({
        name,
        version,
        ecosystem: 'cargo',
        purl: makePurl('cargo', name, version),
        integrity: checksum ? `sha256-${checksum}` : undefined,
      })
    }
  }
  return deps
}

export function parsePoetryLock(content: string): ParsedDependency[] {
  const deps: ParsedDependency[] = []
  const blocks = content.split(/\[\[package\]\]/).slice(1)
  for (const block of blocks) {
    const name = block.match(/name\s*=\s*"([^"]+)"/)?.[1]
    const version = block.match(/version\s*=\s*"([^"]+)"/)?.[1]
    if (name && version) {
      deps.push({
        name,
        version,
        ecosystem: 'pypi',
        purl: makePurl('pypi', name, version),
      })
    }
  }
  return deps
}

export function parseGoSum(content: string): ParsedDependency[] {
  const seen = new Set<string>()
  const deps: ParsedDependency[] = []
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const [mod, verRaw, hash] = line.split(/\s+/)
    if (!mod || !verRaw) continue
    const version = verRaw.replace(/\/go\.mod$/, '')
    const key = `${mod}@${version}`
    if (seen.has(key)) continue
    seen.add(key)
    deps.push({
      name: mod,
      version,
      ecosystem: 'golang',
      purl: makePurl('golang', mod, version),
      integrity: hash,
    })
  }
  return deps
}

export class SupplyChainEngine {
  private readonly config: SupplyChainConfig

  constructor(config: SupplyChainConfig) {
    this.config = config
  }

  readAndParseLockfile(lockfilePath: string): {
    resolvedPath: string
    sha256: string
    dependencies: ParsedDependency[]
  } {
    const resolvedPath = assertSafeWorkspacePath(lockfilePath, this.config.workspaceRoot)
    const content = readFileSync(resolvedPath, 'utf8')
    const sha256 = createHash('sha256').update(content, 'utf8').digest('hex')
    const base = path.basename(resolvedPath).toLowerCase()

    let dependencies: ParsedDependency[]
    if (base === 'package-lock.json') dependencies = parsePackageLockJson(content)
    else if (base === 'pnpm-lock.yaml') dependencies = parsePnpmLockYaml(content)
    else if (base === 'cargo.lock') dependencies = parseCargoLock(content)
    else if (base === 'poetry.lock') dependencies = parsePoetryLock(content)
    else if (base === 'go.sum') dependencies = parseGoSum(content)
    else throw new Error(`Unsupported lockfile format "${base}". Expected pnpm-lock.yaml, package-lock.json, Cargo.lock, poetry.lock, or go.sum.`)

    return { resolvedPath, sha256, dependencies }
  }

  generateCycloneDxSbom(lockfilePath: string): CycloneDxBom {
    const { resolvedPath, sha256, dependencies } = this.readAndParseLockfile(lockfilePath)
    const components: CycloneDxComponent[] = dependencies.map((dep) => {
      const comp: CycloneDxComponent = {
        type: 'library',
        name: dep.name,
        version: dep.version,
        purl: dep.purl,
      }
      if (dep.integrity) {
        const alg = dep.integrity.startsWith('sha512-') ? 'SHA-512' : 'SHA-256'
        comp.hashes = [{ alg, content: dep.integrity }]
      }
      if (dep.license) {
        comp.licenses = [{ license: { id: dep.license } }]
      }
      return comp
    })

    return {
      bomFormat: 'CycloneDX',
      specVersion: '1.6',
      serialNumber: `urn:uuid:${randomUUID()}`,
      version: 1,
      metadata: {
        timestamp: new Date().toISOString(),
        sourceLockfile: path.basename(resolvedPath),
        sourceSha256: sha256,
      },
      components,
    }
  }

  scanOsv(
    dependencies: ParsedDependency[],
    advisories: OsvAdvisoryRecord[],
    endpointOverride?: string,
  ): { findings: OsvScanFinding[]; scannedCount: number; endpointValidated: string | null } {
    let endpointValidated: string | null = null
    if (endpointOverride) {
      endpointValidated = assertSafeOsvEndpoint(endpointOverride).toString()
    } else if (this.config.allowOnlineOsvQuery && this.config.osvEndpoint) {
      endpointValidated = assertSafeOsvEndpoint(this.config.osvEndpoint).toString()
    }

    const findings: OsvScanFinding[] = []
    for (const dep of dependencies) {
      for (const adv of advisories) {
        if (
          adv.ecosystem === dep.ecosystem &&
          adv.packageName.toLowerCase() === dep.name.toLowerCase() &&
          adv.affectedVersions.includes(dep.version)
        ) {
          findings.push({
            advisoryId: adv.id,
            packageName: dep.name,
            installedVersion: dep.version,
            severity: adv.severity,
            summary: adv.summary,
            fixedVersion: adv.fixedVersion,
          })
        }
      }
    }

    return { findings, scannedCount: dependencies.length, endpointValidated }
  }

  checkLicenses(dependencies: ParsedDependency[], extraDenied: string[] = []): LicenseAuditResult {
    const deniedSet = new Set(
      [...(this.config.deniedLicenses ?? []), ...extraDenied].map((x) => x.trim().toUpperCase()).filter(Boolean),
    )
    const issues: LicenseCheckIssue[] = []

    for (const dep of dependencies) {
      const lic = (dep.license ?? '').trim()
      if (!lic || lic.toUpperCase() === 'UNKNOWN') {
        issues.push({
          packageName: dep.name,
          version: dep.version,
          license: lic || 'UNKNOWN',
          category: 'unknown',
          reason: 'Missing or unknown SPDX license identifier.',
        })
        continue
      }
      if (deniedSet.has(lic.toUpperCase())) {
        issues.push({
          packageName: dep.name,
          version: dep.version,
          license: lic,
          category: 'denied',
          reason: `License "${lic}" is explicitly denied by organization policy.`,
        })
        continue
      }
      if (STRONG_COPYLEFT_RE.test(lic)) {
        issues.push({
          packageName: dep.name,
          version: dep.version,
          license: lic,
          category: 'strong-copyleft',
          reason: `Strong Copyleft license "${lic}" conflicts with commercial distribution policy.`,
        })
      }
    }

    return {
      compliant: issues.length === 0,
      checkedCount: dependencies.length,
      issues,
    }
  }

  verifyLockfile(lockfilePath: string): LockfileVerificationResult {
    const { resolvedPath, sha256, dependencies } = this.readAndParseLockfile(lockfilePath)
    const issues: string[] = []

    if (dependencies.length === 0) {
      issues.push('Lockfile contains zero parsed dependencies.')
    }

    for (const dep of dependencies) {
      if (UNPINNED_VERSION_RE.test(dep.version)) {
        issues.push(`Unpinned version range detected: ${dep.name}@${dep.version}`)
      }
      if ((dep.ecosystem === 'npm' || dep.ecosystem === 'golang') && !dep.integrity) {
        issues.push(`Missing cryptographic integrity hash for ${dep.name}@${dep.version}`)
      }
    }

    return {
      valid: issues.length === 0,
      lockfilePath: resolvedPath,
      lockfileSha256: sha256,
      dependencyCount: dependencies.length,
      issues,
    }
  }
}
