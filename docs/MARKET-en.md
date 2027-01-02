# dsh-sbom — Software Supply Chain & SBOM Ops

## Why It Matters

Shipping software without a verifiable SBOM, vulnerability scan, Copyleft license audit, or lockfile integrity check leaves teams exposed to supply-chain and compliance incidents. `dsh-sbom` works offline and read-only by default across major lockfile ecosystems to emit CycloneDX 1.6 SBOMs, scan OSV advisories safely, audit SPDX licenses, and verify lockfile integrity.

## Key Capabilities

- **Multi-Ecosystem CycloneDX 1.6 SBOM (`sc_generate_sbom`)**: Parses `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, and `go.sum` into standard CycloneDX 1.6 JSON with PURLs, integrity hashes, and source lockfile SHA-256.
- **Offline-First & SSRF-Guarded OSV Scan (`sc_scan_osv`)**: Matches components against offline advisory snapshots by default; when `allowOnlineOsvQuery: true` is explicitly enabled, queries OSV batch endpoints behind SSRF and HTTPS guards.
- **Copyleft & Unknown License Audit (`sc_check_licenses`)**: Flags strong Copyleft (`GPL`, `AGPL`, `SSPL`, `EUPL`) and missing/unknown SPDX licenses.
- **Lockfile Integrity Verification (`sc_verify_lockfile`)**: Verifies exact version pinning and cryptographic digest completeness across lockfiles.

## Security Boundary

- **Offline & Read-Only Default**: Defaults to `readOnly: true` and `allowOnlineOsvQuery: false`, never mutating lockfiles or transmitting dependency lists without explicit opt-in.
- **Bounded Output Budget**: Caps model-facing summaries at `maxSummaryBytes` (default `8192` bytes, G8).
- **Compatibility**: Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` and Node `^24.22.3 || >=26.13.1`.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-sbom
```

See [docs/configuration.md](configuration.md) for full configuration details.
