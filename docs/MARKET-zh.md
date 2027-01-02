# dsh-sbom — 软件供应链与 SBOM 安全治理

## 为什么需要它

发布或引入项目依赖前，缺乏标准 SBOM、难以排查已知漏洞、忽略强传染 Copyleft 许可证（如 GPL/AGPL/SSPL）或未锁死依赖哈希，都可能引发供应链安全与法务合规风险。`dsh-sbom` 以默认离线只读方式解析多语言锁文件，生成标准 CycloneDX 1.6 SBOM，并提供受控 OSV 漏洞扫描、许可证合规检查与锁文件完整性校验。

## 核心能力

- **多生态 CycloneDX 1.6 SBOM 生成（`sc_generate_sbom`）**：直接解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 与 `go.sum`，生成包含 PURL、完整性哈希与源锁文件 SHA-256 的标准 JSON SBOM。
- **离线优先 + SSRF 防护 OSV 漏洞扫描（`sc_scan_osv`）**：默认离线匹配本地漏洞快照；显式开启 `allowOnlineOsvQuery: true` 后，经 SSRF 守卫与 HTTPS 校验批量查询外部 OSV 端点。
- **Copyleft 与未知许可证审查（`sc_check_licenses`）**：审计依赖组件 SPDX 许可证，标出 `GPL` / `AGPL` / `SSPL` / `EUPL` 等强传染风险及缺失许可证组件。
- **锁文件完整性校验（`sc_verify_lockfile`）**：核查依赖版本精确锁定与加密摘要完整性，守住供应链安全红线。

## 安全与边界

- **默认离线只读**：默认 `readOnly: true` 且 `allowOnlineOsvQuery: false`，不修改任何锁文件或依赖树，也不未经许可外发依赖清单。
- **有界摘要输出**：工具返回受 `maxSummaryBytes`（默认 `8192` 字节）约束（G8）。
- **兼容范围**：适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` 与 Node `^24.22.3 || >=26.13.1`。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-sbom
```

更多配置细节见 [docs/configuration.md](configuration.md)。
