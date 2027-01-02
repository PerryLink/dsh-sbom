<div align="center">

# dsh-sbom

**Plugin de sécurité de la chaîne d'approvisionnement et SBOM pour DSH : génération CycloneDX 1.6 multi-écosystème, analyse OSV avec garde SSRF, audit Copyleft et vérification d'intégrité des lockfiles**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **SBOM CycloneDX 1.6 multi-écosystème** : Analyse `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` et `go.sum` pour produire un JSON CycloneDX 1.6 avec PURL, empreintes d'intégrité et SHA-256 du lockfile.
- **Analyse OSV hors ligne par défaut avec garde SSRF** : Démarre avec `allowOnlineOsvQuery: false` sur des instantanés locaux ; une fois activé, interroge OSV par lots derrière des gardes SSRF et HTTPS.
- **Audit des licences Copyleft et inconnues** : Audite les licences SPDX pour signaler le Copyleft fort (`GPL`, `AGPL`, `SSPL`, `EUPL`) et les licences manquantes ou inconnues.
- **Intégrité des lockfiles et lecture seule** : Vérifie l'épinglage exact des versions et les empreintes cryptographiques tout en gardant `readOnly: true` sans modifier les fichiers de verrouillage.

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-sbom
```

Démarrez immédiatement hors ligne en lecture seule avec `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` et `sc_verify_lockfile`.

## Outils intégrés

| Outil | Accès | Rôle |
| --- | --- | --- |
| `sc_generate_sbom` | Lecture seule | Analyser `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` et `go.sum` en SBOM JSON CycloneDX 1.6. |
| `sc_scan_osv` | Lecture seule / sortie encadrée | Scanner les composants sur instantanés hors ligne ou via OSV protégé SSRF lorsque activé. |
| `sc_check_licenses` | Lecture seule | Auditer les licences SPDX pour Copyleft fort (`GPL`/`AGPL`/`SSPL`/`EUPL`) et licences inconnues. |
| `sc_verify_lockfile` | Lecture seule | Vérifier l'épinglage exact des versions, les empreintes d'intégrité et les garde-fous supply-chain. |

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | Maintient le mode d'audit strictement en lecture seule sans modifier les lockfiles. |
| `allowOnlineOsvQuery` | `boolean` | `false` | Utilise des instantanés hors ligne par défaut ; passez à `true` pour autoriser les requêtes OSV protégées SSRF. |
| `maxSummaryBytes` | `number` | `8192` | Budget maximal en octets pour les résumés renvoyés au modèle (G8). |

Voir [docs/configuration.md](docs/configuration.md) pour tous les détails.

## Écosystème et périmètre de sécurité

- **Hors ligne par défaut, zéro fuite** : Ne transmet jamais la liste des dépendances sur le réseau par défaut ; les requêtes OSV optionnelles imposent blocage SSRF et validation HTTPS.
- **Audits bornés en lecture seule** : Les résumés respectent `maxSummaryBytes` et s'associent à `dsh-iac` et `dsh-forge-git` avant chaque mise en production.

## Développement et licence

```bash
pnpm run check
```

Exécute le contrôle de types, la compilation, les tests unitaires, les portes `G1–G8` et la synchronisation des README en 11 langues. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
