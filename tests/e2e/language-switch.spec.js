const { test, expect } = require('@playwright/test');

const cfgZH = require('../../assets/data/homeConfig.json');
const cfgEN = require('../../assets/data/homeConfig.en.json');
const cfgHant = require('../../assets/data/homeConfig.zh-Hant.json');
const cfgPlain = require('../../assets/data/homeConfig.plain.json');
const cfgPlainHant = require('../../assets/data/homeConfig.plain-Hant.json');
const cfgPlainEN = require('../../assets/data/homeConfig.plain-en.json');

const heroTitle = cfg => cfg.hero?.title || cfg.profile.heroTitle;
const heroEN = heroTitle(cfgEN);
const heroHant = heroTitle(cfgHant);
const heroPlain = heroTitle(cfgPlain);
const heroPlainHant = heroTitle(cfgPlainHant);
const heroPlainEN = heroTitle(cfgPlainEN);

async function waitForAppReady(page) {
    await page.waitForFunction(() => {
        const title = document.querySelector('.hero-title');
        return title && title.textContent.length > 4 && !title.textContent.includes('{{');
    });
}

async function openLangMenu(page) {
    await page.locator('.sidebar-footer .lang-btn').click();
    await expect(page.locator('.sidebar-footer .lang-menu')).toBeVisible();
}

async function selectLanguage(page, label) {
    await openLangMenu(page);
    await page.getByRole('option', { name: label, exact: true }).click();
    await waitForAppReady(page);
}

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.removeItem('preferredLanguage');
    });
});

test('默认加载简体中文并显示语言下拉', async ({ page }) => {
    await page.goto('/');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toBeVisible();
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('简体中文');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page).toHaveTitle(/阿布/);
});

test('下拉列表可选择繁体中文', async ({ page }) => {
    await page.goto('/');
    await waitForAppReady(page);

    await selectLanguage(page, '繁體中文');

    await expect(page.locator('.hero-title')).toContainText(heroHant);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('繁體中文');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
    await expect(page).toHaveURL(/lang=zh-Hant/);
});

test('下拉列表可选择大白话', async ({ page }) => {
    await page.goto('/?lang=zh-Hant');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroHant);

    await selectLanguage(page, '大白话');

    await expect(page.locator('.hero-title')).toContainText(heroPlain);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('大白话');
    await expect(page).toHaveURL(/lang=plain/);
});

test('下拉列表可选择英文', async ({ page }) => {
    await page.goto('/?lang=plain-Hant');
    await waitForAppReady(page);

    await selectLanguage(page, 'English');

    await expect(page.locator('.hero-title')).toContainText(heroEN);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('English');
    await expect(page).toHaveURL(/lang=en/);
});

test('下拉列表可选择大白話·繁', async ({ page }) => {
    await page.goto('/?lang=plain');
    await waitForAppReady(page);

    await selectLanguage(page, '大白話·繁');

    await expect(page.locator('.hero-title')).toContainText(heroPlainHant);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('大白話·繁');
    await expect(page).toHaveURL(/lang=plain-Hant/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
});

test('下拉列表可选择 Plain English', async ({ page }) => {
    await page.goto('/?lang=en');
    await waitForAppReady(page);

    await selectLanguage(page, 'Plain English');

    await expect(page.locator('.hero-title')).toContainText(heroPlainEN);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('Plain English');
    await expect(page).toHaveURL(/lang=plain-en/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('下拉列表可切回简体中文', async ({ page }) => {
    await page.goto('/?lang=en');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroEN);

    await selectLanguage(page, '简体中文');

    await expect(page.locator('.hero-title')).not.toContainText(heroEN);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('简体中文');
    await expect(page).not.toHaveURL(/lang=en/);
    const url = new URL(page.url());
    expect(url.searchParams.get('lang')).toBeNull();
});

test('URL 参数 lang=en 直接加载英文', async ({ page }) => {
    await page.goto('/?lang=en');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroEN);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('English');
});

test('URL 参数 lang=plain 直接加载大白话', async ({ page }) => {
    await page.goto('/?lang=plain');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroPlain);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('大白话');
});

test('URL 参数 lang=plain-Hant 直接加载大白話·繁', async ({ page }) => {
    await page.goto('/?lang=plain-Hant');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroPlainHant);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('大白話·繁');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
});

test('URL 参数 lang=plain-en 直接加载 Plain English', async ({ page }) => {
    await page.goto('/?lang=plain-en');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroPlainEN);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('Plain English');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('大白话版本与主站统一六段结构，不展示技术长流程', async ({ page }) => {
    await page.goto('/?lang=plain');
    await waitForAppReady(page);

    await expect(page.locator('#showcase')).toBeVisible();
    await expect(page.locator('#enterprise')).toBeVisible();
    await expect(page.locator('#partner')).toBeVisible();
    await expect(page.locator('#contact')).toBeVisible();
    await expect(page.locator('#flow-rag')).toHaveCount(0);
});

test('URL 参数 lang=zh-Hant 直接加载繁体中文', async ({ page }) => {
    await page.goto('/?lang=zh-Hant');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).toContainText(heroHant);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('繁體中文');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
});

test('无 URL 参数时始终默认加载简体中文 (避免 localStorage 污染主页)', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem('preferredLanguage', 'en');
    });

    await page.goto('/');
    await waitForAppReady(page);

    await expect(page.locator('.hero-title')).not.toContainText(heroEN);
    await expect(page.locator('.hero-title')).toBeVisible();
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('简体中文');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
});

test('浏览器后退应同步页面语言', async ({ page }) => {
    await page.goto('/');
    await waitForAppReady(page);

    await selectLanguage(page, '繁體中文');
    await expect(page.locator('.hero-title')).toContainText(heroHant);

    await page.goBack();
    await waitForAppReady(page);
    await expect(page.locator('.hero-title')).not.toContainText(heroHant);
    await expect(page.locator('.lang-dropdown .lang-btn').first()).toContainText('简体中文');
});

test('当前语言在菜单中显示勾选状态', async ({ page }) => {
    await page.goto('/');
    await waitForAppReady(page);

    await openLangMenu(page);

    const activeItem = page.locator('.sidebar-footer .lang-menu__item--active');
    await expect(activeItem).toHaveCount(1);
    await expect(activeItem).toContainText('简体中文');
    await expect(activeItem.locator('.lang-menu__check')).toBeVisible();
});
