'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { loadSiteConfig, getGitLastMod } = require('./lib/site-config');
const { renderAppShell } = require('./lib/static-renderer');
const { generateLlmsTxt, generateLlmsFull, generateReadme } = require('./lib/llms-generator');
const { renderJsonLdScript } = require('./lib/jsonld-generator');
const { generateSitemap, HOME_ALTERNATES } = require('./lib/sitemap-generator');
const { generateSeoPages } = require('./lib/seo-pages-generator');
const { buildAssetBundles } = require('./lib/asset-bundler');

const root = path.join(__dirname, '..');
const PRERENDER_START = '<!-- PRERENDER:START -->';
const PRERENDER_END = '<!-- PRERENDER:END -->';

function readJson(relativePath) {
    const raw = fs.readFileSync(path.join(root, relativePath), 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
}

function yamlString(value) {
    return JSON.stringify(String(value ?? ''));
}

function replaceBetweenMarkers(source, startMarker, endMarker, replacement) {
    const start = source.indexOf(startMarker);
    const end = source.indexOf(endMarker);
    if (start === -1 || end === -1 || end <= start) {
        throw new Error(`未找到 ${startMarker} … ${endMarker} 标记`);
    }
    const before = source.slice(0, start + startMarker.length);
    const after = source.slice(end);
    return `${before}\n${replacement}\n${after}`;
}

function removeInlineConfig(source) {
    return source
        .replace(/<script id="site-config-data" type="application\/json">[\s\S]*?<\/script>\s*/g, '')
        .replace(/<script>window\.siteConfig = JSON\.parse\(document\.getElementById\('site-config-data'\)\.textContent\);<\/script>\s*/g, '');
}

function buildHomeFrontMatter(config, options) {
    const ui = config.ui || {};
    const title = ui.pageTitle || config.profile?.name || '';
    const description = ui.pageDescription || '';
    const lines = [
        '---',
        'layout: default',
        `title: ${yamlString(title)}`,
        `description: ${yamlString(description)}`,
        `lang_code: ${options.langCode}`,
        `html_lang: ${options.htmlLang}`,
        `og_locale: ${options.ogLocale}`,
        `page_canonical: ${options.canonicalPath}`,
        'hreflang_zh: /',
        'hreflang_zh_hant: /zh-hant/',
        'hreflang_en: /en/',
        'hreflang_default: /en/',
        `json_ld_include: ${options.jsonLdInclude}`
    ];
    if (options.permalink) {
        lines.push(`permalink: ${options.permalink}`);
    }
    lines.push('---');
    return lines.join('\n') + '\n';
}

function stripFrontMatter(source) {
    const match = source.match(/^---\n[\s\S]*?\n---\n/);
    if (!match) {
        throw new Error('index.html 缺少 YAML front matter');
    }
    return source.slice(match[0].length);
}

function syncJekyllConfig(siteConfig, zhConfig) {
    const configPath = path.join(root, '_config.yml');
    let yml = fs.readFileSync(configPath, 'utf8');
    const title = zhConfig.ui?.pageTitle || siteConfig.siteName?.zh || '';
    const description = zhConfig.ui?.pageDescription || '';
    const googleMeta = String(siteConfig.verification?.googleMeta || '').trim();
    const bingMeta = String(siteConfig.verification?.bingMeta || '').trim();

    const replaceLine = (source, key, value) => {
        const pattern = new RegExp(`^${key}:.*$`, 'm');
        const line = `${key}: ${value}`;
        return pattern.test(source) ? source.replace(pattern, line) : `${source}\n${line}`;
    };

    yml = replaceLine(yml, 'title', yamlString(title));
    yml = replaceLine(yml, 'description', yamlString(description));
    yml = replaceLine(yml, 'url', siteConfig.siteUrl);
    yml = replaceLine(yml, 'google_site_verification', yamlString(googleMeta));
    yml = replaceLine(yml, 'bing_site_verification', yamlString(bingMeta));

    const indexNowKey = String(siteConfig.verification?.indexNowKey || '').trim();
    if (indexNowKey) {
        const keyLine = `  - ${indexNowKey}.txt`;
        if (!yml.includes(keyLine)) {
            yml = yml.replace('  - llms-full.en.txt', `  - llms-full.en.txt\n${keyLine}`);
        }
    }

    fs.writeFileSync(configPath, yml);
}

function syncDefaultLayoutBundles(bundleInfo) {
    const layoutPath = path.join(root, '_layouts', 'default.html');
    let layout = fs.readFileSync(layoutPath, 'utf8');
    layout = replaceBetweenMarkers(
        layout,
        '<!-- BUNDLE:CSS:START -->',
        '<!-- BUNDLE:CSS:END -->',
        `    <link rel="stylesheet" href="{{ '/assets/dist/studio.min.css' | relative_url }}?v=${bundleInfo.cssHash}">`
    );
    layout = replaceBetweenMarkers(
        layout,
        '<!-- BUNDLE:JS:START -->',
        '<!-- BUNDLE:JS:END -->',
        `    <script defer src="{{ '/assets/dist/studio-modules.min.js' | relative_url }}?v=${bundleInfo.jsHash}"></script>`
    );
    fs.writeFileSync(layoutPath, layout);
}

function syncRootSeoFiles(siteConfig) {
    const robots = [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${siteConfig.siteUrl}/sitemap.xml`,
        ''
    ].join('\n');
    fs.writeFileSync(path.join(root, 'robots.txt'), robots);

    const indexNowKey = String(siteConfig.verification?.indexNowKey || '').trim();
    if (indexNowKey) {
        fs.writeFileSync(path.join(root, `${indexNowKey}.txt`), `${indexNowKey}\n`);
    }

    if (siteConfig.customDomain) {
        fs.writeFileSync(path.join(root, 'CNAME'), `${siteConfig.customDomain}\n`);
        console.log(`Updated CNAME -> ${siteConfig.customDomain}`);
    }
}

function main() {
    const siteConfig = loadSiteConfig();
    const zhConfig = readJson('assets/data/homeConfig.json');
    const enConfig = readJson('assets/data/homeConfig.en.json');
    const hantConfig = readJson('assets/data/homeConfig.zh-Hant.json');
    const seoPagesData = readJson('assets/data/seoPages.json');

    const homeLastMod = getGitLastMod(['assets/data/homeConfig.json', 'assets/data/homeConfig.en.json', 'index.html']);
    const seoLastMod = getGitLastMod(['assets/data/seoPages.json', 'scripts/lib/seo-pages-generator.js']);

    // 1. 同步 _config.yml、robots.txt、IndexNow key、可选 CNAME
    syncJekyllConfig(siteConfig, zhConfig);
    syncRootSeoFiles(siteConfig);

    // 2. 合并压缩 CSS 与模块 JS 并更新 _layouts/default.html 的哈希
    const bundleInfo = buildAssetBundles(root);
    syncDefaultLayoutBundles(bundleInfo);
    console.log(
        `Bundled assets: studio.min.css (${(bundleInfo.cssBytes / 1024).toFixed(1)} KB, #${bundleInfo.cssHash}), ` +
        `studio-modules.min.js (${(bundleInfo.jsBytes / 1024).toFixed(1)} KB, #${bundleInfo.jsHash})`
    );

    // 3. 预渲染简体中文根首页 + 独立静态英文页 /en/ 与繁体页 /zh-hant/
    const indexPath = path.join(root, 'index.html');
    const rawIndex = removeInlineConfig(fs.readFileSync(indexPath, 'utf8'));
    const sharedBody = stripFrontMatter(rawIndex);

    const zhIndexHtml = buildHomeFrontMatter(zhConfig, {
        langCode: 'zh',
        htmlLang: 'zh-CN',
        ogLocale: 'zh_CN',
        canonicalPath: '/',
        jsonLdInclude: 'json-ld.html'
    }) + replaceBetweenMarkers(sharedBody, PRERENDER_START, PRERENDER_END, renderAppShell(zhConfig, 'zh'));
    fs.writeFileSync(indexPath, zhIndexHtml);

    const enDir = path.join(root, 'en');
    fs.mkdirSync(enDir, { recursive: true });
    const enIndexHtml = buildHomeFrontMatter(enConfig, {
        langCode: 'en',
        htmlLang: 'en',
        ogLocale: 'en_US',
        canonicalPath: '/en/',
        jsonLdInclude: 'json-ld-en.html',
        permalink: '/en/'
    }) + replaceBetweenMarkers(sharedBody, PRERENDER_START, PRERENDER_END, renderAppShell(enConfig, 'en'));
    fs.writeFileSync(path.join(enDir, 'index.html'), enIndexHtml);

    const hantDir = path.join(root, 'zh-hant');
    fs.mkdirSync(hantDir, { recursive: true });
    const hantIndexHtml = buildHomeFrontMatter(hantConfig, {
        langCode: 'zh-Hant',
        htmlLang: 'zh-TW',
        ogLocale: 'zh_TW',
        canonicalPath: '/zh-hant/',
        jsonLdInclude: 'json-ld-zh-hant.html',
        permalink: '/zh-hant/'
    }) + replaceBetweenMarkers(sharedBody, PRERENDER_START, PRERENDER_END, renderAppShell(hantConfig, 'zh-Hant'));
    fs.writeFileSync(path.join(hantDir, 'index.html'), hantIndexHtml);
    console.log('Updated prerendered homepages: /, /en/, /zh-hant/');

    // 4. 生成三语主站 JSON-LD（含 ProfilePage + SoftwareApplication + ProfessionalService）
    const includesDir = path.join(root, '_includes');
    fs.mkdirSync(includesDir, { recursive: true });
    fs.writeFileSync(
        path.join(includesDir, 'json-ld.html'),
        renderJsonLdScript(zhConfig, siteConfig.siteUrl, { siteConfig, lang: 'zh', pagePath: '/', lastMod: homeLastMod })
    );
    fs.writeFileSync(
        path.join(includesDir, 'json-ld-en.html'),
        renderJsonLdScript(enConfig, siteConfig.siteUrl, { siteConfig, lang: 'en', pagePath: '/en/', lastMod: homeLastMod })
    );
    fs.writeFileSync(
        path.join(includesDir, 'json-ld-zh-hant.html'),
        renderJsonLdScript(hantConfig, siteConfig.siteUrl, { siteConfig, lang: 'zh-Hant', pagePath: '/zh-hant/', lastMod: homeLastMod })
    );
    console.log('Generated _includes/json-ld*.html (zh, en, zh-hant)');

    // 5. 生成 10 个中英双语高价值服务与工程案例静态专题页
    const seoEntries = generateSeoPages(root, seoPagesData, siteConfig, seoLastMod);
    console.log(`Generated ${seoEntries.length} bilingual SEO landing pages`);

    // 6. 生成纯净多语言 sitemap.xml（含 xhtml:link 双向 hreflang 与真实 Git lastmod）
    const sitemapEntries = [
        { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: homeLastMod, alternates: HOME_ALTERNATES },
        { path: '/en/', priority: '1.0', changefreq: 'weekly', lastmod: homeLastMod, alternates: HOME_ALTERNATES },
        { path: '/zh-hant/', priority: '0.9', changefreq: 'weekly', lastmod: homeLastMod, alternates: HOME_ALTERNATES },
        ...seoEntries
    ];
    fs.writeFileSync(
        path.join(root, 'sitemap.xml'),
        generateSitemap(siteConfig.siteUrl, sitemapEntries)
    );
    console.log(`Generated sitemap.xml (${sitemapEntries.length} canonical HTML URLs)`);

    // 7. 生成 AI 发现文件与 README
    fs.writeFileSync(path.join(root, 'llms.txt'), generateLlmsTxt(zhConfig, siteConfig, seoPagesData));
    fs.writeFileSync(path.join(root, 'llms-full.txt'), generateLlmsFull(zhConfig, 'zh', siteConfig));
    fs.writeFileSync(path.join(root, 'llms-full.en.txt'), generateLlmsFull(enConfig, 'en', siteConfig));
    fs.writeFileSync(path.join(root, 'README.md'), generateReadme(zhConfig, siteConfig));
    console.log('Generated llms.txt, llms-full.txt, llms-full.en.txt, README.md');
}

main();
