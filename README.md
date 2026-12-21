# dsh-sbom

PerryLink DSH 软件供应链安全与 SBOM 合规治理插件（`row.id: perrylink-supply-chain-ops`）。

## 能力边界与核心特性

- **多生态锁文件解析与 CycloneDX 1.6 SBOM**：原生解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 与 `go.sum`，输出标准 CycloneDX 1.6 JSON SBOM（含 PURL、完整性哈希与源锁文件 SHA-256）。
- **OSV 漏洞扫描（离线优先 + SSRF 防护）**：支持离线漏洞快照匹配或经 SSRF 守卫校验的外部 OSV 批量查询端点。
- **许可证合规与锁文件门禁**：识别 `GPL`/`AGPL`/`SSPL`/`EUPL` 强传染 Copyleft 与缺失 SPDX 许可证，校验精确版本锁定与完整性摘要哈希，可直接作为 PerryLink 插件发布前门禁。

## 安全模型（G1–G8）

- **G5 只读与 SSRF 拦截**：默认离线只读；对外部 OSV 端点强制 HTTPS 并拦截内网 IP、`169.254.169.254` 及 IPv4-mapped IPv6（`[::ffff:127.0.0.1]`），同时在 `tools/pre-execute` 钩子二次兜底。
- **G6 零明文凭证**：不接触也不回显任何认证凭据。
- **G7 Windows 一等公民**：文件读取采用 `realpath` 防目录穿越校验，严禁 `.pathname` 误用。
- **G8 上下文预算**：共注册 4 个工具，返回摘要严格限制在 `<= 8 KB`。

## 工具清单

| 工具名 | 权限 | 说明 |
| :--- | :---: | :--- |
| `sc_generate_sbom` | 只读 | 解析多生态锁文件并生成标准 CycloneDX 1.6 JSON SBOM |
| `sc_scan_osv` | 只读/受控外联 | 对依赖组件执行离线或 SSRF 护栏保护的 OSV 漏洞匹配 |
| `sc_check_licenses` | 只读 | 检查 Copyleft（GPL/AGPL/SSPL）与未知许可证合规冲突 |
| `sc_verify_lockfile` | 只读 | 校验锁文件精确版本锁定与加密哈希完整性 |

## 快速开始

```bash
pnpm run check
```
