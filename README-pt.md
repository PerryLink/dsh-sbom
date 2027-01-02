<div align="center">

# dsh-sbom

**Plugin de segurança da cadeia de suprimentos e SBOM para DSH: geração CycloneDX 1.6 multiecossistema, varredura OSV com proteção SSRF, auditoria Copyleft e verificação de lockfiles**

> Feito para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **SBOM CycloneDX 1.6 multiecossistema**: Analisa `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` e `go.sum` gerando JSON CycloneDX 1.6 com PURLs, hashes de integridade e SHA-256 do lockfile.
- **Varredura OSV offline por padrão com proteção SSRF**: Inicia com `allowOnlineOsvQuery: false` usando snapshots offline; ao habilitar, executa consultas em lote OSV com guardas SSRF e HTTPS.
- **Auditoria de licenças Copyleft e desconhecidas**: Audita licenças SPDX para sinalizar Copyleft forte (`GPL`, `AGPL`, `SSPL`, `EUPL`) e licenças ausentes ou desconhecidas.
- **Integridade de lockfile e padrão somente leitura**: Verifica fixação exata de versões e hashes criptográficos mantendo `readOnly: true` sem alterar lockfiles.

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-sbom
```

Comece em modo offline somente leitura com `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` e `sc_verify_lockfile`.

## Ferramentas integradas

| Ferramenta | Acesso | Finalidade |
| --- | --- | --- |
| `sc_generate_sbom` | Somente leitura | Analisar `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` e `go.sum` em um SBOM CycloneDX 1.6 JSON. |
| `sc_scan_osv` | Somente leitura / saída controlada | Escanear componentes contra snapshots offline ou endpoints OSV protegidos contra SSRF quando habilitado. |
| `sc_check_licenses` | Somente leitura | Auditar licenças SPDX quanto a Copyleft forte (`GPL`/`AGPL`/`SSPL`/`EUPL`) e licenças desconhecidas. |
| `sc_verify_lockfile` | Somente leitura | Verificar fixação exata de versões, integridade criptográfica e diretrizes de cadeia de suprimentos. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Mantém o modo de auditoria estritamente somente leitura sem modificar lockfiles. |
| `allowOnlineOsvQuery` | `boolean` | `false` | Usa snapshots offline por padrão; defina `true` para permitir consultas em lote OSV com guarda SSRF. |
| `maxSummaryBytes` | `number` | `8192` | Orçamento máximo em bytes para resumos retornados ao modelo (G8). |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Offline por padrão, zero saída não autorizada**: Nunca envia listas de dependências pela rede por padrão; consultas OSV opcionais impõem bloqueio SSRF e HTTPS.
- **Auditorias limitadas somente leitura**: Resumos respeitam `maxSummaryBytes` e se integram a `dsh-iac` e `dsh-forge-git` em revisões pré-lançamento.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa typecheck, build, testes unitários, gates `G1–G8` e verificação sincronizada dos READMEs em 11 idiomas. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
