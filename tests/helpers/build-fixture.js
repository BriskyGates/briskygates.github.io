'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { loadSiteConfig } = require('../../scripts/lib/site-config');

const root = path.join(__dirname, '../..');
const outputDir = path.join(__dirname, '../fixtures/site');
const siteConfig = loadSiteConfig();
const seoPagesData = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/seoPages.json'), 'utf8'));

function parseFrontMatter(source) {
    const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) {
        return { meta: {}, body: source };
    }
    const meta = {};
    for (const line of match[1].split('\n')) {
        const idx = line.indexOf(':');
        if (idx === -1) continue;
        const key = line.slice(0, idx).trim();
        let val = line.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            try {
                val = JSON.parse(val);
            } catch (_) {
                val = val.slice(1, -1);
            }
        }
        meta[key] = val;
    }
    return { meta, body: match[2] };
}

function renderSeoHead(meta) {
    const siteUrl = siteConfig.siteUrl;
    const canonical = `${siteUrl}${meta.page_canonical || '/'}`;
    const links = [`<link rel="canonical" href="${canonical}">`];
    if (meta.hreflang_zh) links.push(`<link rel="alternate" hreflang="zh-Hans" href="${siteUrl}${meta.hreflang_zh}">`);
    if (meta.hreflang_zh_hant) links.push(`<link rel="alternate" hreflang="zh-Hant" href="${siteUrl}${meta.hreflang_zh_hant}">`);
    if (meta.hreflang_en) links.push(`<link rel="alternate" hreflang="en" href="${siteUrl}${meta.hreflang_en}">`);
    if (meta.hreflang_default) links.push(`<link rel="alternate" hreflang="x-default" href="${siteUrl}${meta.hreflang_default}">`);
    return links.join('\n    ');
}

function buildAppPage(relSource, relOut) {
    const source = fs.readFileSync(path.join(root, relSource), 'utf8');
    const { meta, body } = parseFrontMatter(source);
    const templateMatch = body.match(/<template id="vue-app-template">[\s\S]*?\{% raw %\}([\s\S]*)\{% endraw %\}[\s\S]*?<\/template>/);
    if (!templateMatch) {
        throw new Error(`${relSource} 中未找到 vue-app-template {% raw %} 区块`);
    }
    const appTemplate = templateMatch[1].trim();
    const prerenderMatch = body.match(/<!-- PRERENDER:START -->([\s\S]*?)<!-- PRERENDER:END -->/);
    const prerender = prerenderMatch ? prerenderMatch[1].trim() : '';
    const jsonLdPath = path.join(root, '_includes', meta.json_ld_include || 'json-ld.html');
    const jsonLd = fs.existsSync(jsonLdPath) ? fs.readFileSync(jsonLdPath, 'utf8') : '';

    const html = `<!DOCTYPE html>
<html lang="${meta.html_lang || 'zh-CN'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <title>${meta.title || 'Test Fixture'}</title>
    <meta name="description" content="${meta.description || ''}">
    ${renderSeoHead(meta)}
    <meta property="og:title" content="${meta.title || ''}">
    <meta property="og:description" content="${meta.description || ''}">
    <meta name="twitter:title" content="${meta.title || ''}">
    <meta name="twitter:description" content="${meta.description || ''}">
    ${jsonLd}
    <link rel="stylesheet" href="/assets/dist/studio.min.css">
</head>
<body class="site-body studio-homepage">
<template id="vue-app-template">
${appTemplate}
</template>
<div id="app" class="app-shell">
${prerender}
</div>
    <script>window.siteConfig = null; window.__INITIAL_LANG__ = ${JSON.stringify(meta.lang_code || 'zh')};</script>
    <script defer src="/assets/vendor/vue.global.prod.js"></script>
    <script defer src="/assets/js/app-core.js"></script>
    <script defer src="/assets/dist/studio-modules.min.js"></script>
    <script defer src="/assets/js/main.js"></script>
</body>
</html>
`;
    const outPath = path.join(outputDir, relOut);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
}

function buildSeoTopicPage(relSource, relOut) {
    const source = fs.readFileSync(path.join(root, relSource), 'utf8');
    const { meta, body } = parseFrontMatter(source);
    const jsonLdPath = meta.json_ld_include
        ? path.join(root, '_includes', meta.json_ld_include)
        : null;
    const jsonLd = jsonLdPath && fs.existsSync(jsonLdPath)
        ? fs.readFileSync(jsonLdPath, 'utf8')
        : '';

    const html = `<!DOCTYPE html>
<html lang="${meta.html_lang || 'zh-CN'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <title>${meta.title || ''}</title>
    <meta name="description" content="${meta.description || ''}">
    ${renderSeoHead(meta)}
    <link rel="stylesheet" href="/assets/css/seo-pages.css">
    ${jsonLd}
</head>
<body class="seo-page-body">
${body}
</body>
</html>
`;
    const outPath = path.join(outputDir, relOut);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
}

fs.mkdirSync(outputDir, { recursive: true });
buildAppPage('index.html', 'index.html');
if (fs.existsSync(path.join(root, 'en/index.html'))) {
    buildAppPage('en/index.html', 'en/index.html');
}
if (fs.existsSync(path.join(root, 'zh-hant/index.html'))) {
    buildAppPage('zh-hant/index.html', 'zh-hant/index.html');
}

for (const group of seoPagesData.groups || []) {
    for (const lang of ['zh', 'en']) {
        const rel = path.join(group[lang].path.replace(/^\/+/, ''), 'index.html');
        if (fs.existsSync(path.join(root, rel))) {
            buildSeoTopicPage(rel, rel);
        }
    }
}

console.log(`Generated multi-page fixtures in ${outputDir}`);
