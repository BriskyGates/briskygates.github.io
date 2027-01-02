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
        `# ${siteConfig.siteName?.zh || '阿布软件工作室 · 上海一人公司（OPC）'}`,
        '',
        '> 阿布（BriskyGates），8 年 AI 全栈工程背景，在上海以一人公司（OPC）模式运作：独立研发原生 macOS 与外贸 SaaS 软件，为企业交付私有知识库、复杂 PDF 表格解析与自动化系统，并真诚寻找擅长流量、渠道或出海分发的商业伙伴共创落地。',
        '',
        '阿布（BriskyGates）独立研发多款自研软件产品，并为企业交付高确定性的 AI 与业务自动化系统：',
        `- **Glide 妙划（macOS 纯原生 Swift 轻量工具）**：集八向鼠标与触控板手势、外接滚轮独立反向与 120Hz 平滑滚动、21 种窗口吸附分屏 + Option 任意位置拖移缩放、免驱侧键映射与零录屏权限窗口切换器于一体；Apple 官方公证，14 个活跃日免费体验，核心功能永久免费，Pro 一次买断无订阅（${eco.glideUrl || 'https://www.glidemac.com/'}）。`,
        `- **CrossLeads 搜买家（外贸全链路自动获客软件）**：从全球海关提单与公开商业数据匹配真实海外采购商、核验关键决策人联系方式并沉淀团队潜客池，支持多语种开发信与双语对照跟进回复（${eco.crossleadsUrl || 'https://app.soumaijia.cn/'}）。`,
        ...(eco.file2qboUrl ? [`- **File2QBO（海外财税文档转换工具）**：复用自研表格与数学验平引擎，将银行账单 PDF 精准还原为 QuickBooks 标准导入格式（${eco.file2qboUrl}）。`] : []),
        '- **企业工程交付与在线验真台**：官网提供企业私有知识库、复杂扫描 PDF 表格提取、交易自动对账与多工具自动化编排的在线交互验真案例。',
        '- **流量 × 技术 OPC 合伙共创**：你管商业、流量与渠道分发，我负责从 0 到上线的全栈实现与长期迭代（支持现有产品联运分润、0→1 共创新产品、行业资源产品化）。',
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
        '- 流量 × 技术 OPC 合伙共创（产品联运分润 / 0→1 共创 / 行业资源产品化）',
        '- 企业私有知识库问答与原文溯源系统（Enterprise RAG）',
        '- 复杂扫描 PDF、财报表格还原与结构化抽取',
        '- 定制化业务自动化系统、飞书/企微协同与 Bot 流水线',
        '- 独立产品试用与交流（Glide 妙划 / CrossLeads 搜买家）',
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
        lines.push(`- 数据: ${profile.stats.map(s => `${s.value ?? s.number} ${s.label}`).join(' · ')}`);
    }
    lines.push('');

    if (config.hero?.subtitle) {
        lines.push(`- 核心主张: ${config.hero.subtitle}`);
        lines.push('');
    }

    if (config.moreProducts?.items?.length) {
        lines.push(`## ${config.moreProducts.title || '更多已落地作品'}`);
        lines.push('');
        config.moreProducts.items.forEach(item => {
            lines.push(`### ${item.name}${item.badge ? ` (${item.badge})` : ''}`);
            lines.push(`- 概述: ${item.summary}`);
            if (item.proof) lines.push(`- 实证: ${item.proof}`);
            if (item.url) lines.push(`- 链接: ${item.url}`);
            lines.push('');
        });
    }

    if (config.enterprise?.pillars?.length) {
        lines.push(`## ${config.enterprise.title || '企业交付能力'}`);
        lines.push('');
        if (config.enterprise.subtitle) {
            lines.push(config.enterprise.subtitle);
            lines.push('');
        }
        config.enterprise.pillars.forEach(p => {
            lines.push(`### ${p.title}${p.metric ? ` [${p.metric}]` : ''}`);
            lines.push(p.summary);
            if (p.outcome) lines.push(`- 价值: ${p.outcome}`);
            lines.push('');
        });
    }

    if (config.partner?.title) {
        lines.push(`## ${config.partner.title}`);
        lines.push('');
        if (config.partner.story) {
            lines.push(config.partner.story);
            lines.push('');
        }
        if (config.partner.iBring?.items?.length) {
            lines.push(`### ${config.partner.iBring.title}`);
            config.partner.iBring.items.forEach(i => lines.push(`- ${i}`));
            lines.push('');
        }
        if (config.partner.youBring?.items?.length) {
            lines.push(`### ${config.partner.youBring.title}`);
            config.partner.youBring.items.forEach(i => lines.push(`- ${i}`));
            lines.push('');
        }
        if (config.partner.modes?.length) {
            lines.push('### 共创模式');
            config.partner.modes.forEach(m => lines.push(`- **${m.title}**: ${m.desc}`));
            lines.push('');
        }
    }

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
