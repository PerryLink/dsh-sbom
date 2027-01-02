<div align="center">

# dsh-sbom

**DSH के लिए सॉफ़्टवेयर सप्लाई-चेन सुरक्षा प्लगइन: मल्टी-इकोसिस्टम CycloneDX 1.6 SBOM निर्माण, SSRF-सुरक्षित OSV भेद्यता स्कैनिंग, Copyleft लाइसेंस ऑडिट और लॉकफ़ाइल अखंडता सत्यापन**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-supply-chain-ops`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **मल्टी-इकोसिस्टम CycloneDX 1.6 SBOM**: `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock` और `go.sum` को पार्स कर PURL, अखंडता हैश और स्रोत लॉकफ़ाइल SHA-256 सहित CycloneDX 1.6 JSON बनाता है।
- **ऑफ़लाइन-प्रथम व SSRF-सुरक्षित OSV स्कैन**: डिफ़ॉल्ट `allowOnlineOsvQuery: false` पर ऑफ़लाइन एडवाइज़री स्नैपशॉट उपयोग करता है; सक्षम होने पर SSRF और HTTPS सुरक्षा के साथ OSV बैच क्वेरी चलाता है।
- **Copyleft व अज्ञात लाइसेंस ऑडिट**: घटक SPDX लाइसेंस जांच कर `GPL`, `AGPL`, `SSPL`, `EUPL` और अनुपस्थित लाइसेंस जोखिम चिह्नित करता है।
- **लॉकफ़ाइल अखंडता व रीड-ओनली डिफ़ॉल्ट**: सटीक संस्करण पिनिंग और क्रिप्टोग्राफ़िक हैश पूर्णता सत्यापित करता है तथा `readOnly: true` पर लॉकफ़ाइल नहीं बदलता।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-sbom
```

ऑफ़लाइन रीड-ओनली मोड में तुरंत `sc_generate_sbom`, `sc_scan_osv`, `sc_check_licenses` और `sc_verify_lockfile` चलाएँ।

## अंतर्निहित टूल

| टूल | एक्सेस | उद्देश्य |
| --- | --- | --- |
| `sc_generate_sbom` | रीड-ओनली | `pnpm-lock.yaml`, `package-lock.json`, `Cargo.lock`, `poetry.lock`, `go.sum` से CycloneDX 1.6 JSON SBOM बनाएँ। |
| `sc_scan_osv` | रीड-ओनली / नियंत्रित निकास | ऑफ़लाइन स्नैपशॉट या सक्षम होने पर SSRF-सुरक्षित OSV एंडपॉइंट से भेद्यता स्कैन करें। |
| `sc_check_licenses` | रीड-ओनली | मज़बूत Copyleft (`GPL`/`AGPL`/`SSPL`/`EUPL`) व अज्ञात SPDX लाइसेंस ऑडिट करें। |
| `sc_verify_lockfile` | रीड-ओनली | लॉकफ़ाइल में सटीक संस्करण पिनिंग और क्रिप्टोग्राफ़िक अखंडता हैश सत्यापित करें। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | `true` | लॉकफ़ाइल या डिपेंडेंसी ट्री बदले बिना ऑडिट मोड को रीड-ओनली रखें। |
| `allowOnlineOsvQuery` | `boolean` | `false` | डिफ़ॉल्ट रूप से ऑफ़लाइन स्नैपशॉट उपयोग करें; SSRF-सुरक्षित OSV बैच क्वेरी के लिए `true` सेट करें। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए गए सारांश के लिए अधिकतम बाइट बजट (G8)। |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **ऑफ़लाइन-प्रथम शून्य निकास**: डिफ़ॉल्ट रूप से डिपेंडेंसी सूची नेटवर्क पर नहीं भेजता; वैकल्पिक OSV क्वेरी में भी SSRF ब्लॉकिंग और HTTPS सत्यापन अनिवार्य है।
- **सीमित रीड-ओनली ऑडिट**: सारांश `maxSummaryBytes` के भीतर रहता है और प्री-रिलीज़ समीक्षा में `dsh-iac` व `dsh-forge-git` के साथ सहजता से जुड़ता है।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जांच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) और [LICENSE](LICENSE) देखें।
