<div align="center">

# dsh-sbom

**DSH용 소프트웨어 공급망·SBOM 보안 거버넌스 플러그인: 다중 생태계 CycloneDX 1.6 SBOM 생성, SSRF 방어 OSV 취약점 스캔, Copyleft 라이선스 감사 및 락파일 무결성 검증**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 기능

- **다중 생태계 CycloneDX 1.6 SBOM 생성**: `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, `go.sum`을 파싱해 PURL, 무결성 해시, 원본 락파일 SHA-256이 포함된 CycloneDX 1.6 JSON을 생성합니다.
- **오프라인 우선 및 SSRF 방어 OSV 스캔**: 기본값 `allowOnlineOsvQuery: false`로 오프라인 취약점 스냅샷을 조회하며, 활성화 시 SSRF 가드와 HTTPS 검증을 거쳐 OSV 일괄 조회를 수행합니다.
- **Copyleft 및 미지정 라이선스 감사**: 구성 요소의 SPDX 라이선스를 점검해 `GPL`, `AGPL`, `SSPL`, `EUPL` 등 강한 Copyleft 및 누락 라이선스 위험을 식별합니다.
- **락파일 무결성 검증 및 기본 읽기 전용**: 정확한 버전 고정과 암호화 해시 완전성을 검증하며 `readOnly: true`로 락파일을 수정하지 않습니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-sbom
```

오프라인 읽기 전용 모드에서 즉시 `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses`, `sc_verify_lockfile`을 실행할 수 있습니다.

## 내장 도구

| 도구 | 접근 권한 | 용도 |
| --- | --- | --- |
| `sc_generate_sbom` | 읽기 전용 | `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, `go.sum`에서 CycloneDX 1.6 JSON SBOM 생성. |
| `sc_scan_osv` | 읽기 전용 / 제어된 외부 통신 | 오프라인 스냅샷 또는 활성화 시 SSRF 방어 OSV 엔드포인트로 취약점 스캔. |
| `sc_check_licenses` | 읽기 전용 | 강한 Copyleft(`GPL`/`AGPL`/`SSPL`/`EUPL`) 및 미지정 SPDX 라이선스 감사. |
| `sc_verify_lockfile` | 읽기 전용 | 락파일의 정확한 버전 고정, 암호화 무결성 해시 및 공급망 안전선 검증. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | 락파일이나 의존성 트리를 수정하지 않는 읽기 전용 감사 모드 유지. |
| `allowOnlineOsvQuery` | `boolean` | `false` | 기본 오프라인 취약점 스냅샷 사용; `true` 설정 시 SSRF 방어 OSV 일괄 조회 허용. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환하는 요약의 최대 바이트 예산(G8). |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 및 보안 경계

- **오프라인 우선·무단 외부 전송 차단**: 기본적으로 의존성 목록을 외부 전송하지 않으며, 온라인 OSV 조회 시에도 SSRF 차단과 HTTPS 검증을 강제합니다.
- **제한된 읽기 전용 감사**: 요약은 `maxSummaryBytes` 이내로 유지되며 배포 전 검토에서 `dsh-iac`, `dsh-forge-git`와 함께 활용할 수 있습니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md) 및 [LICENSE](LICENSE)를 참고하세요.
