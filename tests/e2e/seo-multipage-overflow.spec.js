'use strict';

const { test, expect } = require('@playwright/test');
const seoPagesData = require('../../assets/data/seoPages.json');
const enConfig = require('../../assets/data/homeConfig.en.json');
const expectedEnHero = enConfig.hero?.title || enConfig.profile.heroTitle;

const ALL_SEO_TOPIC_ROUTES = seoPagesData.groups.flatMap(group => [
    { name: `${group.id} (zh)`, path: group.zh.path, lang: 'zh-CN', altPath: group.en.path },
    { name: `${group.id} (en)`, path: group.en.path, lang: 'en', altPath: group.zh.path }
]);

test.describe('独立多语言主页 (/en/, /zh-hant/) 静态化与运行时验证', () => {
    test('/en/ 无需 ?lang=en 直接渲染英文版，图片完整且 320px 零溢出', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        const response = await page.goto('/en/');
        expect(response.status()).toBe(200);

        await page.waitForFunction((expected) => {
            const title = document.querySelector('.hero-title');
            const langBtn = document.querySelector('.lang-dropdown .lang-btn');
            return Boolean(
                title &&
                (title.textContent || '').includes(expected) &&
                langBtn &&
                (langBtn.textContent || '').includes('English')
            );
        }, expectedEnHero);

        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/$/);
        await expect(page.locator('link[rel="alternate"][hreflang="zh-Hans"]')).toHaveCount(1);
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

        const brokenImages = await page.evaluate(() => {
            return [...document.querySelectorAll('img[src]')]
                .filter(img => img.offsetParent !== null)
                .filter(img => img.complete && img.naturalWidth === 0)
                .map(img => img.getAttribute('src'));
        });
        expect(brokenImages).toEqual([]);

        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(scrollWidth).toBeLessThanOrEqual(320);
    });

    test('/zh-hant/ 无需 ?lang=zh-Hant 直接渲染繁体中文且 320px 零溢出', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        const response = await page.goto('/zh-hant/');
        expect(response.status()).toBe(200);

        await page.waitForFunction(() => {
            const el = document.querySelector('.lang-dropdown .lang-btn');
            return el && el.textContent.includes('繁體中文');
        });

        await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/zh-hant\/$/);

        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(scrollWidth).toBeLessThanOrEqual(320);
    });
});

test.describe('10 个中英双语 SEO 专题落地页 320px/1280px 渲染与元数据验收', () => {
    for (const route of ALL_SEO_TOPIC_ROUTES) {
        test(`${route.name} (${route.path}) 元数据完整且 320px 零横向溢出`, async ({ page }) => {
            await page.setViewportSize({ width: 320, height: 640 });
            const response = await page.goto(route.path);
            expect(response.status()).toBe(200);

            await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
            await expect(page.locator('h1')).toBeVisible();

            const desc = await page.locator('meta[name="description"]').getAttribute('content');
            expect((desc || '').length).toBeGreaterThanOrEqual(100);

            await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(route.path.replace(/\//g, '\\/') + '$'));
            await expect(page.locator('link[rel="alternate"][hreflang="zh-Hans"]')).toHaveCount(1);
            await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
            await expect(page.locator(`a.seo-lang-switch[href="${route.altPath}"]`)).toBeVisible();

            const jsonLdValid = await page.evaluate(() => {
                const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
                if (!scripts.length) return false;
                return scripts.every(s => {
                    try {
                        const obj = JSON.parse(s.textContent || '');
                        return Array.isArray(obj['@graph']) && obj['@graph'].length >= 3;
                    } catch (_) {
                        return false;
                    }
                });
            });
            expect(jsonLdValid).toBe(true);

            const overflow = await page.evaluate(() => ({
                doc: document.documentElement.scrollWidth,
                body: document.body.scrollWidth
            }));
            expect(overflow.doc).toBeLessThanOrEqual(320);
            expect(overflow.body).toBeLessThanOrEqual(320);
        });
    }
});
