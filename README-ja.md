<div align="center">

# dsh-sbom

**DSH 向けソフトウェアサプライチェーン・SBOM セキュリティプラグイン：マルチエコシステム CycloneDX 1.6 SBOM 生成、SSRF 防御 OSV 脆弱性スキャン、Copyleft ライセンス監査、ロックファイル整合性検証**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特長

- **マルチエコシステム CycloneDX 1.6 SBOM**：`pnpm-lock.yaml`・`package-lock.json`・`Cargo.lock`・`poetry.lock`・`go.sum` を解析し、PURL・整合性ハッシュ・元ロックファイル SHA-256 を含む CycloneDX 1.6 JSON を生成。
- **オフライン優先＋SSRF 防御 OSV スキャン**：既定の `allowOnlineOsvQuery: false` ではオフライン脆弱性スナップショットと照合。有効化時は SSRF 防御と HTTPS 検証付きで OSV バッチ照会を実行。
- **Copyleft・不明ライセンス監査**：SPDX ライセンスを監査し、`GPL`・`AGPL`・`SSPL`・`EUPL` や未記載ライセンスのリスクを検出。
- **ロックファイル整合性検証と既定読み取り専用**：厳密なバージョン固定と暗号学的ダイジェストを検証し、`readOnly: true` によりロックファイルを変更しません。

## クイックスタート

DSH プロファイルにプラグインを追加します。

```bash
dsh plugin --profile <name> add dsh-sbom
```

オフライン読み取り専用モードで直ちに `sc_generate_sbom`、`sc_scan_osv`、`sc_check_licenses`、`sc_verify_lockfile` を実行できます。

## 組み込みツール

| ツール | アクセス権限 | 用途 |
| --- | --- | --- |
| `sc_generate_sbom` | 読み取り専用 | `pnpm-lock.yaml`・`package-lock.json`・`Cargo.lock`・`poetry.lock`・`go.sum` から CycloneDX 1.6 JSON SBOM を生成。 |
| `sc_scan_osv` | 読み取り専用 / 制御外向き | オフラインスナップショットまたは有効化時の SSRF 防御 OSV 照会で脆弱性をスキャン。 |
| `sc_check_licenses` | 読み取り専用 | `GPL`/`AGPL`/`SSPL`/`EUPL` などの強 Copyleft や不明 SPDX ライセンスを監査。 |
| `sc_verify_lockfile` | 読み取り専用 | ロックファイルの厳密バージョン固定と整合性ハッシュ網羅性を検証。 |

## 設定

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | ロックファイルや依存ツリーを変更しない読み取り専用監査モードを維持。 |
| `allowOnlineOsvQuery` | `boolean` | `false` | 既定でオフライン照合を使用。`true` にすると SSRF 防御付き OSV バッチ照会を許可。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返す要約の最大バイト上限（G8）。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **既定オフライン・ゼロ外部送信**：既定では依存一覧を外部送信せず、オンライン OSV 照会有効化時も SSRF 遮断と HTTPS 検証を強制します。
- **有界読み取り専用監査**：要約は `maxSummaryBytes` 以内に抑えられ、`dsh-iac` や `dsh-forge-git` と組み合わせてリリース前審査に利用できます。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、単体テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [LICENSE](LICENSE) を参照してください。
