'use strict';

const { stripHtml } = require('./escape');
const { loadSiteConfig } = require('./site-config');

const CLEAN_KNOWS_ABOUT = {
    zh: [
        'Enterprise RAG',
        'Retrieval-Augmented Generation',
        'Document Intelligence',
        'PDF Table Extraction',
        'OCR-VL Layout Analysis',
        'AI Automation',
        'Multi-Agent MCP Orchestration',
        'macOS Native Development (Swift 6)',
        'FastAPI & Celery Distributed Systems',
        '金融研报知识库',
        '企业级 RAG 私有化部署',
        '交易自动对账系统'
    ],
    en: [
        'Enterprise RAG',
        'RAG Consulting',
        'Retrieval-Augmented Generation',
        'Document Intelligence',
        'Scanned PDF Table Extraction',
        'AI Automation Consulting',
        'Multi-Agent MCP Orchestration',
        'macOS Window Manager Engineering (Swift 6)',
        'FastAPI & Celery Distributed Pipelines',
        'Financial Research Search'
    ]
};

/**
 * 生成完整多语言 JSON-LD 结构化数据：
 * Person + Organization + WebSite + ProfilePage + SoftwareApplication(x2) + ProfessionalService + ItemList
 */
function generateJsonLd(config, siteUrlArg, options = {}) {
    const siteConfig = options.siteConfig || loadSiteConfig();
    const siteUrl = (siteUrlArg || siteConfig.siteUrl || 'https://briskygates.github.io').replace(/\/+$/, '');
    const lang = options.lang || 'zh';
    const isEn = lang === 'en';
    const isHant = lang === 'zh-Hant';
    const pagePath = options.pagePath || (isEn ? '/en/' : (isHant ? '/zh-hant/' : '/'));
    const pageUrl = pagePath === '/' ? `${siteUrl}/` : `${siteUrl}${pagePath}`;
    const lastMod = options.lastMod || new Date().toISOString().slice(0, 10);
    const createdDate = siteConfig.dates?.created || '2026-06-07';

    const profile = config.profile || {};
    const ui = config.ui || {};
    const eco = siteConfig.ecosystem || {};

    const sameAs = Array.from(new Set([
        'https://github.com/briskygates',
        eco.glideUrl,
        ...(eco.glideLegacyUrls || []),
        eco.crossleadsUrl,
        eco.linguabriefUrl,
        eco.afdianUrl
    ].filter(Boolean)));

    const knowsAbout = isEn ? CLEAN_KNOWS_ABOUT.en : CLEAN_KNOWS_ABOUT.zh;

    const featuredProjects = (config.featured?.items || []).map(project => ({
        '@type': 'CreativeWork',
        name: project.title,
        description: project.description,
        keywords: (project.tags || []).join(', ')
    }));

    const offerCatalogItems = (config.services?.items || []).map(service => ({
        '@type': 'Offer',
        itemOffered: {
            '@type': 'Service',
            name: service.title,
            description: stripHtml(service.description || '')
        }
    }));

    const glideProject = (config.projects?.items || []).find(p => p.id === 'glide_ai');
    const crossleadsProject = (config.projects?.items || []).find(p => p.id === 'crossleads_soumaijia');

    const inLang = isEn ? 'en' : (isHant ? 'zh-Hant' : 'zh-CN');
    const orgName = profile.studioName || (isEn ? 'Abu Studio' : '阿布软件工作室');

    const graph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Person',
                '@id': `${siteUrl}/#person`,
                identifier: siteConfig.author?.handle || 'BriskyGates',
                name: profile.name || (isEn ? 'Abu' : '阿布'),
                alternateName: siteConfig.author?.alternateNames || ['阿布', 'Abu', 'BriskyGates'],
                description: stripHtml(profile.greeting?.description || ui.pageDescription || ''),
                jobTitle: profile.tagline,
                image: {
                    '@type': 'ImageObject',
                    url: `${siteUrl}/assets/img/og-cover.png`,
                    width: 1200,
                    height: 630
                },
                url: `${siteUrl}/`,
                homeLocation: {
                    '@type': 'Place',
                    name: isEn ? 'Shanghai, China' : '中国上海'
                },
                sameAs,
                knowsAbout,
                worksFor: { '@id': `${siteUrl}/#organization` }
            },
            {
                '@type': 'Organization',
                '@id': `${siteUrl}/#organization`,
                name: orgName,
                alternateName: 'Abu Studio',
                url: `${siteUrl}/`,
                logo: {
                    '@type': 'ImageObject',
                    url: `${siteUrl}/assets/img/icon-512.png`,
                    width: 512,
                    height: 512
                },
                founder: { '@id': `${siteUrl}/#person` },
                sameAs
            },
            {
                '@type': 'WebSite',
                '@id': `${siteUrl}/#website`,
                url: `${siteUrl}/`,
                name: ui.pageTitle || orgName,
                description: ui.pageDescription,
                publisher: { '@id': `${siteUrl}/#organization` },
                author: { '@id': `${siteUrl}/#person` },
                inLanguage: ['zh-Hans', 'zh-Hant', 'en']
            },
            {
                '@type': 'ProfilePage',
                '@id': `${pageUrl}#profilepage`,
                url: pageUrl,
                name: ui.pageTitle,
                description: ui.pageDescription,
                inLanguage: inLang,
                dateCreated: createdDate,
                dateModified: lastMod,
                mainEntity: { '@id': `${siteUrl}/#person` },
                isPartOf: { '@id': `${siteUrl}/#website` }
            },
            {
                '@type': 'SoftwareApplication',
                '@id': `${eco.glideUrl || 'https://www.glidemac.com/'}#software`,
                name: isEn ? 'Glide' : 'Glide 妙划',
                applicationCategory: 'UtilitiesApplication',
                operatingSystem: 'macOS 13+',
                softwareVersion: '1.1.45',
                description: stripHtml(glideProject?.description || ''),
                url: eco.glideUrl || 'https://www.glidemac.com/',
                sameAs: eco.glideLegacyUrls || [],
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD'
                },
                author: { '@id': `${siteUrl}/#person` },
                publisher: { '@id': `${siteUrl}/#organization` }
            },
            {
                '@type': 'SoftwareApplication',
                '@id': `${eco.crossleadsUrl || 'https://app.soumaijia.cn/'}#software`,
                name: isEn ? 'CrossLeads' : 'CrossLeads 搜买家',
                applicationCategory: 'BusinessApplication',
                operatingSystem: 'Web',
                description: stripHtml(crossleadsProject?.description || ''),
                url: eco.crossleadsUrl || 'https://app.soumaijia.cn/',
                author: { '@id': `${siteUrl}/#person` },
                publisher: { '@id': `${siteUrl}/#organization` }
            }
        ]
    };

    if (offerCatalogItems.length) {
        graph['@graph'].push({
            '@type': 'ProfessionalService',
            '@id': `${siteUrl}/#services`,
            name: orgName,
            url: pageUrl,
            image: `${siteUrl}/assets/img/og-cover.png`,
            description: ui.pageDescription,
            areaServed: ['CN', 'US', 'SG', 'HK', 'TW'],
            founder: { '@id': `${siteUrl}/#person` },
            hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: config.services?.title || (isEn ? 'Engineering Services' : '合作方式'),
                itemListElement: offerCatalogItems
            }
        });
    }

    if (featuredProjects.length) {
        graph['@graph'].push({
            '@type': 'ItemList',
            '@id': `${pageUrl}#featured-projects`,
            name: config.featured?.title || 'Featured Projects',
            itemListElement: featuredProjects.map((project, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: project
            }))
        });
    }

    return graph;
}

function renderJsonLdScript(config, siteUrl, options = {}) {
    const data = generateJsonLd(config, siteUrl, options);
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>\n`;
}

module.exports = { generateJsonLd, renderJsonLdScript };
