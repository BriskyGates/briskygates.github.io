'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');

const ROOT = path.join(__dirname, '..');
const { renderStudioHero, renderDeliveryStory } = require('../assets/js/studio-home');
const { renderStudioProducts } = require('../assets/js/studio-products');
const { renderAppShell } = require('../scripts/lib/static-renderer');

const LANG_FILES = {
    zh: 'assets/data/homeConfig.json',
    'zh-Hant': 'assets/data/homeConfig.zh-Hant.json',
    plain: 'assets/data/homeConfig.plain.json',
    'plain-Hant': 'assets/data/homeConfig.plain-Hant.json',
    en: 'assets/data/homeConfig.en.json',
    'plain-en': 'assets/data/homeConfig.plain-en.json'
};

function parseHex(hex) {
    const h = hex.replace('#', '').trim();
    if (h.length === 3) {
        return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function luminance([r, g, b]) {
    const f = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(fgHex, bgHex) {
    const l1 = luminance(parseHex(fgHex));
    const l2 = luminance(parseHex(bgHex));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('6 语言配置与预渲染产物均已同步至 Glide v1.1.45 四合一定位且移除未开放的视觉圈选描述', () => {
    const retiredTerms = [/画圈即搜/, /畫圈即搜/, /圈出屏幕/, /圈出螢幕/, /Circle-to-Search/i, /Vision OCR/i];
    const files = [
        ...Object.values(LANG_FILES),
        'index.html',
        'llms.txt',
        'llms-full.txt',
        'llms-full.en.txt',
        'README.md'
    ];
    for (const rel of files) {
        const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        for (const rx of retiredTerms) {
            assert.equal(rx.test(content), false, `${rel} 不应再包含已下线的特性描述 ${rx}`);
        }
        assert.match(content, /1\.1\.45/, `${rel} 应包含 Glide 最新版本 1.1.45`);
    }
});

test('6 语言渲染输出满足产品舞台、能力胶囊、交付手记与英文副标题契约', () => {
    for (const [lang, rel] of Object.entries(LANG_FILES)) {
        const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
        const hero = renderStudioHero(cfg, lang);
        const products = renderStudioProducts(cfg, lang);
        const delivery = renderDeliveryStory(cfg, lang);
        const shell = renderAppShell(cfg, lang);

        assert.match(hero, /class="delivery-entry" href="#glide-delivery"/);
        assert.match(delivery, /Glide <span>1\.1\.8<\/span>/);
        assert.match(delivery, /1\.1\.45/);
        assert.match(delivery, /class="delivery-step-num"[^>]*>01</);
        assert.match(delivery, /class="delivery-step-num"[^>]*>03</);
        assert.match(delivery, /data-delivery-route="💬"/);
        assert.match(delivery, /data-delivery-route="📦"/);

        const tileCount = (products.match(/bento-product-tile/g) || []).length;
        assert.equal(tileCount, 2, `${lang} 应渲染 2 张旗舰产品面板`);
        assert.match(products, /id="feature-tab-glide"[^>]*>Glide<\/button>/);
        assert.match(products, /id="feature-tab-freight"[^>]*>CrossLeads<\/button>/);
        assert.match(products, /id="launch-glide"/);
        assert.match(products, /id="launch-freight"/);
        assert.match(products, /class="studio-feature-pills"/);
        assert.match(products, /class="glide-shot-menubar"/);
        assert.match(products, /class="glide-shot-snapzone"/);
        assert.match(products, /id="project-viewer"/);

        if (lang === 'en' || lang === 'plain-en') {
            assert.match(cfg.projects.items[0].description, /gesture|windows/i);
            assert.match(cfg.projects.items[1].description, /buyers|trade data/i);
        }
        assert.ok(shell.length > 4000);
    }
});

test('核心样式表满足 PostCSS 语法、>=12px 字号底线与移动端 minmax(0, 1fr) 防溢出契约', () => {
    const cssFiles = [
        'assets/css/studio-home.css',
        'assets/css/studio-products.css',
        'assets/css/studio-library.css'
    ];
    for (const rel of cssFiles) {
        const css = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        const root = postcss.parse(css, { from: rel });
        root.walkDecls('font-size', (decl) => {
            const val = decl.value.trim();
            const pxMatch = val.match(/^(\d+(?:\.\d+)?)px$/);
            const remMatch = val.match(/^(\d*\.\d+|\d+)rem$/);
            if (pxMatch) {
                assert.ok(parseFloat(pxMatch[1]) >= 12, `${rel}:${decl.source.start.line} 字号 ${val} 小于 12px`);
            }
            if (remMatch) {
                assert.ok(parseFloat(remMatch[1]) * 16 >= 11.99, `${rel}:${decl.source.start.line} 字号 ${val} 小于 0.75rem`);
            }
        });
        root.walkDecls('grid-template-columns', (decl) => {
            assert.notEqual(decl.value.trim(), '1fr', `${rel}:${decl.source.start.line} 禁止裸 1fr 单列网格`);
        });
    }
});

test('全站新增与重构的 UI 色彩组合 100% 满足 WCAG AA (>= 4.5:1) 对比度标准', () => {
    const pairs = [
        ['顶栏导航默认态', '#48505a', '#eff1f4', 4.5],
        ['顶栏导航激活胶囊', '#16191d', '#ffffff', 4.5],
        ['语言切换按钮', '#16191d', '#ffffff', 4.5],
        ['语言菜单当前项', '#174a51', '#eaf3f3', 4.5],
        ['首屏交付手记胶囊', '#174a51', '#ecf4f5', 4.5],
        ['移动端底栏默认态', '#48505a', '#fafaf9', 4.5],
        ['移动端底栏激活态', '#174a51', '#e4eff0', 4.5],
        ['Glide 平台徽章', '#dbe6ff', '#1f2a52', 4.5],
        ['Glide 能力胶囊', '#ecf2ff', '#1c264b', 4.5],
        ['Glide 暗色摘要', '#dae4fc', '#111833', 4.5],
        ['Glide 主按钮', '#121a33', '#ffffff', 4.5],
        ['Glide 状态栏文字', '#eef4ff', '#141c3c', 4.5],
        ['CrossLeads 平台徽章', '#15493c', '#f5faf7', 4.5],
        ['CrossLeads 能力胶囊', '#164639', '#f6fbf8', 4.5],
        ['CrossLeads 摘要', '#244b3f', '#e3efe7', 4.5],
        ['CrossLeads 主按钮', '#ffffff', '#144b3e', 4.5],
        ['CrossLeads 官网按钮', '#13463a', '#f4faf6', 4.5],
        ['CrossLeads 采购商卡片标题', '#fcfff9', '#16493d', 4.5],
        ['CrossLeads 采购商卡片标签', '#c4ead7', '#16493d', 4.5],
        ['CrossLeads 核验胶囊', '#e6f7ee', '#1f5c4e', 4.5],
        ['产品分段切换默认态', '#49525d', '#e9edf1', 4.5],
        ['产品分段切换激活态', '#111827', '#ffffff', 4.5],
        ['战绩指标数值', '#16191d', '#ffffff', 4.5],
        ['战绩指标说明', '#48505a', '#ffffff', 4.5],
        ['交付手记步骤序号', '#174a51', '#e4eff0', 4.5],
        ['交付手记 v1.1.45 演进框', '#24373b', '#ffffff', 4.5],
        ['工作室手册卡片正文', '#1e2328', '#f6f8f9', 4.5],
        ['联系档期徽章', '#174a51', '#edf4f5', 4.5],
        ['联系提交主按钮', '#ffffff', '#174a51', 4.5]
    ];
    for (const [label, fg, bg, min] of pairs) {
        const ratio = contrastRatio(fg, bg);
        assert.ok(ratio >= min, `${label} (${fg} / ${bg}) 对比度 ${ratio.toFixed(2)} 低于 ${min}`);
    }
});
