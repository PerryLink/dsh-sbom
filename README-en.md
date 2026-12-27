# dsh-sbom

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Multi-ecosystem CycloneDX 1.6 SBOM, OSV & license gate plugin
<!-- automd:compat -->

## Overview

`dsh-sbom` is a read-only-first software supply-chain security and SBOM governance plugin for DeepSeek Harness. It natively parses `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, and `go.sum`, emits CycloneDX 1.6 JSON SBOMs, runs offline-first SSRF-guarded OSV vulnerability matching, flags strong Copyleft licenses, and verifies lockfile integrity.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <profile> add dsh-sbom
```

2. Mount `cordis.patch.yml` in your profile (defaults to offline read-only):

```yaml
plugins:
  - id: perrylink-supply-chain-ops
    name: dsh-sbom
    config:
      readOnly: true
      allowOnlineOsvQuery: false
      maxSummaryBytes: 8192
```

3. Try a read-only first prompt in chat (for example: *"Use `sc_generate_sbom` to parse `./pnpm-lock.yaml`, check Copyleft licenses, and verify lockfile integrity"*), then run `sc_scan_osv` as needed.

> **Offline default**: `allowOnlineOsvQuery` defaults to `false` (strictly offline with zero network calls); online OSV queries only run when you explicitly set it to `true`.

## Core Capabilities

- **Multi-ecosystem CycloneDX 1.6 SBOM (`sc_generate_sbom`)**: Parses pnpm, npm, Cargo, Poetry, and Go lockfiles into CycloneDX 1.6 JSON complete with PURLs, component hashes, and source lockfile SHA-256.
- **Offline-first SSRF-guarded OSV scan (`sc_scan_osv`)**: Matches against offline vulnerability snapshots by default; when `allowOnlineOsvQuery: true`, enforces HTTPS and blocks private IPs, `169.254.169.254`, and `[::ffff:127.0.0.1]`.
- **License policy checks (`sc_check_licenses`)**: Flags strong Copyleft (`GPL`, `AGPL`, `SSPL`, `EUPL`) and missing/unknown SPDX identifiers.
- **Lockfile integrity gate (`sc_verify_lockfile`)**: Verifies exact version pinning and cryptographic integrity hashes before release.

## How It Works

1. Reads workspace lockfiles through `realpath` traversal validation and emits a standard CycloneDX 1.6 SBOM.
2. Evaluates license policies, lockfile hash integrity, and offline or SSRF-guarded OSV vulnerability matches.
3. Returns structured findings bounded by `maxSummaryBytes`.

## Commands, Tools & UI

This plugin registers 4 read-only tools and provides no standalone web UI or CLI subcommands:

| Tool | Access | Purpose |
| :--- | :--- | :--- |
| `sc_generate_sbom` | Read-only | Parse multi-ecosystem lockfiles into CycloneDX 1.6 JSON SBOM |
| `sc_scan_osv` | Read-only / Guarded net | Match components against offline snapshots or SSRF-guarded OSV endpoints |
| `sc_check_licenses` | Read-only | Detect Copyleft (`GPL`/`AGPL`/`SSPL`/`EUPL`) and unknown licenses |
| `sc_verify_lockfile` | Read-only | Verify exact version pinning and integrity hashes in lockfiles |

## Configuration

Key options: `readOnly` (default `true`), `allowOnlineOsvQuery` (default `false`), and `maxSummaryBytes` (default `8192`).

See [Configuration & Tool Reference](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Declared permissions**: `fs:workspace-readonly`, `net:osv-guarded`.
- **G5 offline default & SSRF guard**: Zero network access while `allowOnlineOsvQuery: false`; online mode enforces HTTPS and blocks private CIDRs, cloud metadata IPs, and IPv4-mapped IPv6 at both handler and `tools/pre-execute`.
- **G6/G7 zero secrets & path safety**: Never reads or echoes credentials; all reads enforce `realpath` traversal protection.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Intranet mirror gate**: Pair `dsh-sbom` with `dsh-policylens` (`dsh-mirror-index`) to gate lockfiles and licenses before publishing an offline Format 1 index.
- **Unified release review**: Combine with `dsh-iac` to review both infrastructure plans and software dependencies in the same PR.

## FAQ

**Can `sc_scan_osv` run in an air-gapped environment?**
Yes. Keep the default `allowOnlineOsvQuery: false` to match against local vulnerability snapshots with zero outbound requests.

**Why does `sc_check_licenses` flag dependencies without an SPDX identifier?**
Unlicensed or non-SPDX packages carry ambiguous redistribution rights in enterprise audits and are surfaced alongside strong Copyleft licenses for manual review.

## Ecosystem & Interoperability

`dsh-sbom` is part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family alongside `dsh-policylens`, `dsh-iac`, and `dsh-ops-pilot`.

## Development & License

Run the full local verification suite (typecheck, tests, and G1–G8 static gate):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
