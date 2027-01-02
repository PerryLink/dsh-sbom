<div align="center">

# dsh-sbom

**Плагин безопасности цепочки поставок и SBOM для DSH: генерация CycloneDX 1.6 для разных экосистем, сканирование OSV с защитой SSRF, аудит Copyleft и проверка целостности lock-файлов**

> Создано для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Мультиэкосистемный CycloneDX 1.6 SBOM**: Разбирает `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` и `go.sum` в стандартный JSON CycloneDX 1.6 с PURL, хешами целостности и SHA-256 исходного lock-файла.
- **Офлайн по умолчанию и OSV-сканирование с защитой SSRF**: При `allowOnlineOsvQuery: false` использует локальные снимки уязвимостей; при включении выполняет пакетные запросы OSV через защиту SSRF и проверку HTTPS.
- **Аудит Copyleft и неизвестных лицензий**: Проверяет SPDX-лицензии компонентов на сильный Copyleft (`GPL`, `AGPL`, `SSPL`, `EUPL`) и отсутствие лицензии.
- **Целостность lock-файлов и режим только чтения**: Проверяет точное закрепление версий и криптографические хеши при `readOnly: true` без изменения lock-файлов.

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-sbom
```

Сразу начинайте работу в офлайн-режиме только для чтения с `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` и `sc_verify_lockfile`.

## Встроенные инструменты

| Инструмент | Доступ | Назначение |
| --- | --- | --- |
| `sc_generate_sbom` | Только чтение | Разбор `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` и `go.sum` в CycloneDX 1.6 JSON SBOM. |
| `sc_scan_osv` | Только чтение / контролируемый выход | Сканирование компонентов по офлайн-снимкам или через OSV с защитой SSRF при включении. |
| `sc_check_licenses` | Только чтение | Аудит SPDX-лицензий на сильный Copyleft (`GPL`/`AGPL`/`SSPL`/`EUPL`) и неизвестные лицензии. |
| `sc_verify_lockfile` | Только чтение | Проверка точного закрепления версий, криптографических хешей целостности и правил цепочки поставок. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Сохраняет строго read-only аудит без изменения lock-файлов и дерева зависимостей. |
| `allowOnlineOsvQuery` | `boolean` | `false` | По умолчанию используются офлайн-снимки; значение `true` разрешает пакетные запросы OSV с защитой SSRF. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки в байтах, возвращаемой модели (G8). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Офлайн по умолчанию без утечек**: По умолчанию не отправляет список зависимостей в сеть; при включении OSV-запросов действуют блокировка SSRF и проверка HTTPS.
- **Ограниченный read-only аудит**: Сводки укладываются в `maxSummaryBytes` и дополняют `dsh-iac` и `dsh-forge-git` в предрелизных проверках.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, модульные тесты, шлюзы `G1–G8` и синхронизацию README на 11 языках. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
