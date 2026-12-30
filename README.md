# dsh-sbom

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 多生态 CycloneDX 1.6 SBOM、OSV 扫描与许可证合规门禁插件
<!-- /automd:compat -->

## 简介

`dsh-sbom`是面向软件供应链安全与 SBOM 合规治理的 DeepSeek Harness 只读优先插件。插件原生解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 与 `go.sum`，输出标准 CycloneDX 1.6 JSON SBOM，支持离线优先且受 SSRF 护栏保护的 OSV 漏洞扫描、强传染 Copyleft 许可证冲突检查及锁文件完整性门禁。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <profile> add dsh-sbom
```

2. 在 Profile 中挂载 `cordis.patch.yml`（默认离线只读）：

```yaml
plugins:
  - id: perrylink-supply-chain-ops
    name: dsh-sbom
    config:
      readOnly: true
      allowOnlineOsvQuery: false
      maxSummaryBytes: 8192
```

3. 在会话中发一条只读验活指令（例如：“用 `sc_generate_sbom` 解析当前目录的 `pnpm-lock.yaml`，并检查强传染许可证冲突和锁文件完整性”），再按需运行 `sc_scan_osv` 完成供应链体检。

> **离线默认提示**：`allowOnlineOsvQuery` 默认为 `false`（纯离线运行，不发起外网请求）；仅在显式改为 `true` 后才通过 SSRF 护栏查询在线 OSV 漏洞库。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多生态 CycloneDX 1.6 SBOM（`sc_generate_sbom`）**：原生解析 pnpm、npm、Cargo、Poetry 与 Go 锁文件，生成含 PURL、组件完整性哈希与源锁文件 SHA-256 的 CycloneDX 1.6 JSON。
- **离线优先 + SSRF 防护的 OSV 扫描（`sc_scan_osv`）**：默认仅使用离线漏洞快照；开启 `allowOnlineOsvQuery: true` 后，外部 OSV 端点强制 HTTPS 并拦截内网 IP、`169.254.169.254` 与 `[::ffff:127.0.0.1]`。
- **强传染许可证合规检查（`sc_check_licenses`）**：识别 `GPL`、`AGPL`、`SSPL`、`EUPL` 与缺失/未知 SPDX 许可证，便于商业发行前排查合规风险。
- **锁文件精确锁定门禁（`sc_verify_lockfile`）**：核验精确版本锁定与完整性摘要哈希，可直接作为 PerryLink 插件发布前门禁。

## 工作原理

1. 经 `realpath` 防目录穿越校验读取目标锁文件，解析依赖节点与完整性摘要，生成标准 CycloneDX 1.6 SBOM。
2. 对解析结果运行许可证规则、锁文件完整性校验与离线/受控 OSV 匹配。
3. 将受 `maxSummaryBytes` 约束的结构化风险摘要返回调用方。

## 命令、工具与界面

插件注册 4 个只读工具，无独立 Web UI 或 CLI 子命令：

| 工具名 | 权限 | 用途 |
| :--- | :--- | :--- |
| `sc_generate_sbom` | 只读 | 解析多生态锁文件并生成标准 CycloneDX 1.6 JSON SBOM |
| `sc_scan_osv` | 只读 / 受控外联 | 对依赖组件执行离线或 SSRF 护栏保护的 OSV 漏洞匹配 |
| `sc_check_licenses` | 只读 | 检查 Copyleft（GPL/AGPL/SSPL/EUPL）与未知许可证冲突 |
| `sc_verify_lockfile` | 只读 | 校验锁文件精确版本锁定与加密哈希完整性 |

## 配置

常用配置项：`readOnly`（默认 `true`）、`allowOnlineOsvQuery`（默认 `false`）、`maxSummaryBytes`（默认 `8192`）。

完整配置与工具参考见 [配置与工具参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **声明权限**：`fs:workspace-readonly`、`net:osv-guarded`。
- **G5 默认离线与 SSRF 拦截**：默认 `allowOnlineOsvQuery: false` 零外联；开启在线 OSV 时在 Handler 与 `tools/pre-execute` 双层拦截非 HTTPS、内网 CIDR、云元数据地址与 IPv4-mapped IPv6。
- **G6 零明文凭据**：不读取也不回显任何认证凭据；所有文件读取均经 `realpath` 防穿越校验（G7）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **构建内网插件发布门禁**：先通过 `dsh-sbom` 核验所有仓库锁文件与许可证，再调用 `dsh-policylens` 的 `dsh-mirror-index` 生成企业离线 Format 1 镜像。
- **结合云原生变更评审**：与 `dsh-iac` 联动，在同一 PR 中同步检查基础设施变更与软件供应链风险。

## FAQ

**离线内网环境能否使用 `sc_scan_osv`？**
可以。保持默认 `allowOnlineOsvQuery: false` 即可针对本地漏洞快照完成离线匹配，不发起任何外网请求。

**为什么 `sc_check_licenses` 会标记缺失 SPDX 标识的依赖？**
未声明标准 SPDX 许可证的依赖在商业或政企合规审查中存在权利归属不明风险，因此工具将其与强传染 Copyleft 一并提示人工复核。

## 生态与互操作

`dsh-sbom` 属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，与 `dsh-policylens`、`dsh-iac`、`dsh-ops-pilot` 原生协同。

## 开发与许可证

本地全量验证（类型检查、单元测试与 G1–G8 静态门禁）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
