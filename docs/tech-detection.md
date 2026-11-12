# Browser-based technology detection

`TechDetectService` runs every configured engine against the target and merges
the inventories by CPE identity:

1. **Wappalyzer** (bundled in the Docker image, v6.12.8): loads the actual
   Wappalyzer Manifest V3 extension in headless Chromium using `playwright-core`.
   Each scan has its own temporary persistent profile, so cookies and detection
   results are isolated between assets.
2. **httpx** (ProjectDiscovery): `httpx -tech-detect -json` (bundled in the
   Docker image) reports `tech` and `webserver` including versions.
3. **Built-in fingerprint detector**: runs only when both engines return nothing
   or fail, reading response headers, cookies, the generator meta tag, rendered
   HTML, scripts and links. Header signals are `certain`; markup signals are
   `tentative`.

When both engines are available they run concurrently; the merge keeps the best
version, the strongest confidence and an available icon for each technology. The
normal asset detection/redetection API remains the entry point.

## Setup

1. Install the project's dependencies: `npm install`.
2. Install the full Playwright Chromium browser: `npx playwright-core install chromium`.
3. Wappalyzer is already bundled in the Docker image at `/opt/wappalyzer`
   (compose sets `WAPPALYZER_EXTENSION_PATH=/opt/wappalyzer`). For local
   development, install Wappalyzer in Chrome or point `WAPPALYZER_EXTENSION_PATH`
   at an unpacked copy of the extension (tested with **6.12.8**). The configured
   directory must directly contain `manifest.json`. If no extension is found,
   httpx and then the built-in fingerprint engine run instead; detection is never
   silently skipped.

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

## Wappalyzer inside the Docker image

The runtime stage downloads the current Wappalyzer MV3 build from the official
Chrome Web Store, strips the CRX header, unpacks it to `/opt/wappalyzer`, and
verifies `manifest.json`. The build therefore needs network access to
`clients2.google.com`; the extension is fetched in its own layer so it is not
re-downloaded when only application code changes.

Wappalyzer is proprietary freeware. It is installed for runtime use on your own
deployment; redistributing the image outside your organisation may require a
Wappalyzer licence. httpx (MIT) and the built-in engine remain independent, so
detection keeps working if the extension is removed: point
`WAPPALYZER_EXTENSION_PATH` at a directory without `manifest.json` or delete
`/opt/wappalyzer`.

## httpx (browserless engine)

The Docker image installs [ProjectDiscovery httpx](https://github.com/projectdiscovery/httpx)
(v1.12.0) at `/usr/local/bin/httpx`. When available, the detector runs it
concurrently with Wappalyzer (if installed) and merges both inventories:

```bash
httpx -u <url> -tech-detect -json -silent -no-color -disable-update-check -timeout 30 -retries 1
```

The `tech` and `webserver` fields are merged with Wappalyzer's results and mapped
to the same `DetectedTech` shape and CPE identities as the extension path. For
local development, install httpx or set `HTTPX_PATH` to its binary; when it is
missing or fails, the built-in fingerprint engine runs instead. httpx uses
wappalyzergo fingerprints, so it covers far more products than the built-in rules
while remaining browserless.


## Results and completion

- With the extension, Wappalyzer observes response headers, cookies, rendered
  HTML, DOM, JavaScript, and resource requests, including redirects and delayed
  page initialization. Without it, the fingerprint engine observes the response
  headers, cookies, generator metadata, HTML, scripts and links.
- With the extension, the detector waits for Wappalyzer's signature database,
  navigates to the site, waits at least six seconds for its delayed content scan,
  and waits for a completed scan with results stable for two seconds. The default
  settling time is eight seconds; increase it for slow applications. The
  fingerprint engine waits up to three seconds after `domcontentloaded`.
- All reported technologies are returned, including analytics, CDNs, and other
  categories. CPE vendor/product identifiers are used for CVE matching, with
  explicit mappings for known products when Wappalyzer supplies no CPE.
  Other technologies are retained as `matchable: false`.
- Versions are recorded only when an engine exposes them; missing versions
  remain `null`. Confidence 100 maps to `certain`, lower confidence to `tentative`.
- The fingerprint engine reads a library version out of the asset path
  (`bootstrap@4.3.1/dist/css/bootstrap.min.css`, `bootstrap/4.3.1/...`,
  `bootstrap-4.3.1.min.js`). A bare `bootstrap.min.css` or a `?ver=` query
  parameter is not version evidence: it stays `null`, so its findings remain
  `possible` rather than becoming confirmed (ADR-0021).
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
