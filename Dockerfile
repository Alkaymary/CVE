FROM node:20-bookworm-slim AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM node:20-bookworm-slim AS runtime

ARG HTTPX_VERSION=1.12.0
ARG TARGETARCH=amd64
# SHA-256 of httpx_1.12.0_linux_amd64.zip, from the project release checksums.
ARG HTTPX_SHA256_AMD64=9d8439e8b6c9aa7d1e2314817a392e00d5178da3af5652f7475f88868f418f76
# The Wappalyzer MV3 version the image expects. The Chrome Web Store always serves
# "current", so the build pins the version it verified and fails loudly when the
# store moves, instead of shipping a silently different engine.
ARG WAPPALYZER_VERSION=6.12.8

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    CHROME_PATH=/usr/bin/chromium \
    WAPPALYZER_EXTENSION_PATH=/opt/wappalyzer

RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium ca-certificates fonts-liberation fonts-noto-core \
  && rm -rf /var/lib/apt/lists/*

# Build-time download tools stay installed so each engine lives in its own
# cacheable layer: changing one does not refetch the other.
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl unzip \
  && rm -rf /var/lib/apt/lists/*

# httpx (MIT), pinned to a GitHub release and, on amd64, checksum-verified so a
# tampered or truncated download fails the build instead of shipping a bad engine.
RUN curl -fsSL -o /tmp/httpx.zip "https://github.com/projectdiscovery/httpx/releases/download/v${HTTPX_VERSION}/httpx_${HTTPX_VERSION}_linux_${TARGETARCH}.zip" \
  && if [ "$TARGETARCH" = "amd64" ]; then echo "${HTTPX_SHA256_AMD64}  /tmp/httpx.zip" | sha256sum -c -; fi \
  && unzip -q /tmp/httpx.zip -d /usr/local/bin httpx \
  && chmod +x /usr/local/bin/httpx \
  && rm -f /tmp/httpx.zip

# Wappalyzer MV3 from the official Chrome Web Store (proprietary freeware,
# fetched at build time; requires network access to clients2.google.com).
# The CRX header is stripped before unzipping because unzip cannot read a CRX
# container directly.
RUN curl -fsSL -o /tmp/wappalyzer.crx "https://clients2.google.com/service/update2/crx?response=redirect&prodversion=131.0&acceptformat=crx2,crx3&x=id%3Dgppongmhjkpfnbhagpmjfkannfbllamg%26uc" \
  && node -e "const fs=require('fs');const b=fs.readFileSync('/tmp/wappalyzer.crx');const i=b.indexOf(Buffer.from([0x50,0x4b,0x03,0x04]));if(i<0)throw new Error('Wappalyzer CRX zip header missing');fs.writeFileSync('/tmp/wappalyzer.zip',b.subarray(i));" \
  && mkdir -p /opt/wappalyzer \
  && unzip -q /tmp/wappalyzer.zip -d /opt/wappalyzer \
  && test -f /opt/wappalyzer/manifest.json \
  && node -e "const v=require('/opt/wappalyzer/manifest.json').version; if(v!=='${WAPPALYZER_VERSION}') throw new Error('Wappalyzer version changed: '+v+' (expected ${WAPPALYZER_VERSION})');" \
  && rm -f /tmp/wappalyzer.crx /tmp/wappalyzer.zip

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/public ./public
# Migrations run inside this container (ADR-0035), so the SQL travels with the image.
COPY scripts/migrate-*.sql scripts/migrations.json ./scripts/

EXPOSE 3000
# Readiness, not liveness: the container is only usable once the database answers,
# and the static page would return 200 even with the database down.
HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/main.js"]
