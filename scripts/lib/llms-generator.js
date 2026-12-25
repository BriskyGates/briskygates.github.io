'use strict';

const { stripHtml } = require('./escape');
const { loadSiteConfig } = require('./site-config');

function renderProjectBlock(project, indent = '') {
    const lines = [
        `${indent}### ${project.title}`
    ];
    if (project.subtitle) {
        lines.push(`${indent}- 副标题: ${project.subtitle}`);
    }
    if (project.how) {
        lines.push(`${indent}- 怎么解: ${project.how}`);
    }
    if (project.description) {
        lines.push(`${indent}- 描述: ${project.description}`);
    }
    if (project.tags && project.tags.length) {
        lines.push(`${indent}- 标签: ${project.tags.join(', ')}`);
    }
    if (project.highlights && project.highlights.length) {
        lines.push(`${indent}- 亮点:`);
        project.highlights.forEach(h => lines.push(`${indent}  - ${h}`));
    }
    return lines.join('\n');
}

/**
 * 生成根目录 llms.txt（符合 llmstxt.org 规范，统一从 site.config.json 读取绝对 URL）
 */
function generateLlmsTxt(zhConfig, siteConfigArg, seoPagesData) {
    const siteConfig = siteConfigArg || loadSiteConfig();
    const siteUrl = siteConfig.siteUrl;
    const eco = siteConfig.ecosystem || {};
    const groups = seoPagesData?.groups || [];

    const serviceLines = groups
        .filter(g => g.category === 'service')
        .flatMap(g => [
            `- [${g.zh.h1}](${siteUrl}${g.zh.path})`,
            `- [${g.en.h1} (EN)](${siteUrl}${g.en.path})`
        ]);

    const caseLines = groups
        .filter(g => g.category === 'case')
        .flatMap(g => [
            `- [${g.zh.h1}](${siteUrl}${g.zh.path})`,
            `- [${g.en.h1} (EN)](${siteUrl}${g.en.path})`
        ]);

    return [
        `# ${siteConfig.siteName?.zh || '阿布软件工作室 · 一人公司（OPC）'}`,
        '',
        '> 阿布（BriskyGates）在上海以一人公司（OPC）的方式经营软件工作室，独立研发原生 macOS 与外贸 SaaS 软件，并为企业私有化交付高确定性的 RAG、文档智能与 AI 自动化工程系统。',
        '',
        '阿布（BriskyGates）独立研发两款自研软件产品，并为企业交付高确定性的 AI 与数据工程系统：',
        `- **Glide 妙划（v1.1.45，macOS 13+ 原生 Swift 6）**：将八向鼠标/触控板手势、外接滚轮独立反向与 120Hz 平滑滚动、21 种窗口吸附分屏 + Option 任意位置拖移与近角缩放、免驱侧键映射、7 维游戏防误触以及零录屏权限的 Option+Tab 窗口切换器合进一个约 25–50 MB 常驻工具，核心功能永久免费（${eco.glideUrl || 'https://www.glidemac.com/'}）。`,
        `- **CrossLeads 搜买家（外贸获客 Web SaaS）**：从全球海关提单与公开商业数据匹配真实海外采购商、补全企业画像并核验关键决策人联系方式、沉淀团队潜客池，支持多语种开发信起草与原文/译文对照跟进回复（${eco.crossleadsUrl || 'https://app.soumaijia.cn/'}）。`,
        '- **企业工程案例与互动核验台**：官网提供金融研报时效权威引用检索、复杂扫描 PDF 表格坐标还原、交易自动对账留痕和多工具任务编排的在线交互案例。',
        '',
        '## 核心能力',
        '',
        '- Enterprise RAG 架构与向量检索、时效与权威重排 Rerank（P95 320ms）',
        '- AI 自动化工作流与多智能体 MCP 工具编排、可审计工程流水线',
        '- 文档智能（Document Intelligence）：PDF 底层坐标解析、OCR-VL、去水印、版面分析与结构化表格抽取',
        '- 企业级 Bot：高并发社群风控、担保交易自动对账、飞书与邮件办公自动化',
        '- FastAPI 微服务、Celery 异步队列、Docker 容器化私有部署与 50 份真实脏样本基准集验收',
        '',
        '## 专题服务与工程案例页',
        '',
        ...serviceLines,
        ...caseLines,
        '',
        '## 多语言主站与机器可读数据源',
        '',
        `- [简体中文主页](${siteUrl}/)`,
        `- [English Homepage](${siteUrl}/en/)`,
        `- [繁體中文主頁](${siteUrl}/zh-hant/)`,
        `- [中文完整履历（纯文本）](${siteUrl}/llms-full.txt)`,
        `- [英文完整履历（纯文本）](${siteUrl}/llms-full.en.txt)`,
        `- [中文站点配置 JSON](${siteUrl}/assets/data/homeConfig.json)`,
        `- [英文站点配置 JSON](${siteUrl}/assets/data/homeConfig.en.json)`,
        '',
        '## 合作方向',
        '',
        '- 企业 AI 智能体与知识库问答（Enterprise RAG Consulting）',
        '- 行业文档 RAG 系统（金融研报/公告）',
        '- 文档处理管线（Scanned PDF / OCR / ETL）',
        '- AI 自动化顾问、Bot 与办公自动化',
        '- Python 架构与常年技术顾问',
        '',
        '## Optional',
        '',
        `- [English summary](${siteUrl}/llms-full.en.txt)`
    ].join('\n') + '\n';
}

/**
 * 生成 llms-full.txt 纯文本履历（供 AI / 爬虫读取）
 */
function generateLlmsFull(config, lang = 'zh', siteConfigArg) {
    const siteConfig = siteConfigArg || loadSiteConfig();
    const siteUrl = siteConfig.siteUrl;
    const ui = config.ui || {};
    const profile = config.profile || {};
    const lines = [];

    lines.push(`# ${ui.pageTitle || profile.name}`);
    lines.push('');
    lines.push(`> ${ui.pageDescription || ''}`);
    lines.push('');
    lines.push('## 个人简介');
    lines.push('');
    lines.push(`- 姓名: ${profile.name}`);
    lines.push(`- 状态: ${profile.status}`);
    lines.push(`- 标语: ${profile.tagline}`);
    lines.push(`- 定位: ${profile.heroTitle}`);
    lines.push(`- 介绍: ${stripHtml(profile.greeting?.description || profile.greeting?.text || '')}`);
    if (profile.heroChips?.length) {
        lines.push(`- 技术关键词: ${profile.heroChips.join(', ')}`);
    }
    if (profile.stats?.length) {
        lines.push(`- 数据: ${profile.stats.map(s => `${s.number} ${s.label}`).join(' · ')}`);
    }
    lines.push('');

    const story = ui.studio?.deliveryStory;
    if (story) {
        lines.push(`## ${story.eyebrow} · ${story.title}`, '', story.intro, '');
        for (const step of story.steps) lines.push(`### ${step.title}`, step.body, '');
        const deliveryHref = lang === 'en' ? `${siteUrl}/en/#glide-delivery` : `${siteUrl}/#glide-delivery`;
        lines.push(`[${story.entryLabel}](${deliveryHref})`, '');
    }

    if (config.featured?.items?.length) {
        lines.push(`## ${config.featured.title}`);
        lines.push('');
        lines.push(config.featured.subtitle || '');
        lines.push('');
        config.featured.items.forEach(p => {
            lines.push(renderProjectBlock(p));
            lines.push('');
        });
    }

    if (config.businessFlows?.flows?.length) {
        lines.push(`## ${config.businessFlows.title || '业务流'}`);
        lines.push('');
        if (config.businessFlows.subtitle) {
            lines.push(config.businessFlows.subtitle);
            lines.push('');
        }
        config.businessFlows.flows.forEach(flow => {
            lines.push(`### ${flow.title}`);
            if (flow.subtitle) lines.push(flow.subtitle);
            lines.push('');
            if (flow.persona) lines.push(`- 读者画像: ${flow.persona}`);
            if (flow.oneLiner) lines.push(`- 一句话: ${flow.oneLiner}`);
            if (flow.persona || flow.oneLiner) lines.push('');
            (flow.nodes || []).forEach(node => {
                lines.push(`#### ${node.stage} · ${node.painPoint}`);
                if (node.painDetail) lines.push(node.painDetail);
                lines.push('');
                (node.projects || []).forEach(p => {
                    lines.push(renderProjectBlock(p, ''));
                    lines.push('');
                });
            });
        });
    }

    if (config.experience?.items?.length) {
        lines.push(`## ${config.experience.title}`);
        lines.push('');
        lines.push(config.experience.subtitle || '');
        lines.push('');
        config.experience.items.forEach(item => {
            lines.push(`### ${item.period} — ${item.title}`);
            lines.push(item.description);
            if (item.tags?.length) {
                lines.push(`标签: ${item.tags.join(', ')}`);
            }
            lines.push('');
        });
    }

    if (config.skills?.items?.length) {
        lines.push(`## ${config.skills.title}`);
        lines.push('');
        lines.push(stripHtml(config.skills.motto || ''));
        lines.push('');
        config.skills.items.forEach(skill => {
            lines.push(`### ${skill.title}`);
            lines.push(skill.description);
            if (skill.tags?.length) {
                lines.push(`标签: ${skill.tags.join(', ')}`);
            }
            lines.push('');
        });
    }

    if (config.services?.items?.length) {
        lines.push(`## ${config.services.title}`);
        lines.push('');
        config.services.items.forEach(service => {
            lines.push(`### ${service.title} [${service.badge}]`);
            lines.push(service.description);
            if (service.technologies?.length) {
                lines.push(`技术: ${service.technologies.join(', ')}`);
            }
            lines.push('');
        });
    }

    if (config.projects?.items?.length) {
        lines.push(`## ${config.projects.title || '自研上线软件 · 独立产品'}`);
        lines.push('');
        if (config.projects.subtitle) {
            lines.push(`> ${config.projects.subtitle}`);
            lines.push('');
        }
        config.projects.items.forEach(p => {
            lines.push(`### ${p.name} (${p.platform})`);
            lines.push(`- 官网/体验链接: ${p.url}`);
            lines.push(`- 本地仓库: ${p.repo}`);
            lines.push(`- 状态: ${p.badge}`);
            lines.push(`- 概述: ${p.title}`);
            lines.push(`- 详情: ${p.description}`);
            if (p.tags && p.tags.length) {
                lines.push(`- 标签: ${p.tags.join(', ')}`);
            }
            lines.push('');
        });
    }

    if (config.projects?.innovation) {
        const inv = config.projects.innovation;
        lines.push(`## ${inv.title}`);
        lines.push('');
        lines.push(inv.text);
        lines.push('');
    }

    if (config.contact?.support) {
        const sup = config.contact.support;
        lines.push(`## ${sup.badge || '创作者认证'}`);
        lines.push('');
        lines.push(`- 平台: ${sup.platform}`);
        lines.push(`- 认证主页: ${sup.url}`);
        lines.push(`- 说明: ${sup.text}`);
        lines.push('');
    }

    lines.push('## 机器可读数据源');
    lines.push('');
    lines.push(`- 站点: ${siteUrl}/`);
    lines.push(`- English Site: ${siteUrl}/en/`);
    lines.push(`- 繁體中文站: ${siteUrl}/zh-hant/`);
    lines.push(`- 中文配置 JSON: ${siteUrl}/assets/data/homeConfig.json`);
    lines.push(`- 英文配置 JSON: ${siteUrl}/assets/data/homeConfig.en.json`);
    lines.push(`- llms.txt: ${siteUrl}/llms.txt`);
    lines.push(`- 语言: ${lang}`);

    return lines.join('\n').trim() + '\n';
}

/**
 * 生成 README.md（GitHub 仓库首页展示，内容与 llms-full 同源）
 */
function generateReadme(config, siteConfigArg) {
    const siteConfig = siteConfigArg || loadSiteConfig();
    const ui = config.ui || {};
    const profile = config.profile || {};
    const siteUrl = siteConfig.siteUrl;
    const header = [
        `[🌐 在线主页](${siteUrl}/) · [English](${siteUrl}/en/) · [部署与开发文档](DEPLOY.md)`,
        '',
        `<!-- 本文件由 npm run build 根据 assets/data/homeConfig.json 与 site.config.json 自动生成，请勿手改 -->`,
        ''
    ].join('\n');
    const body = generateLlmsFull(config, 'zh', siteConfig);
    const footer = [
        '',
        '---',
        '',
        `**${profile.name || '阿布'}** · ${ui.pageDescription || ''}`,
        '',
        `- 站点：${siteUrl}/`,
        `- English：${siteUrl}/en/`,
        `- 爱发电：${config.contact?.support?.url || siteConfig.ecosystem?.afdianUrl || 'https://afdian.com/a/abuai'}`,
        `- 仓库：${siteConfig.ecosystem?.repoUrl || 'https://github.com/BriskyGates/briskygates.github.io'}`,
        `- 修改内容请编辑 \`assets/data/homeConfig.json\` 或 \`site.config.json\`，然后执行 \`npm run build\` 并推送`
    ].join('\n');
    return header + body + footer;
}

module.exports = { generateLlmsTxt, generateLlmsFull, generateReadme };
