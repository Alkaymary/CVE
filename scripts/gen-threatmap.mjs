import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = 'site/index.html';
const S = [500, 470]; // server centre, 720x900 viewBox
const CONTACT = 155; // shield radius where attacks are intercepted
const M = 24; // border margin for attacker origins
const angles = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];
const names = ['US', 'CA', 'GB', 'RU', 'CN', 'JP', 'AU', 'IN', 'SG', 'ZA', 'BR', 'FR'];
const rad = (a) => (a * Math.PI) / 180;
const f = (n) => Number(n.toFixed(1));

// Ray from S in direction u to the panel border.
function edgePoint(a) {
  const u = [Math.cos(rad(a)), Math.sin(rad(a))];
  let d = Infinity;
  if (u[0] > 0) d = Math.min(d, (720 - M - S[0]) / u[0]);
  if (u[0] < 0) d = Math.min(d, (M - S[0]) / u[0]);
  if (u[1] > 0) d = Math.min(d, (900 - M - S[1]) / u[1]);
  if (u[1] < 0) d = Math.min(d, (M - S[1]) / u[1]);
  return [[S[0] + d * u[0], S[1] + d * u[1]], u];
}

const groups = [];
const nodes = [];
angles.forEach((a, i) => {
  const [origin, u] = edgePoint(a);
  const contact = [S[0] + CONTACT * u[0], S[1] + CONTACT * u[1]];
  const mid = [(origin[0] + contact[0]) / 2, (origin[1] + contact[1]) / 2];
  const perp = [-u[1], u[0]];
  const ctrl = [mid[0] + 26 * perp[0], mid[1] + 26 * perp[1]];
  const d = `M ${f(origin[0])} ${f(origin[1])} Q ${f(ctrl[0])} ${f(ctrl[1])} ${f(contact[0])} ${f(contact[1])}`;
  const dRev = `M ${f(contact[0])} ${f(contact[1])} Q ${f(ctrl[0])} ${f(ctrl[1])} ${f(origin[0])} ${f(origin[1])}`;
  groups.push(
    `        <g class="scene-attack atk-${i + 1}"><path class="track" d="${d}" /><path class="track-rev" d="${dRev}" /><circle class="projectile" r="3" /><circle class="burst" cx="${f(contact[0])}" cy="${f(contact[1])}" r="3" /><circle class="hit" cx="${f(contact[0])}" cy="${f(contact[1])}" r="2" /></g>`,
  );
  const isEnd = u[0] >= 0.05;
  const left = ((origin[0] / 720) * 100).toFixed(1);
  const top = ((origin[1] / 900) * 100).toFixed(1);
  nodes.push(`        <span class="scene-node n-${names[i].toLowerCase()}${isEnd ? ' is-end' : ''}"><b>${names[i]}</b></span>`);
});

const server = `<div class="server">
        <svg class="server-svg" viewBox="0 0 120 200" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="rack-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#2c3d59" />
              <stop offset="1" stop-color="#0b1322" />
            </linearGradient>
          </defs>
          <rect x="6" y="4" width="108" height="192" rx="10" fill="url(#rack-body)" stroke="rgba(150,190,255,.3)" />
          <rect x="10" y="8" width="100" height="184" rx="7" fill="none" stroke="rgba(255,255,255,.05)" />
          <g stroke="rgba(120,160,220,.18)" fill="none">
            <rect x="16" y="16" width="88" height="26" rx="4" />
            <rect x="16" y="48" width="88" height="26" rx="4" />
            <rect x="16" y="80" width="88" height="26" rx="4" />
            <rect x="16" y="112" width="88" height="26" rx="4" />
            <rect x="16" y="144" width="88" height="26" rx="4" />
          </g>
          <g class="server-leds">
            <circle class="led" cx="26" cy="29" r="2.6" />
            <circle class="led led-a" cx="37" cy="29" r="2.6" />
            <circle class="led" cx="26" cy="61" r="2.6" />
            <circle class="led led-g" cx="37" cy="61" r="2.6" />
            <circle class="led" cx="26" cy="93" r="2.6" />
            <circle class="led led-a" cx="37" cy="93" r="2.6" />
            <circle class="led" cx="26" cy="125" r="2.6" />
            <circle class="led led-g" cx="37" cy="125" r="2.6" />
            <circle class="led" cx="26" cy="157" r="2.6" />
            <circle class="led led-a" cx="37" cy="157" r="2.6" />
          </g>
        </svg>
      </div>`;

const scene = `    <div class="auth-scene">
      <div class="soc-radar"></div>
      <div class="shield-glow"></div>
      ${server}
      <svg class="scene-attacks" viewBox="0 0 720 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <filter id="atk-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle class="defense-ring" cx="500" cy="470" r="150" />
        <circle class="defense-ring defense-ring--inner" cx="500" cy="470" r="168" />
${groups.join('\n')}
      </svg>
      <div class="scene-nodes">
${nodes.join('\n')}
      </div>
      <div class="scene-shade"></div>
    </div>`;

let html = readFileSync(htmlPath, 'utf8');
const start = html.indexOf('    <div class="auth-scene">');
const end = html.indexOf('    <div class="auth-side-top">');
if (start === -1 || end === -1 || end <= start) {
  console.error('markers not found', { start, end });
  process.exit(1);
}
html = html.slice(0, start) + scene + '\n' + html.slice(end);
writeFileSync(htmlPath, html, 'utf8');
console.log('scene replaced. attacks:', groups.length, 'nodes:', nodes.length);
