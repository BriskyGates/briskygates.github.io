'use strict';

/**
 * 向 IndexNow（Bing / Yandex / Naver / Seznam）推送站点全部标准 HTML URL。
 * 用法：
 *   node scripts/submit-indexnow.js --dry-run   # 仅校对将要推送的 payload，不发网络请求
 *   node scripts/submit-indexnow.js             # 正式向 https://api.indexnow.org/indexnow 提交
 */

const fs = require('node:fs');
const path = require('node:path');
const { ROOT, loadSiteConfig } = require('./lib/site-config');

function extractSitemapUrls(sitemapXml) {
    const urls = [];
    const rx = /<loc>([^<]+)<\/loc>/g;
    let match;
    while ((match = rx.exec(sitemapXml)) !== null) {
        urls.push(match[1].trim());
    }
    return urls;
}

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const siteConfig = loadSiteConfig();
    const key = String(siteConfig.verification?.indexNowKey || '').trim();
    if (!key) {
        throw new Error('site.config.json 未配置 verification.indexNowKey');
    }

    const keyFilePath = path.join(ROOT, `${key}.txt`);
    if (!fs.existsSync(keyFilePath)) {
        throw new Error(`缺少 IndexNow 验证文件 ${key}.txt，请先运行 npm run build`);
    }

    const sitemapPath = path.join(ROOT, 'sitemap.xml');
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    const urlList = extractSitemapUrls(sitemapXml);
    if (!urlList.length) {
        throw new Error('sitemap.xml 中未找到任何可推送 URL');
    }

    const payload = {
        host: siteConfig.host,
        key,
        keyLocation: `${siteConfig.siteUrl}/${key}.txt`,
        urlList
    };

    if (dryRun) {
        console.log('[IndexNow dry-run] Payload ready:');
        console.log(JSON.stringify(payload, null, 2));
        return;
    }

    const response = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`IndexNow 提交失败 (HTTP ${response.status}): ${text}`);
    }

    console.log(`IndexNow 提交成功 (HTTP ${response.status})，共推送 ${urlList.length} 个 URL 至 ${siteConfig.host}`);
}

main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
});
