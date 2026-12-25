'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const CSS_FILES = [
    'assets/css/style.css',
    'assets/css/studio-home.css',
    'assets/css/studio-products.css',
    'assets/css/casebook.css',
    'assets/css/case-documents.css',
    'assets/css/case-ledger.css',
    'assets/css/case-tools.css',
    'assets/css/studio-library.css'
];

const MODULE_JS_FILES = [
    'assets/js/studio-home.js',
    'assets/js/studio-products.js',
    'assets/js/case-documents.js',
    'assets/js/case-ledger.js',
    'assets/js/case-tools.js',
    'assets/js/casebook.js'
];

function minifyCssSafe(css) {
    return css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\r\n?/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{2,}/g, '\n')
        .trim() + '\n';
}

function shortHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
}

/**
 * 合并 8 个 CSS 与 6 个模块 JS，将首屏静态请求从 17 个压缩至 5 个，
 * 同时保持 app-core.js 与 main.js 独立加载顺序以 100% 兼容既有契约与测试。
 */
function buildAssetBundles(rootDir) {
    const distDir = path.join(rootDir, 'assets', 'dist');
    fs.mkdirSync(distDir, { recursive: true });

    const combinedCss = CSS_FILES.map(rel => {
        const raw = fs.readFileSync(path.join(rootDir, rel), 'utf8');
        return `/* ${rel} */\n${raw}`;
    }).join('\n');
    const minifiedCss = minifyCssSafe(combinedCss);
    const cssHash = shortHash(minifiedCss);
    fs.writeFileSync(path.join(distDir, 'studio.min.css'), minifiedCss);

    const combinedJs = MODULE_JS_FILES.map(rel => {
        const raw = fs.readFileSync(path.join(rootDir, rel), 'utf8').trim();
        return `/* ${rel} */\n${raw};\n`;
    }).join('\n');
    const jsHash = shortHash(combinedJs);
    fs.writeFileSync(path.join(distDir, 'studio-modules.min.js'), combinedJs);

    return {
        cssHash,
        jsHash,
        cssBytes: Buffer.byteLength(minifiedCss),
        jsBytes: Buffer.byteLength(combinedJs)
    };
}

module.exports = {
    CSS_FILES,
    MODULE_JS_FILES,
    buildAssetBundles
};
