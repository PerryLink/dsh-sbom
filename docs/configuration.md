# dsh-sbom 配置与工具参考

本文件收录 `dsh-sbom`（Cordis Row ID：`perrylink-supply-chain-ops`）的完整配置项、安全边界与 4 个工具说明。

## 插件配置（`cordis.patch.yml`）

```yaml
plugins:
  - id: perrylink-supply-chain-ops
    name: dsh-sbom
    config:
      readOnly: true
      allowOnlineOsvQuery: false
      maxSummaryBytes: 8192
```

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `readOnly` | `boolean` | `true` | 保持只读审计模式，不修改锁文件或依赖树。 |
| `allowOnlineOsvQuery` | `boolean` | `false` | 默认离线使用本地漏洞快照；设为 `true` 后允许经 SSRF 守卫与 HTTPS 校验调用外部 OSV 批量查询端点。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限（G8）。 |

## 工具清单（4 个）

| 工具名 | 访问权限 | 说明 |
| :--- | :--- | :--- |
| `sc_generate_sbom` | 只读 | 解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 与 `go.sum`，生成标准 CycloneDX 1.6 JSON SBOM（含 PURL、完整性哈希与源锁文件 SHA-256）。 |
| `sc_scan_osv` | 只读 / 受控外联 | 对依赖组件执行离线漏洞快照匹配，或在启用 `allowOnlineOsvQuery` 时经 SSRF 守卫调用 OSV 批量查询。 |
| `sc_check_licenses` | 只读 | 检查 `GPL`/`AGPL`/`SSPL`/`EUPL` 强传染 Copyleft 与未知/缺失 SPDX 许可证冲突。 |
| `sc_verify_lockfile` | 只读 | 校验锁文件精确版本锁定与加密完整性摘要哈希。 |
