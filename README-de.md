<div align="center">

# dsh-sbom

**Software-Supply-Chain- & SBOM-Sicherheits-Plugin für DSH: Multi-Ökosystem-CycloneDX-1.6-SBOMs, SSRF-geschützte OSV-Scans, Copyleft-Lizenzprüfung und Lockfile-Integritätskontrolle**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Multi-Ökosystem-CycloneDX-1.6-SBOM**: Parst `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` und `go.sum` in standardkonformes CycloneDX-1.6-JSON samt PURLs, Integritäts-Hashes und Lockfile-SHA-256.
- **Offline-First & SSRF-geschützter OSV-Scan**: Nutzt standardmäßig `allowOnlineOsvQuery: false` mit Offline-Snapshots; bei Aktivierung laufen OSV-Batch-Abfragen hinter SSRF- und HTTPS-Prüfungen.
- **Copyleft- & Lizenz-Audit**: Prüft SPDX-Lizenzen auf starkes Copyleft (`GPL`, `AGPL`, `SSPL`, `EUPL`) sowie fehlende oder unbekannte Lizenzen.
- **Lockfile-Integrität & Nur-Lese-Standard**: Verifiziert exaktes Versions-Pinning und kryptografische Prüsummen bei `readOnly: true` ohne Änderungen an Lockfiles.

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-sbom
```

Starte direkt im Offline-Nur-Lese-Modus mit `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` und `sc_verify_lockfile`.

## Integrierte Werkzeuge

| Werkzeug | Zugriff | Zweck |
| --- | --- | --- |
| `sc_generate_sbom` | Nur-Lese | `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` und `go.sum` als CycloneDX-1.6-JSON-SBOM ausgeben. |
| `sc_scan_osv` | Nur-Lese / gesicherter Egress | Komponenten gegen Offline-Snapshots oder bei Aktivierung gegen SSRF-geschützte OSV-Endpunkte prüfen. |
| `sc_check_licenses` | Nur-Lese | SPDX-Lizenzen auf starkes Copyleft (`GPL`/`AGPL`/`SSPL`/`EUPL`) und unbekannte Lizenzen prüfen. |
| `sc_verify_lockfile` | Nur-Lese | Exaktes Versions-Pinning, Integritäts-Hashes und Supply-Chain-Regeln verifizieren. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Hält den Audit-Modus strikt schreibgeschützt, ohne Lockfiles oder Abhängigkeiten zu ändern. |
| `allowOnlineOsvQuery` | `boolean` | `false` | Nutzt standardmäßig Offline-Snapshots; bei `true` sind SSRF-geschützte OSV-Batch-Abfragen erlaubt. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell zurückgegebene Zusammenfassungen (G8). |

Vollständige Details findest du in [docs/configuration.md](docs/configuration.md).

## Ökosystem & Sicherheitsgrenze

- **Offline-First ohne Datenabfluss**: Überträgt Abhängigkeitslisten standardmäßig nie über das Netzwerk; optionale OSV-Abfragen erzwingen SSRF-Sperre und HTTPS-Prüfung.
- **Begrenzte Nur-Lese-Audits**: Zusammenfassungen bleiben innerhalb von `maxSummaryBytes` und ergänzen `dsh-iac` sowie `dsh-forge-git` vor Releases.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typecheck, Build, Unit-Tests, `G1–G8`-Gates und die 11-sprachige README-Synchronitätsprüfung aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
