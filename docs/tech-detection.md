# Browser-based technology detection

`TechDetectService` loads the actual Wappalyzer Manifest V3 extension in headless
Chromium using `playwright-core`. Each scan has its own temporary persistent
profile, so cookies and detection results are isolated between assets. The normal
asset detection/redetection API remains the entry point.

## Setup

1. Install the project's dependencies: `npm install`.
2. Install the full Playwright Chromium browser: `npx playwright-core install chromium`.
3. Install Wappalyzer in Chrome, or provide an unpacked copy of the extension
   (tested with version **6.12.7**) via `WAPPALYZER_EXTENSION_PATH`.
   The configured directory must directly contain `manifest.json`.

With no extension path configured, the detector searches Chrome's installed
extensions in the local user's profiles on Windows, macOS and Linux, preferring
the latest installed version within each profile. It loads that extension in a
separate temporary browser profile; it does not automate your personal Chrome session.

```dotenv
WAPPALYZER_EXTENSION_PATH=C:\path\to\wappalyzer\6.12.7_0
TECH_DETECTION_TIMEOUT_MS=45000
TECH_DETECTION_SETTLE_MS=8000
```

Leave `CHROME_PATH` empty to use Playwright's Chromium. If overriding it, use an
extension-capable Chromium/Chrome for Testing binary. Recent branded Chrome and
Edge releases removed the flags required to side-load extensions.

## Results and completion

- Wappalyzer observes response headers, cookies, rendered HTML, DOM, JavaScript,
  and resource requests, including redirects and delayed page initialization.
- The detector waits for Wappalyzer's signature database, navigates to the site,
  waits at least six seconds for its delayed content scan, and waits for a
  completed scan with results stable for two seconds. The default settling time
  is eight seconds; increase it for slow applications.
- All reported technologies are returned, including analytics, CDNs, and other
  categories. CPE vendor/product identifiers are used for CVE matching, with
  explicit mappings for known products when Wappalyzer supplies no CPE.
  Other technologies are retained as `matchable: false`.
- Versions are recorded only when Wappalyzer exposes them; missing versions
  remain `null`. Confidence 100 maps to `certain`, lower confidence to `tentative`.
- Browser, extension, navigation, and timeout failures throw rather than reporting
  an empty successful inventory. Wappalyzer telemetry is disabled in the temporary profile.

Detection reports the **externally observable stack**. It cannot guarantee discovery
of hidden backend services, databases or undisclosed versions. This is a page scan,
not a crawl of every route. The background bridge targets Wappalyzer 6.12+ MV3's
`Driver.getDetections(true)` completion API; incompatible extensions report an error.

## Verification

```cmd
npm run typecheck
npm run build
npm test
set RUN_WAPPALYZER_INTEGRATION=1&& node --require ts-node/register/transpile-only --test src/modules/tech-detection/tech-detect.service.spec.ts
```

The opt-in integration test launches the real extension against a local fixture
and verifies server headers, WordPress metadata, redirects, and a delayed jQuery
runtime version. It requires the browser and extension from the setup above.
