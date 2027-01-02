'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');

const ROOT = path.join(__dirname, '..');
const {
    renderStudioHero,
    renderEnterpriseSection,
    renderPartnerSection,
    renderDeliveryStory
} = require('../assets/js/studio-home');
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

test('6 语言配置均不包含已下线的视觉圈选描述', () => {
    const retiredTerms = [/画圈即搜/, /畫圈即搜/, /圈出屏幕/, /圈出螢幕/, /Circle-to-Search/i, /Vision OCR/i];
    for (const rel of Object.values(LANG_FILES)) {
        const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        for (const rx of retiredTerms) {
            assert.equal(rx.test(content), false, `${rel} 不应再包含已下线的特性描述 ${rx}`);
        }
    }
});

test('6 语言渲染输出满足 5 秒首屏、双旗舰并排、企业交付、合伙共创与折叠交付手记契约', () => {
    for (const [lang, rel] of Object.entries(LANG_FILES)) {
        const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
        const hero = renderStudioHero(cfg, lang);
        const products = renderStudioProducts(cfg, lang);
        const enterprise = renderEnterpriseSection(cfg, lang);
        const partner = renderPartnerSection(cfg, lang);
        const delivery = renderDeliveryStory(cfg, lang);
        const shell = renderAppShell(cfg, lang);

        // S1 Hero: eyebrow, H1, CTAs, 4 stats, 3 quick-router paths
        assert.match(hero, /id="studio-main-title"/);
        assert.match(hero, /id="hero-primary-cta"/);
        assert.match(hero, /id="hero-secondary-cta"/);
        assert.match(hero, /class="studio-stats"/);
        const pathCount = (hero.match(/class="hero-path-card"/g) || []).length;
        assert.equal(pathCount, 3, `${lang} 应渲染 3 个访客分流卡片`);

        // S2 Products: BOTH Glide and CrossLeads visible side-by-side (neither hidden)
        const tileCount = (products.match(/bento-product-tile/g) || []).length;
        assert.equal(tileCount, 2, `${lang} 应同时渲染 2 张旗舰产品卡片`);
        assert.doesNotMatch(products, /data-feature-panel="freight"[^>]*\bhidden\b/, `${lang} CrossLeads 不应被隐藏在 tab 后`);
        assert.match(products, /glide-in-motion\.webp/);
        assert.match(products, /crossleads-at-sea\.webp/);
        assert.match(products, /id="launch-glide"/);
        assert.match(products, /id="launch-freight"/);
        assert.match(products, /class="studio-feature-pills"/);
        assert.match(products, /id="project-viewer"/);

        // S3 Enterprise Overview
        assert.match(enterprise, /id="enterprise"/);
        const pillarCount = (enterprise.match(/class="enterprise-pillar-card"/g) || []).length;
        assert.equal(pillarCount, 3, `${lang} 应渲染 3 个企业交付支柱卡片`);
        assert.match(enterprise, /class="enterprise-process-bar"/);

        // S4 OPC Co-Build Partner Section
        assert.match(partner, /id="partner"/);
        assert.match(partner, /partner-card--mine/);
        assert.match(partner, /partner-card--yours/);
        const modeCount = (partner.match(/class="partner-mode-card"/g) || []).length;
        assert.equal(modeCount, 3, `${lang} 应渲染 3 个合伙共创模式卡片`);

        // S5 Folded Glide Craft Note inside #studio-library
        assert.match(delivery, /Glide <span>1\.1\.8<\/span>/);
        assert.match(delivery, /class="delivery-step-num"[^>]*>01</);
        assert.match(delivery, /class="delivery-step-num"[^>]*>03</);
        assert.match(delivery, /data-delivery-route="💬"/);
        assert.match(delivery, /data-delivery-route="📦"/);

        // Static prerender shell covers all 6 sections
        assert.match(shell, /id="showcase"/);
        assert.match(shell, /id="enterprise"/);
        assert.match(shell, /id="partner"/);
        assert.match(shell, /id="glide-delivery"/);
        assert.match(shell, /id="contact"/);
        assert.ok(shell.length > 4000);
    }
});

test('核心样式表满足 PostCSS 语法、>=12px 字号底线与移动端 minmax(0, 1fr) 防溢出契约', () => {
    const cssFiles = [
        'assets/css/studio-home.css',
        'assets/css/studio-products.css',
        'assets/css/studio-library.css',
        'assets/css/casebook.css'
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

test('全站 Apple 极简与双旗舰 UI 色彩组合 100% 满足 WCAG AA (>= 4.5:1) 对比度标准', () => {
    const pairs = [
        ['主画布主文案', '#16191d', '#fafaf9', 4.5],
        ['主画布次文案', '#525866', '#fafaf9', 4.5],
        ['白底卡片次文案', '#525866', '#ffffff', 4.5],
        ['顶栏导航默认态', '#48505a', '#eff1f4', 4.5],
        ['顶栏导航激活胶囊', '#16191d', '#ffffff', 4.5],
        ['语言切换按钮', '#16191d', '#ffffff', 4.5],
        ['语言菜单当前项', '#174a51', '#eaf3f3', 4.5],
        ['首屏身份状态胶囊', '#174a51', '#edf4f5', 4.5],
        ['首屏主按钮与意图激活态', '#ffffff', '#174a51', 4.5],
        ['首屏次按钮', '#16191d', '#ffffff', 4.5],
        ['移动端底栏默认态', '#48505a', '#fafaf9', 4.5],
        ['移动端底栏激活态', '#174a51', '#e4eff0', 4.5],
        ['Glide 深色标题与产品名 (P0 修复)', '#f6f8ff', '#111833', 4.5],
        ['Glide 平台徽章', '#dbe6ff', '#1f2a52', 4.5],
        ['Glide 能力胶囊', '#ecf2ff', '#1c264b', 4.5],
        ['Glide 暗色摘要', '#dae4fc', '#111833', 4.5],
        ['Glide 主按钮', '#121a33', '#ffffff', 4.5],
        ['Glide 官网按钮', '#eef3ff', '#1f2a52', 4.5],
        ['CrossLeads 浅色标题与产品名', '#11382e', '#eef5f0', 4.5],
        ['CrossLeads 平台徽章', '#15493c', '#ffffff', 4.5],
        ['CrossLeads 能力胶囊', '#164639', '#ffffff', 4.5],
        ['CrossLeads 摘要', '#23473c', '#eef5f0', 4.5],
        ['CrossLeads 主按钮', '#ffffff', '#144b3e', 4.5],
        ['CrossLeads 官网按钮', '#13463a', '#ffffff', 4.5],
        ['开场白预览文本', '#1e242b', '#f6f8f9', 4.5],
        ['一键复制成功反馈态', '#14593c', '#e7f4ee', 4.5],
        ['联系提交主按钮', '#ffffff', '#174a51', 4.5]
    ];
    for (const [label, fg, bg, min] of pairs) {
        const ratio = contrastRatio(fg, bg);
        assert.ok(ratio >= min, `${label} (${fg} / ${bg}) 对比度 ${ratio.toFixed(2)} 低于 ${min}`);
    }
});
