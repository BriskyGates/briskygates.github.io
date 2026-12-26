'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { escapeHtml } = require('./escape');

function yamlString(value) {
    return JSON.stringify(String(value ?? ''));
}

function buildPageJsonLd(group, lang, siteConfig, lastMod) {
    const page = group[lang];
    const siteUrl = siteConfig.siteUrl;
    const isEn = lang === 'en';
    const pageUrl = `${siteUrl}${page.path}`;
    const homeUrl = isEn ? `${siteUrl}/en/` : `${siteUrl}/`;
    const homeLabel = isEn ? 'Abu Studio' : '阿布软件工作室';
    const sectionLabel = group.category === 'case'
        ? (isEn ? 'Case Studies' : '工程案例')
        : (isEn ? 'Services' : '工程服务');

    const graph = [
        {
            '@type': 'BreadcrumbList',
            '@id': `${pageUrl}#breadcrumb`,
            itemListElement: [
                {
                    '@type': 'ListItem',
                    position: 1,
                    name: homeLabel,
                    item: homeUrl
                },
                {
                    '@type': 'ListItem',
                    position: 2,
                    name: sectionLabel,
                    item: `${homeUrl}#${group.category === 'case' ? 'case-studies' : 'services'}`
                },
                {
                    '@type': 'ListItem',
                    position: 3,
                    name: page.h1,
                    item: pageUrl
                }
            ]
        },
        {
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: page.title,
            description: page.description,
            inLanguage: isEn ? 'en' : 'zh-CN',
            dateModified: lastMod,
            isPartOf: { '@id': `${siteUrl}/#website` },
            breadcrumb: { '@id': `${pageUrl}#breadcrumb` }
        }
    ];

    if (page.schemaType === 'Service') {
        graph.push({
            '@type': 'Service',
            '@id': `${pageUrl}#service`,
            name: page.h1,
            serviceType: page.serviceType,
            description: page.description,
            url: pageUrl,
            areaServed: ['CN', 'US', 'SG', 'HK', 'TW'],
            provider: {
                '@type': 'Organization',
                '@id': `${siteUrl}/#organization`,
                name: isEn ? 'Abu Studio' : '阿布软件工作室',
                url: siteUrl
            }
        });
    } else if (page.schemaType === 'SoftwareArticle') {
        graph.push(
            {
                '@type': 'SoftwareApplication',
                '@id': `${siteConfig.ecosystem.glideUrl}#software`,
                name: isEn ? 'Glide' : 'Glide 妙划',
                applicationCategory: 'UtilitiesApplication',
                operatingSystem: 'macOS 13+',
                softwareVersion: '1.1.45',
                url: siteConfig.ecosystem.glideUrl,
                sameAs: siteConfig.ecosystem.glideLegacyUrls || [],
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD'
                },
                author: {
                    '@type': 'Person',
                    '@id': `${siteUrl}/#person`,
                    name: isEn ? siteConfig.author.nameEn : siteConfig.author.nameZh
                }
            },
            {
                '@type': 'TechArticle',
                '@id': `${pageUrl}#article`,
                headline: page.h1,
                description: page.description,
                inLanguage: isEn ? 'en' : 'zh-CN',
                datePublished: siteConfig.dates?.created || lastMod,
                dateModified: lastMod,
                mainEntityOfPage: pageUrl,
                author: {
                    '@type': 'Person',
                    '@id': `${siteUrl}/#person`,
                    name: isEn ? siteConfig.author.nameEn : siteConfig.author.nameZh,
                    url: siteUrl
                }
            }
        );
    } else {
        graph.push({
            '@type': 'TechArticle',
            '@id': `${pageUrl}#article`,
            headline: page.h1,
            description: page.description,
            inLanguage: isEn ? 'en' : 'zh-CN',
            datePublished: siteConfig.dates?.created || lastMod,
            dateModified: lastMod,
            mainEntityOfPage: pageUrl,
            author: {
                '@type': 'Person',
                '@id': `${siteUrl}/#person`,
                name: isEn ? siteConfig.author.nameEn : siteConfig.author.nameZh,
                url: siteUrl
            }
        });
    }

    if (Array.isArray(page.faq) && page.faq.length) {
        graph.push({
            '@type': 'FAQPage',
            '@id': `${pageUrl}#faq`,
            mainEntity: page.faq.map(item => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a
                }
            }))
        });
    }

    return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}\n</script>\n`;
}

function renderSeoPageBody(group, lang, allGroups, siteConfig) {
    const page = group[lang];
    const altLang = lang === 'en' ? 'zh' : 'en';
    const altPage = group[altLang];
    const isEn = lang === 'en';
    const homeHref = isEn ? '/en/' : '/';
    const e = escapeHtml;

    const primaryAttrs = page.heroCtaPrimary.external
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
    const secondaryAttrs = page.heroCtaSecondary.external
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';

    const metricsHtml = (page.metrics || []).map(metric =>
        `<li class="seo-metric-card"><span class="seo-metric-value">${e(metric.value)}</span><span class="seo-metric-label">${e(metric.label)}</span></li>`
    ).join('');

    const sectionsHtml = (page.sections || []).map(sec => {
        const paragraphs = (sec.paragraphs || []).map(p => `<p>${e(p)}</p>`).join('');
        const list = (sec.list || []).length
            ? `<ul class="seo-list">${sec.list.map(item => `<li>${e(item)}</li>`).join('')}</ul>`
            : '';
        return `<section class="seo-section"><h2>${e(sec.heading)}</h2>${paragraphs}${list}</section>`;
    }).join('\n');

    const comp = page.comparison;
    const compHtml = comp ? `<section class="seo-section">
        <h2>${e(comp.heading)}</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead><tr>${comp.columns.map(col => `<th scope="col">${e(col)}</th>`).join('')}</tr></thead>
                <tbody>${comp.rows.map(row => `<tr><th scope="row">${e(row[0])}</th>${row.slice(1).map(cell => `<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
        </div>
    </section>` : '';

    const faqHtml = (page.faq || []).length ? `<section class="seo-section" aria-labelledby="seo-faq-heading">
        <h2 id="seo-faq-heading">${isEn ? 'Frequently Asked Questions' : '常见问题解答'}</h2>
        <div class="seo-faq-list">
            ${page.faq.map((item, idx) => `<details class="seo-faq-item"${idx === 0 ? ' open' : ''}><summary>${e(item.q)}</summary><p>${e(item.a)}</p></details>`).join('')}
        </div>
    </section>` : '';

    const relatedCards = (page.relatedIds || [])
        .map(id => allGroups.find(g => g.id === id))
        .filter(Boolean)
        .map(rel => {
            const target = rel[lang];
            const tag = rel.category === 'case'
                ? (isEn ? 'Case Study' : '工程案例')
                : (isEn ? 'Service' : '服务专题');
            return `<a class="seo-related-card" href="${e(target.path)}">
                <span class="seo-related-tag">${e(tag)}</span>
                <strong>${e(target.h1)}</strong>
                <span>${e(target.description.slice(0, isEn ? 110 : 54))}…</span>
            </a>`;
        }).join('');

    const relatedHtml = relatedCards ? `<section class="seo-section" aria-labelledby="seo-related-heading">
        <h2 id="seo-related-heading">${isEn ? 'Related Services & Case Studies' : '延伸阅读：相关服务与工程案例'}</h2>
        <div class="seo-related-grid">${relatedCards}</div>
    </section>` : '';

    const diagnosticHtml = isEn ? `<section class="seo-diagnostic-cta" aria-labelledby="seo-diag-heading">
        <span class="seo-diagnostic-badge">Zero-Risk Technical Fit Check</span>
        <h2 id="seo-diag-heading">Skip the Long RFP — Send 3 Redacted Sample Files for a Free Benchmark Run</h2>
        <p>Before committing budget, test how a production pipeline handles your hardest edge cases:</p>
        <ol class="seo-diagnostic-steps">
            <li>Pick 3 redacted files where your current parser, RAG, or reconciliation breaks (scanned PDFs, tables, contracts, or ledgers).</li>
            <li>Share your expected output or failure screenshot in a 15-minute triage call.</li>
            <li>Get a concrete root-cause breakdown and fixed-scope delivery boundary—direct with the engineer who writes the code.</li>
        </ol>
        <div class="seo-actions">
            <a class="seo-btn-primary" href="/en/#contact">Send 3 Sample Files / Book 15-Min Triage</a>
            <a class="seo-btn-secondary" href="/en/#case-studies">Try Interactive Sandbox First</a>
        </div>
    </section>` : `<section class="seo-diagnostic-cta" aria-labelledby="seo-diag-heading">
        <span class="seo-diagnostic-badge">零风险起步 · 先验真再合作</span>
        <h2 id="seo-diag-heading">不用写长篇需求文档——挑 3 份最头疼的脱敏样稿，免费跑一遍定位卡点</h2>
        <p>与其反复开会空谈方案，不如直接拿你们最容易出错的真实材料做一次快速验真：</p>
        <ol class="seo-diagnostic-steps">
            <li>挑 1–3 份去掉敏感信息的难啃样稿（跨页扫描 PDF 表格、容易引错期的研报、对不平的账单或双版本合同）。</li>
            <li>标注你期望拿到的理想结果，约 15 分钟直接和写代码的阿布本人在线对齐。</li>
            <li>当场明确根因出在哪一步、能否用确定性工程解决，以及固定边界的验收方式。</li>
        </ol>
        <div class="seo-actions">
            <a class="seo-btn-primary" href="/#contact">发样稿 / 约 15 分钟澄清需求</a>
            <a class="seo-btn-secondary" href="/#case-studies">先去主页试玩互动核验台</a>
        </div>
    </section>`;

    const homeLabel = isEn ? 'Home' : '首页';
    const sectionLabel = group.category === 'case'
        ? (isEn ? 'Case Studies' : '工程案例')
        : (isEn ? 'Services' : '工程服务');

    return `<header class="seo-header">
    <div class="seo-header-inner">
        <a class="seo-brand" href="${homeHref}">
            <img src="/assets/img/favicon.svg" alt="" width="28" height="28">
            <span lang="en">Abu Studio</span>
        </a>
        <nav class="seo-nav" aria-label="${isEn ? 'Primary Navigation' : '主导航'}">
            <a href="${homeHref}">${isEn ? 'Studio Home' : '工作室主页'}</a>
            <a href="${homeHref}#case-studies">${isEn ? 'Interactive Labs' : '交互案例台'}</a>
            <a href="${homeHref}#contact">${isEn ? 'Contact' : '联系合作'}</a>
            <a class="seo-lang-switch" href="${e(altPage.path)}" hreflang="${altLang === 'en' ? 'en' : 'zh-Hans'}">${altLang === 'en' ? 'English' : '简体中文'}</a>
        </nav>
    </div>
</header>
<main class="seo-main" id="main-content">
    <nav aria-label="${isEn ? 'Breadcrumb' : '面包屑导航'}">
        <ol class="seo-breadcrumb">
            <li><a href="${homeHref}">${homeLabel}</a></li>
            <li aria-hidden="true">/</li>
            <li><a href="${homeHref}#${group.category === 'case' ? 'case-studies' : 'services'}">${sectionLabel}</a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">${e(page.h1)}</li>
        </ol>
    </nav>
    <article>
        <header class="seo-hero">
            <p class="seo-eyebrow">${e(page.eyebrow)}</p>
            <h1>${e(page.h1)}</h1>
            <p class="seo-lead">${e(page.lead)}</p>
            <div class="seo-actions">
                <a class="seo-btn-primary" href="${e(page.heroCtaPrimary.href)}"${primaryAttrs}>${e(page.heroCtaPrimary.label)}</a>
                <a class="seo-btn-secondary" href="${e(page.heroCtaSecondary.href)}"${secondaryAttrs}>${e(page.heroCtaSecondary.label)}</a>
            </div>
        </header>
        <ul class="seo-metrics" aria-label="${isEn ? 'Key Delivery Metrics' : '核心交付指标'}">${metricsHtml}</ul>
        ${sectionsHtml}
        ${compHtml}
        ${faqHtml}
        ${diagnosticHtml}
        ${relatedHtml}
    </article>
</main>
<footer class="seo-footer">
    <div class="seo-footer-inner">
        <span>© 2026 ${isEn ? 'Abu Studio · Shanghai One-Person Software Company (OPC)' : '阿布软件工作室 · 上海一人公司（OPC）'}</span>
        <div class="seo-footer-links">
            <a href="${homeHref}">${isEn ? 'Studio Home' : '主页'}</a>
            <a href="${e(siteConfig.ecosystem.glideUrl)}" target="_blank" rel="noopener noreferrer">Glide (glidemac.com)</a>
            <a href="${e(siteConfig.ecosystem.crossleadsUrl)}" target="_blank" rel="noopener noreferrer">CrossLeads</a>
            <a href="${e(siteConfig.ecosystem.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="/llms.txt">llms.txt</a>
        </div>
    </div>
</footer>`;
}

function generateSeoPages(rootDir, seoPagesData, siteConfig, lastMod) {
    const groups = seoPagesData.groups || [];
    const includesDir = path.join(rootDir, '_includes', 'seo-jsonld');
    fs.mkdirSync(includesDir, { recursive: true });

    const generatedEntries = [];

    for (const group of groups) {
        const zhPath = group.zh.path;
        const enPath = group.en.path;

        for (const lang of ['zh', 'en']) {
            const page = group[lang];
            const includeName = `seo-jsonld/${group.id}-${lang}.html`;
            const jsonLdHtml = buildPageJsonLd(group, lang, siteConfig, lastMod);
            fs.writeFileSync(path.join(rootDir, '_includes', includeName), jsonLdHtml);

            const frontMatter = [
                '---',
                'layout: seo-page',
                `title: ${yamlString(page.title)}`,
                `description: ${yamlString(page.description)}`,
                `html_lang: ${lang === 'en' ? 'en' : 'zh-CN'}`,
                `og_locale: ${lang === 'en' ? 'en_US' : 'zh_CN'}`,
                `page_canonical: ${page.path}`,
                `hreflang_zh: ${zhPath}`,
                `hreflang_en: ${enPath}`,
                `hreflang_default: ${enPath}`,
                `json_ld_include: ${includeName}`,
                `permalink: ${page.path}`,
                '---',
                ''
            ].join('\n');

            const bodyHtml = renderSeoPageBody(group, lang, groups, siteConfig);
            const relFilePath = path.join(page.path.replace(/^\/+/, ''), 'index.html');
            const absFilePath = path.join(rootDir, relFilePath);
            fs.mkdirSync(path.dirname(absFilePath), { recursive: true });
            fs.writeFileSync(absFilePath, frontMatter + bodyHtml + '\n');

            generatedEntries.push({
                id: group.id,
                lang,
                path: page.path,
                filePath: relFilePath,
                alternates: [
                    { hreflang: 'zh-Hans', path: zhPath },
                    { hreflang: 'en', path: enPath },
                    { hreflang: 'x-default', path: enPath }
                ],
                priority: group.category === 'service' ? '0.9' : '0.85',
                changefreq: 'weekly',
                lastmod: lastMod
            });
        }
    }

    return generatedEntries;
}

module.exports = {
    generateSeoPages,
    renderSeoPageBody,
    buildPageJsonLd
};
