# dsh-sbom 市场实拍分镜草案（1440×900）

> 遵循零占位图红线：本文件仅用于规划实拍素材，在真实 `1440×900` 脱敏 PNG 落盘前，不在 11 语 README 中嵌入 `<img>` 标签。

## 计划拍摄 3 图清单（目标目录：`C:\dshcap\dsh-sbom\`）

1. **`01-cyclonedx-sbom.png`（主图：多锁文件 CycloneDX 1.6 SBOM 生成）**
   - 场景：对合成演示项目运行 `sc_generate_sbom`，展示组件总数、PURL 清单与源锁文件 SHA-256 摘要。
   - 脱敏检查：仅使用公开开源演示依赖，不含内部私有包名或私有 Registry 地址。
2. **`02-osv-and-license-audit.png`（OSV 漏洞扫描与 Copyleft 许可证核查）**
   - 场景：展示 `sc_scan_osv` 离线命中结果与 `sc_check_licenses` 标出的 GPL/AGPL 及未知许可证告警表。
   - 脱敏检查：确认无内部仓库路径或用户名泄露。
3. **`03-lockfile-integrity.png`（锁文件完整性红线校验）**
   - 场景：展示 `sc_verify_lockfile` 对版本精确锁定与完整性哈希缺失项的逐条审计输出。
   - 脱敏检查：使用相对工作区路径展示。

## 本机采集与验收备忘

- 输出目录：`C:\dshcap\dsh-sbom\`，分辨率固定 `1440×900` PNG。
- 实拍并人工核验无敏感信息后，再统一回填至仓库 `docs/assets/` 及 11 语 README。
