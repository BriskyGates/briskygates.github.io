'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const postcss = require('postcss');

const ROOT = path.join(__dirname, '..');
const { renderAppShell } = require('../scripts/lib/static-renderer');
const { generateLlmsFull } = require('../scripts/lib/llms-generator');
const { generateJsonLd } = require('../scripts/lib/jsonld-generator');
const { loadSiteConfig } = require('../scripts/lib/site-config');

const siteConfig = loadSiteConfig();
const zhConfig = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'assets/data/homeConfig.json'), 'utf8')
);
const enConfig = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'assets/data/homeConfig.en.json'), 'utf8')
);
const seoPagesData = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'assets/data/seoPages.json'), 'utf8')
);

test('renderAppShell: 输出真实姓名而非 Vue 占位符', () => {
    const html = renderAppShell(zhConfig);
    assert.match(html, /阿布/);
    assert.doesNotMatch(html, /\{\{\s*config\./);
});

test('renderAppShell: 包含四篇工程案例、企业交付、合伙共创、技能区块与专题内链', () => {
    const html = renderAppShell(zhConfig);
    for (const [, title] of zhConfig.ui.studio.casebook.cases) {
        assert.ok(html.includes(title));
    }
    assert.ok(html.includes(zhConfig.featured.items[0].highlights[2]));
    assert.match(html, /id="showcase"/);
    assert.match(html, /id="enterprise"/);
    assert.match(html, /id="partner"/);
    assert.match(html, /id="glide-delivery"/);
    assert.match(html, /\/services\/enterprise-rag\//);
    assert.match(html, /href="\/en\/"/);
});

test('generateLlmsFull: 生成可读的纯文本履历', () => {
    const text = generateLlmsFull(zhConfig, 'zh', siteConfig);
    assert.match(text, /^# 阿布/m);
    assert.match(text, /RAG|知识库/);
    assert.match(text, /homeConfig\.json/);
});

test('generateJsonLd: 包含完整 Person/Organization/WebSite/ProfilePage/SoftwareApplication/ProfessionalService 实体图谱', () => {
    const data = generateJsonLd(zhConfig);
    const types = data['@graph'].map(node => node['@type']);
    assert.ok(types.includes('Person'));
    assert.ok(types.includes('Organization'));
    assert.ok(types.includes('WebSite'));
    assert.ok(types.includes('ProfilePage'));
    assert.ok(types.includes('SoftwareApplication'));
    assert.ok(types.includes('ProfessionalService'));

    const person = data['@graph'].find(node => node['@type'] === 'Person');
    assert.ok(Array.isArray(person.sameAs) && person.sameAs.includes('https://github.com/briskygates'));
    assert.ok(person.sameAs.includes('https://www.glidemac.com/'));
    assert.equal(
        person.sameAs.filter(u => /github\.com\/briskygates/i.test(u)).length,
        1,
        'sameAs 不应重复包含大小写 GitHub 链接'
    );

    const profilePage = data['@graph'].find(node => node['@type'] === 'ProfilePage');
    assert.ok(profilePage.dateCreated);
    assert.ok(profilePage.dateModified);

    const apps = data['@graph'].filter(node => node['@type'] === 'SoftwareApplication');
    assert.equal(apps.length, 2);
    assert.ok(apps.some(app => app.url === 'https://www.glidemac.com/'));
    assert.ok(apps.some(app => app.url === 'https://app.soumaijia.cn/'));
});

test('Meta Description 达到 Bing/Google 推荐长度区间（避免过短告警）', () => {
    assert.ok(zhConfig.ui.pageDescription.length >= 100, `中文描述过短: ${zhConfig.ui.pageDescription.length}`);
    assert.ok(enConfig.ui.pageDescription.length >= 130 && enConfig.ui.pageDescription.length <= 165, `英文描述长度异常: ${enConfig.ui.pageDescription.length}`);
});

test('三语主站预渲染文件（/, /en/, /zh-hant/）均存在且不含 Vue 占位符', () => {
    for (const [rel, expectedText, expectedLang] of [
        ['index.html', /阿布/, 'html_lang: zh-CN'],
        ['en/index.html', /Abu Studio/, 'html_lang: en'],
        ['zh-hant/index.html', /阿布/, 'html_lang: zh-TW']
    ]) {
        const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        assert.ok(html.includes(expectedLang), `${rel} 缺少 ${expectedLang}`);
        assert.match(html, /hreflang_en: \/en\//);
        const match = html.match(/<!-- PRERENDER:START -->([\s\S]*?)<!-- PRERENDER:END -->/);
        assert.ok(match, `${rel} 应存在 PRERENDER 标记`);
        assert.doesNotMatch(match[1], /\{\{\s*config\./);
        assert.match(match[1], expectedText);
    }
});

test('14 个中英双语高价值 SEO 专题页与独立 JSON-LD 均已完整生成且合法', () => {
    assert.equal(seoPagesData.groups.length, 7);
    for (const group of seoPagesData.groups) {
        for (const lang of ['zh', 'en']) {
            const rel = path.join(group[lang].path.replace(/^\/+/, ''), 'index.html');
            const abs = path.join(ROOT, rel);
            assert.ok(fs.existsSync(abs), `缺少专题页 ${rel}`);
            const html = fs.readFileSync(abs, 'utf8');
            assert.match(html, /layout: seo-page/);
            assert.match(html, /hreflang_zh:/);
            assert.match(html, /hreflang_en:/);

            const jsonLdFile = path.join(ROOT, '_includes', 'seo-jsonld', `${group.id}-${lang}.html`);
            assert.ok(fs.existsSync(jsonLdFile), `缺少专题页 JSON-LD ${jsonLdFile}`);
            const rawLd = fs.readFileSync(jsonLdFile, 'utf8')
                .replace(/^<script type="application\/ld\+json">\n/, '')
                .replace(/\n<\/script>\n?$/, '');
            const parsed = JSON.parse(rawLd);
            const types = parsed['@graph'].map(n => n['@type']);
            assert.ok(types.includes('BreadcrumbList'), `${rel} 缺少 BreadcrumbList`);
            assert.ok(types.includes('FAQPage'), `${rel} 缺少 FAQPage`);
        }
    }
});

test('静态资源打包产物、IndexNow 密钥文件与专题页 CSS 均符合工程规范', () => {
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/dist/studio.min.css')));
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/dist/studio-modules.min.js')));

    const key = siteConfig.verification.indexNowKey;
    assert.ok(key, '应配置 IndexNow 密钥');
    const keyFile = path.join(ROOT, `${key}.txt`);
    assert.ok(fs.existsSync(keyFile), `缺少 ${key}.txt`);
    assert.equal(fs.readFileSync(keyFile, 'utf8').trim(), key);

    const seoCss = fs.readFileSync(path.join(ROOT, 'assets/css/seo-pages.css'), 'utf8');
    const root = postcss.parse(seoCss, { from: 'assets/css/seo-pages.css' });
    root.walkDecls('font-size', (decl) => {
        const val = decl.value.trim();
        const pxMatch = val.match(/^(\d+(?:\.\d+)?)px$/);
        const remMatch = val.match(/^(\d*\.\d+|\d+)rem$/);
        if (pxMatch) assert.ok(parseFloat(pxMatch[1]) >= 12, `seo-pages.css 字号 ${val} 小于 12px`);
        if (remMatch) assert.ok(parseFloat(remMatch[1]) * 16 >= 11.99, `seo-pages.css 字号 ${val} 小于 0.75rem`);
    });
    root.walkDecls('grid-template-columns', (decl) => {
        assert.notEqual(decl.value.trim(), '1fr', 'seo-pages.css 禁止裸 1fr 单列网格');
    });
});
