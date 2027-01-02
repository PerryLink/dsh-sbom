<div align="center">

# dsh-sbom

**面向 DSH 的软件供应链与 SBOM 安全治理插件：多生态 CycloneDX 1.6 SBOM 生成、SSRF 防护 OSV 漏洞扫描、Copyleft 许可证核查与锁文件完整性校验**

> 适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **多生态 CycloneDX 1.6 SBOM 生成**：直接解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 与 `go.sum`，生成包含 PURL、完整性哈希与源锁文件 SHA-256 的标准 JSON SBOM。
- **离线优先 + SSRF 防护 OSV 漏洞扫描**：默认 `allowOnlineOsvQuery: false` 使用离线漏洞快照；显式启用在线查询后，经 SSRF 守卫与 HTTPS 校验批量查询外部 OSV 端点。
- **Copyleft 与未知许可证合规审查**：核查依赖组件的 SPDX 许可证，识别 `GPL` / `AGPL` / `SSPL` / `EUPL` 等强传染 Copyleft 及缺失许可证风险。
- **锁文件完整性校验与默认只读**：校验依赖精确版本锁定与加密摘要完整性，默认 `readOnly: true`，不改写任何锁文件或依赖树。

## 快速开始

将插件安装到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-sbom
```

安装后即可在离线只读模式下调用 `sc_generate_sbom`、`sc_scan_osv`、`sc_check_licenses` 与 `sc_verify_lockfile`。

## 内置工具

| 工具 | 访问权限 | 用途 |
| --- | --- | --- |
| `sc_generate_sbom` | 只读 | 解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock`、`go.sum` 生成 CycloneDX 1.6 JSON SBOM。 |
| `sc_scan_osv` | 只读 / 受控外联 | 使用离线漏洞快照或（开启后）带 SSRF 防护的 OSV 接口扫描依赖漏洞。 |
| `sc_check_licenses` | 只读 | 审计依赖组件 SPDX 许可证，识别 `GPL`/`AGPL`/`SSPL`/`EUPL` 与缺失许可证风险。 |
| `sc_verify_lockfile` | 只读 | 校验锁文件精确版本锁定、加密完整性摘要与供应链安全红线。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | 保持只读审计模式，不修改锁文件或依赖树。 |
| `allowOnlineOsvQuery` | `boolean` | `false` | 默认离线匹配漏洞快照；设为 `true` 后允许经 SSRF 守卫调用 OSV 批量查询。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回给模型的摘要最大字节预算（G8）。 |

完整配置与策略细节见 [docs/configuration.md](docs/configuration.md)。

## 生态集成与安全边界

- **默认离线零外发**：默认不联网上传依赖清单；开启在线 OSV 查询时仍强制执行 SSRF 阻断与 HTTPS 校验。
- **有界只读审计**：所有摘要受 `maxSummaryBytes` 控制，适合在发布前或 CI 门禁中配合 `dsh-iac`、`dsh-forge-git` 联用。

## 开发与许可

```bash
pnpm run check
```

运行类型检查、构建、单元测试、`G1–G8` 安全门禁及 11 语 README 同步校验。市场介绍见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可条款见 [LICENSE](LICENSE)。
