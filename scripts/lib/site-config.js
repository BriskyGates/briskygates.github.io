'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '../..');
const CONFIG_PATH = path.join(ROOT, 'site.config.json');

function normalizeSiteUrl(raw) {
    const cleaned = String(raw || '').trim().replace(/\/+$/, '');
    if (!cleaned) {
        throw new Error('site.config.json 缺少有效的 siteUrl');
    }
    const parsed = new URL(cleaned);
    if (!['https:', 'http:'].includes(parsed.protocol)) {
        throw new Error(`siteUrl 必须使用 http/https 协议: ${cleaned}`);
    }
    return parsed.origin;
}

function loadSiteConfig() {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8').replace(/^\uFEFF/, '');
    const data = JSON.parse(raw);
    const customDomain = String(data.customDomain || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    const siteUrl = customDomain
        ? normalizeSiteUrl(`https://${customDomain}`)
        : normalizeSiteUrl(data.siteUrl);
    const host = new URL(siteUrl).host;

    return {
        ...data,
        customDomain,
        siteUrl,
        host
    };
}

function getGitLastMod(relativePaths = []) {
    const fallback = new Date().toISOString().slice(0, 10);
    const validPaths = relativePaths.filter(rel => fs.existsSync(path.join(ROOT, rel)));
    if (!validPaths.length) {
        return fallback;
    }
    try {
        const out = execFileSync(
            'git',
            ['log', '-1', '--format=%cs', '--', ...validPaths],
            { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
        ).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : fallback;
    } catch (_) {
        return fallback;
    }
}

module.exports = {
    ROOT,
    loadSiteConfig,
    normalizeSiteUrl,
    getGitLastMod
};
