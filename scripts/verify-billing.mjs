#!/usr/bin/env node
/* Smoke-test the billing console API end to end.
   Uses the console admin credentials from .env; never prints them.
   Usage: node scripts/verify-billing.mjs [baseUrl] */
import { readFileSync } from 'node:fs';

const base = process.argv[2] || process.env.CVEM_API || 'http://127.0.0.1:4100';

function envValue(key) {
  try {
    const line = readFileSync('.env', 'utf8')
      .split(/\r?\n/)
      .find((row) => row.startsWith(`${key}=`));
    return line ? line.slice(key.length + 1).trim() : '';
  } catch {
    return '';
  }
}

const username = envValue('CONSOLE_ADMIN_USER');
const password = envValue('CONSOLE_ADMIN_PASS');

if (!username || !password) {
  console.error('CONSOLE_ADMIN_USER / CONSOLE_ADMIN_PASS are not set in .env');
  process.exitCode = 2;
} else {
  const loginResponse = await fetch(`${base}/api/console/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const session = await loginResponse.json();
  if (!loginResponse.ok || !session.accessToken) {
    console.error(`login failed: ${loginResponse.status} ${JSON.stringify(session).slice(0, 200)}`);
    process.exitCode = 1;
  } else {
    const auth = { authorization: `Bearer ${session.accessToken}` };
    const get = async (path) => {
      const res = await fetch(base + path, { headers: auth });
      return { status: res.status, body: await res.json() };
    };

    const plans = await get('/api/billing/plans');
    const subscriptions = await get('/api/billing/subscriptions');
    const usage = await get('/api/billing/usage');

    const firstWorkspace = subscriptions.body?.[0]?.workspaceId;
    let assigned = null;
    if (firstWorkspace) {
      const res = await fetch(`${base}/api/billing/subscriptions`, {
        method: 'POST',
        headers: { ...auth, 'content-type': 'application/json' },
        body: JSON.stringify({ workspaceId: firstWorkspace, planCode: 'pro' }),
      });
      assigned = { status: res.status, body: await res.json() };
    }
    const after = await get('/api/billing/subscriptions');

    console.log(
      JSON.stringify(
        {
          plans: { status: plans.status, codes: Array.isArray(plans.body) ? plans.body.map((p) => p.code) : plans.body },
          subscriptions: { status: subscriptions.status, count: Array.isArray(subscriptions.body) ? subscriptions.body.length : null },
          usage: {
            status: usage.status,
            totals: usage.body?.totals ?? null,
            overLimit: Array.isArray(usage.body?.workspaces)
              ? usage.body.workspaces.filter((w) => w.allowed === false).length
              : null,
          },
          assigned: { status: assigned?.status ?? null, planCode: assigned?.body?.planCode ?? null, assigned: assigned?.body?.assigned ?? null },
          after: after.body?.find((s) => s.workspaceId === firstWorkspace) ?? null,
        },
        null,
        2,
      ),
    );
    process.exitCode = 0;
  }
}
