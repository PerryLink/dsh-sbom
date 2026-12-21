export type LockfileEcosystem = 'npm' | 'cargo' | 'pypi' | 'golang'

export interface ParsedDependency {
  name: string
  version: string
  ecosystem: LockfileEcosystem
  purl: string
  integrity?: string
  license?: string
}

export interface CycloneDxComponent {
  type: 'library'
  name: string
  version: string
  purl: string
  hashes?: Array<{ alg: string; content: string }>
  licenses?: Array<{ license: { id: string } }>
}

export interface CycloneDxBom {
  bomFormat: 'CycloneDX'
  specVersion: '1.6'
  serialNumber: string
  version: 1
  metadata: {
    timestamp: string
    sourceLockfile: string
    sourceSha256: string
  }
  components: CycloneDxComponent[]
}

export interface OsvAdvisoryRecord {
  id: string
  packageName: string
  ecosystem: LockfileEcosystem
  affectedVersions: string[]
  severity: 'critical' | 'high' | 'medium' | 'low'
  summary: string
  fixedVersion?: string
}

export interface OsvScanFinding {
  advisoryId: string
  packageName: string
  installedVersion: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  summary: string
  fixedVersion?: string
}

export interface LicenseCheckIssue {
  packageName: string
  version: string
  license: string
  category: 'strong-copyleft' | 'unknown' | 'denied'
  reason: string
}

export interface LicenseAuditResult {
  compliant: boolean
  checkedCount: number
  issues: LicenseCheckIssue[]
}

export interface LockfileVerificationResult {
  valid: boolean
  lockfilePath: string
  lockfileSha256: string
  dependencyCount: number
  issues: string[]
}

export interface SupplyChainConfig {
  readOnly: boolean
  workspaceRoot: string
  allowOnlineOsvQuery: boolean
  osvEndpoint?: string
  deniedLicenses?: string[]
  maxSummaryBytes: number
}
