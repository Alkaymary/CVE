const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database(':memory:');
const port = Number(process.env.PORT || 8080);

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

db.serialize(() => {
  db.run('CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)');
  db.run('CREATE TABLE comments (id INTEGER PRIMARY KEY, author TEXT, body TEXT)');
  db.run("INSERT INTO users (username, password, role) VALUES ('alice', 'alice123', 'user'), ('admin', 'lab-admin', 'admin')");
  db.run("INSERT INTO comments (author, body) VALUES ('system', 'Welcome to the local CVEM security lab.')");
});

const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · CVEM Security Lab</title>
<style>body{font:16px system-ui;max-width:900px;margin:40px auto;padding:0 20px;background:#f6f8fb;color:#17202b}main{background:white;padding:28px;border:1px solid #dce3ed;border-radius:12px;box-shadow:0 4px 16px #17202b12}nav{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:24px}a{color:#1459c7}input,textarea{display:block;width:100%;max-width:560px;box-sizing:border-box;padding:10px;margin:6px 0 14px;border:1px solid #b8c5d5;border-radius:6px}button{padding:10px 14px;border:0;border-radius:6px;background:#1459c7;color:white;cursor:pointer}.warning{padding:12px;background:#fff2d6;border:1px solid #e4b95d;border-radius:7px}.card{padding:16px;border:1px solid #dce3ed;border-radius:8px;margin:12px 0}.muted{color:#5d6d80;font-size:13px}code{background:#eef2f7;padding:2px 4px}</style></head>
<body><main><nav><a href="/">Home</a><a href="/xss?name=visitor">Reflected XSS</a><a href="/comments">Stored XSS</a><a href="/search?q=alice">SQLi Search</a><a href="/login">SQLi Login</a></nav>${body}</main></body></html>`;

app.get('/', (_req, res) => res.send(page('Home', `<h1>CVEM Security Lab</h1><div class="warning"><strong>Local training target only.</strong> This intentionally vulnerable app is bound to localhost by Docker Compose.</div><div class="card"><h2>Available checks</h2><ul><li>Reflected XSS: <code>/xss?name=...</code></li><li>Stored XSS: <code>/comments</code></li><li>SQL injection search: <code>/search?q=...</code></li><li>SQL injection login: <code>/login</code></li></ul></div><p class="muted">Use this host as an authorized CVEM test asset: http://host.docker.internal:8099 from a container, or http://127.0.0.1:8099 from the host.</p>`)));

// Intentionally unsafe reflected XSS sink. Do not deploy outside this lab.
app.get('/xss', (req, res) => {
  const name = req.query.name || 'visitor';
  res.send(page('Reflected XSS', `<h1>Reflected XSS</h1><p>Hello, ${name}</p><p class="muted">Input is reflected without output encoding.</p>`));
});

app.get('/comments', (_req, res) => {
  db.all('SELECT author, body FROM comments ORDER BY id DESC', (error, rows) => {
    if (error) return res.status(500).send('database error');
    const comments = rows.map((row) => `<div class="card"><strong>${row.author}</strong><div>${row.body}</div></div>`).join('');
    res.send(page('Stored XSS', `<h1>Stored XSS</h1><form method="post"><label>Author<input name="author" value="tester"></label><label>Comment<textarea name="body" required></textarea></label><button>Post comment</button></form><h2>Comments</h2>${comments}`));
  });
});

// Intentionally unsafe stored XSS sink. Do not deploy outside this lab.
app.post('/comments', (req, res) => {
  db.run('INSERT INTO comments (author, body) VALUES (?, ?)', [req.body.author || 'tester', req.body.body || ''], () => res.redirect('/comments'));
});

// Intentionally unsafe SQL concatenation for SQLi verification.
app.get('/search', (req, res) => {
  const q = String(req.query.q || '');
  db.all(`SELECT id, username, role FROM users WHERE username LIKE '%${q}%'`, (error, rows) => {
    if (error) return res.status(500).send(page('SQLi Search', `<h1>SQLi Search</h1><p>Database error: ${error.message}</p>`));
    res.send(page('SQLi Search', `<h1>SQLi Search</h1><form><label>Username query<input name="q" value="${q}"></label><button>Search</button></form><div class="card"><pre>${JSON.stringify(rows, null, 2)}</pre></div>`));
  });
});

app.get('/login', (_req, res) => res.send(page('SQLi Login', `<h1>SQLi Login</h1><form method="post"><label>Username<input name="username" autocomplete="off"></label><label>Password<input name="password" type="password" autocomplete="off"></label><button>Sign in</button></form><p class="muted">Lab credentials: alice / alice123</p>`)));

// Intentionally unsafe SQL concatenation for SQLi verification.
app.post('/login', (req, res) => {
  const username = String(req.body.username || '');
  const password = String(req.body.password || '');
  db.get(`SELECT id, username, role FROM users WHERE username = '${username}' AND password = '${password}'`, (error, row) => {
    if (error) return res.status(500).send(page('SQLi Login', `<h1>SQLi Login</h1><p>Database error: ${error.message}</p>`));
    res.send(page('SQLi Login', row ? `<h1>Logged in</h1><div class="card">Welcome ${row.username}. Role: ${row.role}</div>` : '<h1>Login failed</h1>'));
  });
});

app.get('/health', (_req, res) => res.json({ status: 'ok', lab: true }));
app.listen(port, '0.0.0.0', () => console.log(`CVEM security lab listening on ${port}`));
