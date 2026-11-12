import { createServer, request as httpRequest } from 'node:http';
import { createReadStream, promises as fs } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';

const port = Number(process.env.PORT || 8080);
const appOrigin = new URL(process.env.APP_ORIGIN || 'http://app:3000');
const root = process.cwd();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

/**
 * Same-origin proxy to the application API.
 *
 * The console is served from this origin, so the browser never makes a
 * cross-origin request and the session token stays in first-party storage. The
 * target host is fixed by configuration, never by the request.
 */
function proxy(req, res, path) {
  const headers = { ...req.headers, host: appOrigin.host };
  delete headers.connection;
  delete headers['content-length'];
  const upstream = httpRequest(
    {
      protocol: appOrigin.protocol,
      hostname: appOrigin.hostname,
      port: appOrigin.port,
      method: req.method,
      path,
      headers,
    },
    (answer) => {
      res.writeHead(answer.statusCode || 502, answer.headers);
      answer.pipe(res);
    },
  );
  upstream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    }
    res.end(JSON.stringify({ message: 'The application API is unreachable' }));
  });
  req.pipe(upstream);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');

  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    proxy(req, res, url.pathname + url.search);
    return;
  }
  if (url.pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  const requested = decodeURIComponent(url.pathname);
  const relative = requested === '/' ? 'index.html' : requested.replace(/^\/+/, '');
  const target = normalize(join(root, relative));
  if (!target.startsWith(root + sep) && target !== join(root, 'index.html')) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      res.writeHead(302, { location: '/' });
      res.end();
      return;
    }
    const extension = extname(target).toLowerCase();
    res.writeHead(200, {
      'content-type': types[extension] || 'application/octet-stream',
      // The console ships HTML, CSS and JS as one unit; a stale asset would break
      // the login screen after a deploy, so none of them are cached.
      'cache-control': ['.html', '.css', '.js'].includes(extension) ? 'no-cache, must-revalidate' : 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'content-security-policy': [
        "default-src 'self'",
        "img-src 'self' data:",
        // 'unsafe-hashes' + the exact sha256 whitelists the ONE inline style GSAP
        // writes during its internal offsetParent feature probe at load, without
        // enabling arbitrary inline styles.
        "style-src 'self' https://fonts.googleapis.com 'unsafe-hashes' 'sha256-YYSr2JZw7F+VohT5T3bkbc2rmAEOGCUPCPFzLaxitMg='",
        "font-src 'self' https://fonts.gstatic.com",
        "script-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
      ].join('; '),
    });
    createReadStream(target).pipe(res);
  } catch {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><meta charset="utf-8"><title>404</title><p>Not found. <a href="/">Home</a>');
  }
});

server.listen(port, () => {
  console.log(`Xeander Platform on http://0.0.0.0:${port} → ${appOrigin.origin}`);
});
