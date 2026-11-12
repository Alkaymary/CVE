#!/usr/bin/env node
/* CVEM health check — one command for cron, CI or a monitor.
   Usage: node scripts/healthcheck.mjs [url]
   Default URL: $CVEM_HEALTH_URL or http://127.0.0.1:3100/api/health/ready

   Uses node:http(s) with agent:false rather than fetch: the socket closes when
   the response ends, so the process exits on its own (a forced process.exit()
   while a keep-alive socket is closing trips a libuv assertion on Windows). */
import http from 'node:http';
import https from 'node:https';

const url = process.argv[2] || process.env.CVEM_HEALTH_URL || 'http://127.0.0.1:3100/api/health/ready';
const TIMEOUT_MS = 5000;

let target;
try {
  target = new URL(url);
} catch {
  console.error(`FAIL invalid url ${url}`);
  process.exitCode = 1;
  process.exit();
}

const client = target.protocol === 'https:' ? https : http;
const req = client.request(
  target,
  { method: 'GET', headers: { Accept: 'application/json' }, agent: false, timeout: TIMEOUT_MS },
  (res) => {
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => { if (body.length < 4000) body += chunk; });
    res.on('end', () => {
      const ok = res.statusCode !== undefined && res.statusCode >= 200 && res.statusCode < 300;
      if (ok) {
        console.log(`OK ${res.statusCode} ${url}`);
        try { console.log(JSON.stringify(JSON.parse(body))); } catch { console.log(body.slice(0, 500)); }
        process.exitCode = 0;
      } else {
        console.error(`FAIL ${res.statusCode} ${url}`);
        console.error(body.slice(0, 500));
        process.exitCode = 1;
      }
    });
  },
);

req.on('timeout', () => {
  req.destroy();
  console.error(`FAIL timeout ${url}`);
  process.exitCode = 1;
});
req.on('error', (error) => {
  console.error(`FAIL ${error.message} ${url}`);
  process.exitCode = 1;
});
req.end();
