<div align="center">

# dsh-sbom

**面向 DSH 的軟體供應鏈與 SBOM 安全治理外掛：多生態 CycloneDX 1.6 SBOM 產生、SSRF 防護 OSV 漏洞掃描、Copyleft 授權核查與鎖定檔完整性校驗**

> 適配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **多生態 CycloneDX 1.6 SBOM 產生**：直接解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock` 與 `go.sum`，產生包含 PURL、完整性雜湊與來源鎖定檔 SHA-256 的標準 JSON SBOM。
- **離線優先 + SSRF 防護 OSV 漏洞掃描**：預設 `allowOnlineOsvQuery: false` 使用離線漏洞快照；顯式開啟線上查詢後，經 SSRF 守衛與 HTTPS 校驗批次查詢外部 OSV 端點。
- **Copyleft 與未知授權合規審查**：核查依賴元件 SPDX 授權，識別 `GPL` / `AGPL` / `SSPL` / `EUPL` 等強傳染 Copyleft 與缺失授權風險。
- **鎖定檔完整性校驗與預設唯讀**：校驗精確版本鎖定與加密摘要完整性，預設 `readOnly: true`，不改寫任何鎖定檔或依賴樹。

## 快速開始

將外掛安裝到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-sbom
```

安裝後即可在離線唯讀模式下呼叫 `sc_generate_sbom`、`sc_scan_osv`、`sc_check_licenses` 與 `sc_verify_lockfile`。

## 內建工具

| 工具 | 存取權限 | 用途 |
| --- | --- | --- |
| `sc_generate_sbom` | 唯讀 | 解析 `pnpm-lock.yaml`、`package-lock.json`、`Cargo.lock`、`poetry.lock`、`go.sum` 產生 CycloneDX 1.6 JSON SBOM。 |
| `sc_scan_osv` | 唯讀 / 受控外聯 | 使用離線漏洞快照或（開啟後）帶 SSRF 防護的 OSV 介面掃描依賴漏洞。 |
| `sc_check_licenses` | 唯讀 | 稽核依賴元件 SPDX 授權，識別 `GPL`/`AGPL`/`SSPL`/`EUPL` 與缺失授權風險。 |
| `sc_verify_lockfile` | 唯讀 | 校驗鎖定檔精確版本鎖定、加密完整性摘要與供應鏈安全紅線。 |

## 配置說明

| 鍵 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | 維持唯讀稽核模式，不修改鎖定檔或依賴樹。 |
| `allowOnlineOsvQuery` | `boolean` | `false` | 預設離線比對漏洞快照；設為 `true` 後允許經 SSRF 守衛呼叫 OSV 批次查詢。 |
| `maxSummaryBytes` | `number` | `8192` | 單次工具回傳給模型的摘要最大位元組預算（G8）。 |

完整設定與策略細節見 [docs/configuration.md](docs/configuration.md)。

## 生態整合與安全邊界

- **預設離線零外發**：預設不連網上傳依賴清單；開啟線上 OSV 查詢時仍強制執行 SSRF 阻斷與 HTTPS 校驗。
- **有界唯讀稽核**：所有摘要受 `maxSummaryBytes` 控制，適合在發佈前配合 `dsh-iac`、`dsh-forge-git` 聯用。

## 開發與授權

```bash
pnpm run check
```

執行型別檢查、建置、單元測試、`G1–G8` 安全門禁及 11 語 README 同步檢核。市場介紹見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
