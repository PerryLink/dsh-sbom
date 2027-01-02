<div align="center">

# dsh-sbom

**Complemento de seguridad de cadena de suministro y SBOM para DSH: generación CycloneDX 1.6 multiecosistema, escaneo OSV con guardia SSRF, auditoría Copyleft y verificación de lockfiles**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **SBOM CycloneDX 1.6 multiecosistema**: Analiza `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` y `go.sum` para emitir JSON CycloneDX 1.6 con PURL, hashes de integridad y SHA-256 del lockfile.
- **Escaneo OSV offline por defecto y con guardia SSRF**: Inicia con `allowOnlineOsvQuery: false` usando instantáneas offline; al habilitarlo, consulta lotes OSV tras guardias SSRF y validación HTTPS.
- **Auditoría de licencias Copyleft y desconocidas**: Revisa licencias SPDX para detectar Copyleft fuerte (`GPL`, `AGPL`, `SSPL`, `EUPL`) y licencias faltantes o desconocidas.
- **Integridad de lockfile y solo lectura**: Verifica fijación exacta de versiones y hashes criptográficos manteniendo `readOnly: true` sin modificar archivos de bloqueo.

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-sbom
```

Comienza en modo offline de solo lectura con `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` y `sc_verify_lockfile`.

## Herramientas integradas

| Herramienta | Acceso | Propósito |
| --- | --- | --- |
| `sc_generate_sbom` | Solo lectura | Analizar `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` y `go.sum` en un SBOM CycloneDX 1.6 JSON. |
| `sc_scan_osv` | Solo lectura / salida controlada | Escanear componentes contra instantáneas offline o endpoints OSV con protección SSRF si está habilitado. |
| `sc_check_licenses` | Solo lectura | Auditar licencias SPDX en busca de Copyleft fuerte (`GPL`/`AGPL`/`SSPL`/`EUPL`) y licencias desconocidas. |
| `sc_verify_lockfile` | Solo lectura | Verificar fijación exacta de versiones, hashes de integridad criptográfica y líneas rojas de suministro. |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Mantiene el modo de auditoría estrictamente en solo lectura sin alterar lockfiles. |
| `allowOnlineOsvQuery` | `boolean` | `false` | Usa instantáneas offline por defecto; actívalo (`true`) para consultas por lotes OSV con guardia SSRF. |
| `maxSummaryBytes` | `number` | `8192` | Presupuesto máximo en bytes para resúmenes devueltos al modelo (G8). |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y límites de seguridad

- **Offline por defecto sin fuga de dependencias**: No envía listas de dependencias a la red por defecto; las consultas OSV opcionales exigen bloqueo SSRF y HTTPS.
- **Auditorías acotadas de solo lectura**: Los resúmenes respetan `maxSummaryBytes` y se combinan con `dsh-iac` y `dsh-forge-git` en revisiones previas al lanzamiento.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta typecheck, compilación, pruebas unitarias, compuertas `G1–G8` y verificación sincronizada de README en 11 idiomas. Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
