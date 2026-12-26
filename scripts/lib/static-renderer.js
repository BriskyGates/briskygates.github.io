'use strict';

const { escapeHtml, stripHtml } = require('./escape');
const { renderStudioHero, renderDeliveryStory } = require('../../assets/js/studio-home');
const { renderStudioProducts } = require('../../assets/js/studio-products');
const { renderCasebook } = require('../../assets/js/casebook');

const DEFAULT_TOPICS = {
    zh: [
        { label: '企业级 RAG 架构交付', href: '/services/enterprise-rag/' },
        { label: '财务对账与合同比对 AI', href: '/services/finance-reconciliation-contract-ai/' },
        { label: '复杂 PDF 文档智能', href: '/services/document-intelligence/' },
        { label: 'AI 自动化工程顾问', href: '/services/ai-automation/' },
        { label: '26 张财报表格还原实测', href: '/cases/financial-pdf-table-restoration/' },
        { label: '金融研报 RAG 案例', href: '/cases/financial-report-rag/' },
        { label: 'Glide macOS 分屏手记', href: '/cases/glide-macos-window-manager/' },
        { label: 'English', href: '/en/' },
        { label: '繁體中文', href: '/zh-hant/' }
    ],
    en: [
        { label: 'Enterprise RAG Development', href: '/en/services/enterprise-rag/' },
        { label: 'Reconciliation & Contract AI', href: '/en/services/automated-reconciliation-contract-review/' },
        { label: 'Document Processing & PDF API', href: '/en/services/document-intelligence/' },
        { label: 'AI Automation Consultant', href: '/en/services/ai-automation-consultant/' },
        { label: 'PDF-to-Markdown 26-Table Benchmark', href: '/en/cases/convert-pdf-to-markdown-for-llm/' },
        { label: 'Financial Report RAG Case', href: '/en/cases/financial-report-rag/' },
        { label: 'Glide macOS Window Manager', href: '/en/cases/glide-macos-window-manager/' },
        { label: '简体中文', href: '/' },
        { label: '繁體中文', href: '/zh-hant/' }
    ],
    'zh-Hant': [
        { label: '企業級 RAG 架構交付', href: '/services/enterprise-rag/' },
        { label: '財務對賬與合同比對 AI', href: '/services/finance-reconciliation-contract-ai/' },
        { label: '複雜 PDF 文檔智能', href: '/services/document-intelligence/' },
        { label: 'AI 自動化工程顧問', href: '/services/ai-automation/' },
        { label: '26 張財報表格還原實測', href: '/cases/financial-pdf-table-restoration/' },
        { label: '金融研報 RAG 案例', href: '/cases/financial-report-rag/' },
        { label: 'Glide macOS 分屏手記', href: '/cases/glide-macos-window-manager/' },
        { label: '简体中文', href: '/' },
        { label: 'English', href: '/en/' }
    ]
};

// Render the same first screen and case studies readers will see after Vue loads.
function renderAppShell(config, lang = 'zh') {
    const { ui, profile, skills, contact, services } = config;
    const e = escapeHtml;
    const productsId = ui.brief.enabled ? 'products' : 'showcase';
    const nav = ui.nav.map(item =>
        `<a class="nav-item" href="#${e(item.id)}">${e(item.label)}</a>`
    ).join('');
    const items = group => (group?.items || []).map(item =>
        `<li><strong>${e(item.title)}</strong> · ${e(stripHtml(item.description))}</li>`
    ).join('');

    const topicKey = lang === 'en' || lang === 'plain-en'
        ? 'en'
        : (lang === 'zh-Hant' || lang === 'plain-Hant' ? 'zh-Hant' : 'zh');
    const topicLabel = topicKey === 'en'
        ? 'Services, Case Studies & Editions'
        : (topicKey === 'zh-Hant' ? '深度專題與語言版本' : '深度专题与语言版本');
    const topicLinks = DEFAULT_TOPICS[topicKey].map(t =>
        `<a class="site-footer-topic-link" href="${e(t.href)}">${e(t.label)}</a>`
    ).join('');

    return `<div class="app-shell-inner studio-homepage">
        <header class="studio-header"><div class="studio-header-inner">
            <a href="#home" class="studio-brand"><img src="/assets/img/favicon.svg" alt="" width="29" height="29"><span class="brand-handle" lang="en">Abu Studio</span></a>
            <nav class="sidebar-nav" aria-label="${e(ui.studio.navigation)}">${nav}</nav>
        </div></header>
        <main class="main-view" id="main-content">
            <div class="studio-hero-slot">${renderStudioHero(config, lang)}</div>
            <section id="${productsId}" class="bento-card--products studio-product-slot">${renderStudioProducts(config, lang)}</section>
            <div class="studio-cases-slot">${renderCasebook(config, lang)}</div>
            ${renderDeliveryStory(config)}
            <section id="studio-library" class="studio-library">
                <header class="library-heading"><h2>${e(ui.studio.libraryTitle)}</h2><p>${e(stripHtml(profile.greeting.description))}</p></header>
                <details id="skills" class="library-chapter"><summary>${e(skills.title)}</summary><ul class="library-page">${items(skills)}</ul></details>
                <details class="library-chapter"><summary>${e(services.title)}</summary><ul id="services" class="library-page">${items(services)}</ul></details>
            </section>
            <section id="contact" class="content-section"><div class="section-head"><h2>${e(contact.form.title)}</h2><p>${e(contact.form.subtitle)}</p></div></section>
            <footer class="site-footer">
                <nav class="site-footer-topics" aria-label="${e(topicLabel)}">
                    <p class="site-footer-topics__label">${e(topicLabel)}</p>
                    <div class="site-footer-topics__list">${topicLinks}</div>
                </nav>
            </footer>
        </main>
    </div>`;
}

module.exports = { renderAppShell, DEFAULT_TOPICS };
