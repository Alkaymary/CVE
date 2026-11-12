#!/usr/bin/env node
/* CVEM release tool.
   Bumps the version, runs the quality gates, builds and tags the Docker
   images, then exports a self-contained deploy bundle under releases/.

   Usage:
     node scripts/release.mjs <patch|minor|major|X.Y.Z> [options]

   Options:
     --dry-run     Print the plan and exit without changing anything.
     --skip-tests  Skip `npm test` (the suite can be slow / sandbox-blocked).
     --skip-build  Skip typecheck + test + build (still builds/tags Docker).
     --no-docker   Skip the Docker build/tag/save (bundle has no tars).
     --no-bundle   Skip writing releases/<version>/ (version bump only).
     --commit      Also `git commit` + `git tag v<version>`.
     --help        Show this help.
*/
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PKG_PATH = join(ROOT, 'package.json');
const LOCK_PATH = join(ROOT, 'package-lock.json');
const COMPOSE_PATH = join(ROOT, 'docker-compose.yml');
const CHANGELOG_PATH = join(ROOT, 'CHANGELOG.md');
const ENV_EXAMPLE_PATH = join(ROOT, '.env.example');

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const registryArg = () => {
  const i = args.indexOf('--registry');
  return i >= 0 && args[i + 1] ? args[i + 1].replace(/\/+$/, '') : '';
};
const HELP = flag('--help') || args.length === 0;
if (HELP) {
  console.log(`CVEM release tool\n\nUsage:\n  node scripts/release.mjs <patch|minor|major|X.Y.Z> [options]\n\nOptions:\n  --dry-run          Preview only.\n  --skip-tests       Skip npm test.\n  --skip-build       Skip typecheck + test + build.\n  --no-docker        Skip Docker build/tag/save.\n  --no-bundle        Skip writing releases/<version>/.\n  --registry <host>  Registry prefix for --push (e.g. ghcr.io/acme).\n  --push             Tag and push app/site images to --registry.\n  --commit           git commit + tag v<version>.\n  --help             This help.`);
  process.exit(0);
}

// Value-taking flags (`--registry X`) must not be mistaken for the version.
const versionArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--registry');
if (!versionArg) {
  console.error('Error: a version argument is required (patch | minor | major | X.Y.Z).');
  process.exit(1);
}

function parse(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v);
  if (!m) throw new Error(`invalid semantic version: ${v}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function bump(current, kind) {
  let [ma, mi, pa] = parse(current);
  if (kind === 'major') { ma += 1; mi = 0; pa = 0; }
  else if (kind === 'minor') { mi += 1; pa = 0; }
  else if (kind === 'patch') { pa += 1; }
  else throw new Error(`unknown bump kind: ${kind}`);
  return `${ma}.${mi}.${pa}`;
}

const pkg = JSON.parse(readFileSync(PKG_PATH, 'utf8'));
const current = pkg.version;
const target = /^\d+\.\d+\.\d+$/.test(versionArg) ? versionArg : bump(current, versionArg);

function run(cmd) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
}

const outDir = join(ROOT, 'releases', `cvem-${target}`);

// ---- plan (also used by --dry-run) ----
const plan = [
  `current version : ${current}`,
  `target version  : ${target}`,
  `bundle          : ${flag('--no-bundle') ? '(skipped)' : `releases/cvem-${target}/`}`,
  `checks          : ${flag('--skip-build') ? 'skipped (--skip-build)' : 'typecheck' + (flag('--skip-tests') ? '' : ' + test') + ' + build'}`,
  `docker          : ${flag('--no-docker') ? 'skipped (--no-docker)' : 'build + tag + save app/site'}`,
  `registry        : ${flag('--push') ? `${registryArg() || '(missing --registry)'} → push app/site:${target}` : '(not pushed)'}`,
  `git             : ${flag('--commit') ? 'commit + tag v' + target : '(only printed; pass --commit to run)'}`,
];

if (flag('--dry-run')) {
  console.log('Dry run — nothing will change:\n' + plan.map((l) => `  • ${l}`).join('\n'));
  process.exit(0);
}

console.log('Releasing ' + current + ' -> ' + target + '\n');

// 1. Bump version in package.json and package-lock.json.
pkg.version = target;
writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + '\n');
if (existsSync(LOCK_PATH)) {
  const lock = JSON.parse(readFileSync(LOCK_PATH, 'utf8'));
  if (typeof lock.version === 'string') lock.version = target;
  if (lock.packages && lock.packages[''] && typeof lock.packages[''].version === 'string') lock.packages[''].version = target;
  writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2) + '\n');
}

// 2. Quality gates.
if (!flag('--skip-build')) {
  run('npm run typecheck');
  if (!flag('--skip-tests')) run('npm test');
  run('npm run build');
}

// 3. Docker build + tag (+ optional registry push).
if (!flag('--no-docker')) {
  run('docker compose build app site');
  run(`docker tag cvem-app cvem-app:${target}`);
  run(`docker tag cvem-site cvem-site:${target}`);

  if (flag('--push')) {
    const registry = registryArg();
    if (!registry) {
      console.error('Error: --push requires --registry <host/namespace> (e.g. ghcr.io/acme).');
      process.exit(1);
    }
    for (const name of ['cvem-app', 'cvem-site']) {
      run(`docker tag ${name} ${registry}/${name}:${target}`);
      run(`docker push ${registry}/${name}:${target}`);
    }
  }
}

// 4. Bundle.
if (!flag('--no-bundle')) {
  mkdirSync(outDir, { recursive: true });

  if (!flag('--no-docker')) {
    run(`docker save cvem-app:${target} -o "${join(outDir, 'cvem-app.tar')}"`);
    run(`docker save cvem-site:${target} -o "${join(outDir, 'cvem-site.tar')}"`);
  }

  // A compose file pinned to the released images (no build step on the target host).
  const compose = readFileSync(COMPOSE_PATH, 'utf8')
    .replace('    build:\n      context: .\n      dockerfile: Dockerfile', `    image: cvem-app:${target}`)
    .replace('    build:\n      context: ./site\n      dockerfile: Dockerfile', `    image: cvem-site:${target}`);
  if (!compose.includes(`image: cvem-app:${target}`) || !compose.includes(`image: cvem-site:${target}`)) {
    console.error('Error: could not rewrite docker-compose.yml build blocks into image pins.');
    process.exit(1);
  }
  writeFileSync(join(outDir, 'docker-compose.release.yml'), compose);

  if (existsSync(ENV_EXAMPLE_PATH)) copyFileSync(ENV_EXAMPLE_PATH, join(outDir, '.env.example'));
  if (existsSync(CHANGELOG_PATH)) copyFileSync(CHANGELOG_PATH, join(outDir, 'CHANGELOG.md'));

  const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
  const artifacts = {};
  for (const name of ['cvem-app.tar', 'cvem-site.tar']) {
    const p = join(outDir, name);
    if (existsSync(p)) artifacts[name] = { sha256: sha(p), bytes: statSync(p).size };
  }

  const manifest = {
    name: pkg.name,
    version: target,
    builtAt: new Date().toISOString(),
    images: [`cvem-app:${target}`, `cvem-site:${target}`],
    artifacts,
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  writeFileSync(join(outDir, 'README-deploy.md'), `# CVEM v${target} — deployment bundle\n\n## Load the images\n\`\`\`bash\ndocker load -i cvem-app.tar\ndocker load -i cvem-site.tar\n\`\`\`\n\n## Run\n\`\`\`bash\ncp .env.example .env   # then fill in every secret\n# OPTIONAL: docker compose -f docker-compose.release.yml pull postgres:16-alpine\ndocker compose -f docker-compose.release.yml up -d\n\`\`\`\n\n## Verify\n\`\`\`bash\ncurl -fsS http://127.0.0.1:\${APP_PORT:-3100}/api/health\ncurl -fsS -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:\${SITE_PORT:-3200}/\n\`\`\`\n\nArtifacts and checksums are listed in \`manifest.json\`.\n`);
  console.log(`\nBundle written to releases/cvem-${target}/`);
}

// 5. Git (only on explicit --commit).
if (flag('--commit')) {
  run('git add package.json package-lock.json CHANGELOG.md');
  run(`git commit -m "chore(release): v${target}"`);
  run(`git tag v${target}`);
} else {
  console.log('\nTo record this release in Git, run:');
  console.log(`  git add package.json package-lock.json CHANGELOG.md`);
  console.log(`  git commit -m "chore(release): v${target}"`);
  console.log(`  git tag v${target}`);
}

console.log(`\nDone: v${target}`);
