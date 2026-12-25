'use strict';

/**
 * 生成纯净 HTML 网页 sitemap.xml（含 xhtml:link 多语言 hreflang 关联与真实 lastmod）。
 * 注：llms.txt / llms-full.txt 经由 robots.txt 与 <link rel="describedby"> 供 AI 发现，不再混入 XML sitemap。
 */
function generateSitemap(siteUrl, entries) {
    const cleanBase = String(siteUrl || '').replace(/\/+$/, '');
    const defaultDate = new Date().toISOString().slice(0, 10);

    const urlBlocks = entries.map((entry) => {
        const {
            path: urlPath,
            priority = '0.8',
            changefreq = 'weekly',
            lastmod = defaultDate,
            alternates = []
        } = entry;
        const loc = urlPath === '/' ? `${cleanBase}/` : `${cleanBase}${urlPath}`;
        const altLines = alternates.map(alt => {
            const href = alt.path === '/' ? `${cleanBase}/` : `${cleanBase}${alt.path}`;
            return `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${href}"/>`;
        }).join('\n');

        return [
            '  <url>',
            `    <loc>${loc}</loc>`,
            altLines || null,
            `    <lastmod>${lastmod}</lastmod>`,
            `    <changefreq>${changefreq}</changefreq>`,
            `    <priority>${priority}</priority>`,
            '  </url>'
        ].filter(Boolean).join('\n');
    }).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlBlocks}
</urlset>
`;
}

const HOME_ALTERNATES = [
    { hreflang: 'zh-Hans', path: '/' },
    { hreflang: 'zh-Hant', path: '/zh-hant/' },
    { hreflang: 'en', path: '/en/' },
    { hreflang: 'x-default', path: '/en/' }
];

const DEFAULT_ENTRIES = [
    { path: '/', priority: '1.0', changefreq: 'weekly', alternates: HOME_ALTERNATES },
    { path: '/en/', priority: '1.0', changefreq: 'weekly', alternates: HOME_ALTERNATES },
    { path: '/zh-hant/', priority: '0.9', changefreq: 'weekly', alternates: HOME_ALTERNATES }
];

module.exports = { generateSitemap, DEFAULT_ENTRIES, HOME_ALTERNATES };
