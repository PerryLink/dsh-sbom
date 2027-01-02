<div align="center">

# dsh-sbom

**Software supply-chain security plugin for DSH: multi-ecosystem CycloneDX 1.6 SBOM generation, SSRF-guarded OSV vulnerability scanning, Copyleft license auditing, and lockfile integrity verification**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Multi-Ecosystem CycloneDX 1.6 SBOM**: Parses `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, and `go.sum` into standard CycloneDX 1.6 JSON with PURLs, integrity hashes, and source lockfile SHA-256.
- **Offline-First & SSRF-Guarded OSV Scan**: Defaults to `allowOnlineOsvQuery: false` using offline advisory snapshots; when enabled, batch OSV queries run behind SSRF and HTTPS guards.
- **Copyleft & Unknown License Policy Audit**: Audits component SPDX licenses to flag strong Copyleft (`GPL`, `AGPL`, `SSPL`, `EUPL`) and missing/unknown license risks.
- **Lockfile Integrity & Read-Only Default**: Verifies exact version pinning and cryptographic digest completeness while keeping `readOnly: true` without mutating lockfiles.

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-sbom
```

Start immediately in offline read-only mode with `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses`, and `sc_verify_lockfile`.

## Built-in Tools

| Tool | Access | Purpose |
| --- | --- | --- |
| `sc_generate_sbom` | Read-only | Parse `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, and `go.sum` into a CycloneDX 1.6 JSON SBOM. |
| `sc_scan_osv` | Read-only / guarded egress | Scan components against offline advisory snapshots or SSRF-guarded OSV endpoints when enabled. |
| `sc_check_licenses` | Read-only | Audit SPDX licenses for strong Copyleft (`GPL`/`AGPL`/`SSPL`/`EUPL`) and unknown licenses. |
| `sc_verify_lockfile` | Read-only | Verify exact version pinning, cryptographic integrity hashes, and supply-chain guardrails. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Keep audit mode strictly read-only without modifying lockfiles or dependency trees. |
| `allowOnlineOsvQuery` | `boolean` | `false` | Use offline advisory snapshots by default; set `true` to allow SSRF-guarded OSV batch queries. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for tool summaries returned to the model (G8). |

See [docs/configuration.md](docs/configuration.md) for full details.

## Ecosystem & Security Boundary

- **Offline-First Zero Egress**: Never transmits dependency lists over the network by default; optional OSV queries enforce SSRF blocking and HTTPS validation.
- **Bounded Read-Only Audits**: Summaries stay within `maxSummaryBytes` and pair cleanly with `dsh-iac` and `dsh-forge-git` in pre-release review workflows.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
