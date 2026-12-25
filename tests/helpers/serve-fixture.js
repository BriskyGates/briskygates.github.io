'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '../..');
const FIXTURE_DIR = path.join(__dirname, '../fixtures/site');
const PORT = Number(process.env.PORT || process.env.TEST_SERVER_PORT || 4174);

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function sendFile(res, filePath) {
    const ext = path.extname(filePath);
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('Not Found');
            return;
        }
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
    });
}

function safeResolve(baseDir, urlPath) {
    const resolved = path.resolve(baseDir, '.' + urlPath);
    if (!resolved.startsWith(baseDir)) {
        return null;
    }
    return resolved;
}

const server = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];

    if (rawUrl === '/' || rawUrl === '/index.html') {
        sendFile(res, path.join(FIXTURE_DIR, 'index.html'));
        return;
    }

    if (rawUrl === '/vendor/vue.global.js' || rawUrl === '/assets/vendor/vue.global.prod.js') {
        const vuePath = path.join(ROOT, 'assets/vendor/vue.global.prod.js');
        const fallback = path.join(ROOT, 'node_modules/vue/dist/vue.global.prod.js');
        sendFile(res, fs.existsSync(vuePath) ? vuePath : fallback);
        return;
    }

    if (rawUrl.startsWith('/assets/')) {
        const assetPath = safeResolve(ROOT, rawUrl);
        if (assetPath && fs.existsSync(assetPath)) {
            sendFile(res, assetPath);
            return;
        }
    }

    // Serve generated fixture subpages (/en/, /zh-hant/, /services/*, /cases/*)
    const candidatePath = rawUrl.endsWith('/')
        ? path.join(rawUrl, 'index.html')
        : (path.extname(rawUrl) ? rawUrl : path.join(rawUrl, 'index.html'));
    const fixtureTarget = safeResolve(FIXTURE_DIR, candidatePath);
    if (fixtureTarget && fs.existsSync(fixtureTarget)) {
        sendFile(res, fixtureTarget);
        return;
    }

    // Serve root static SEO artifacts (/sitemap.xml, /robots.txt, /llms.txt, etc.)
    if (/^\/[^/]+\.(xml|txt|ico|webmanifest|html)$/.test(rawUrl)) {
        const rootTarget = safeResolve(ROOT, rawUrl);
        if (rootTarget && fs.existsSync(rootTarget)) {
            sendFile(res, rootTarget);
            return;
        }
    }

    res.writeHead(404);
    res.end('Not Found');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        process.stderr.write(
            `\n端口 ${PORT} 已被占用（EADDRINUSE）。\n` +
            `  → 若本机已在跑 dev，直接打开: http://127.0.0.1:${PORT}\n` +
            `  → 换端口启动:  $env:PORT=4000; npm run dev\n` +
            `  → 结束占用进程: Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n\n`
        );
        process.exit(1);
    }
    throw err;
});

server.listen(PORT, () => {
    process.stdout.write(`dev server → http://127.0.0.1:${PORT}\n`);
});

process.on('SIGTERM', () => server.close());
