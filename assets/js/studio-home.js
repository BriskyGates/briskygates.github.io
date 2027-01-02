(function () {
    'use strict';

    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    function escape(value) {
        return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
    }

    function stripTags(value) {
        return String(value ?? '').replace(/<[^>]*>/g, '').trim();
    }

    function safeHref(value, fallback = '#contact') {
        const raw = String(value ?? '').trim();
        if (!raw) return fallback;
        if (raw.startsWith('#') || raw.startsWith('/')) return raw;
        try {
            const url = new URL(raw);
            return ['https:', 'http:'].includes(url.protocol) ? url.href : fallback;
        } catch {
            return fallback;
        }
    }

    function getPathIcon(id) {
        const key = String(id || '').toLowerCase();
        if (key === 'tools' || key === 'products') {
            return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>`;
        }
        if (key === 'enterprise' || key === 'kb' || key === 'doc' || key === 'auto') {
            return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 3 7.5 12 12 21 7.5 12 3"/><polyline points="3 12 12 16.5 21 12"/><polyline points="3 16.5 12 21 21 16.5"/></svg>`;
        }
        return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 11l2 2 4-4"/><path d="M8 11l-2 2-4-4"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3"/></svg>`;
    }

    function getPillarIcon(id) {
        const key = String(id || '').toLowerCase();
        if (key === 'kb') {
            return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="7.5" x2="16" y2="7.5"/><line x1="9" y1="11.5" x2="14" y2="11.5"/></svg>`;
        }
        if (key === 'doc') {
            return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2.5"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>`;
        }
        return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2.5 4 13.5 11.5 13.5 10.5 21.5 20 10.5 12.5 10.5 13 2.5"/></svg>`;
    }

    function getCheckIcon() {
        return `<svg class="partner-check-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
    }

    function getFallbackPaths(isEn, isHant) {
        if (isEn) {
            return [
                { id: 'tools', audience: 'Users & Buyers', title: 'Try Live Tools', summary: 'Glide for macOS and CrossLeads buyer finder running in production.', href: '#showcase', intentId: 'products' },
                { id: 'enterprise', audience: 'Teams & Ops', title: 'Enterprise AI & Custom Systems', summary: 'Private knowledge bases, complex PDF table extraction, and workflow automation.', href: '#enterprise', intentId: 'enterprise' },
                { id: 'partner', audience: 'Growth & Distribution', title: 'Traffic × Tech Co-Build', summary: 'You bring traffic, channels, or proven demand. I ship the full stack.', href: '#partner', intentId: 'partner' }
            ];
        }
        if (isHant) {
            return [
                { id: 'tools', audience: 'Mac / 外貿用戶', title: '體驗自研工具', summary: '直接試用 Glide 妙劃與搜買家兩款線上運行的獨立產品。', href: '#showcase', intentId: 'products' },
                { id: 'enterprise', audience: '企業與團隊', title: '企業 AI 與系統定制', summary: '私有知識庫、複雜 PDF 表格提取與自動化業務系統端到端交付。', href: '#enterprise', intentId: 'enterprise' },
                { id: 'partner', audience: '流量與商業夥伴', title: '流量 × 技術 合夥共創', summary: '你管商業、流量與客戶，我負責從 0 到上線的全棧實現。', href: '#partner', intentId: 'partner' }
            ];
        }
        return [
            { id: 'tools', audience: 'Mac / 外贸用户', title: '体验自研工具', summary: '直接试用 Glide 妙划与搜买家两款线上运行的独立产品。', href: '#showcase', intentId: 'products' },
            { id: 'enterprise', audience: '企业与团队', title: '企业 AI 与系统定制', summary: '私有知识库、复杂 PDF 表格提取与自动化业务系统端到端交付。', href: '#enterprise', intentId: 'enterprise' },
            { id: 'partner', audience: '流量与商业伙伴', title: '流量 × 技术 合伙共创', summary: '你管商业、流量与客户，我负责从 0 到上线的全栈实现。', href: '#partner', intentId: 'partner' }
        ];
    }

    function renderStudioHero(config, lang = 'zh') {
        const isEn = lang === 'en' || lang === 'plain-en';
        const isHant = lang === 'zh-Hant' || lang === 'plain-Hant';
        const hero = config?.hero || {};
        const profile = config?.profile || {};
        const eyebrow = hero.eyebrow || profile.status || config?.ui?.studio?.feature?.author || '';
        const title = hero.title || profile.heroTitle || profile.name || '';
        const subtitle = hero.subtitle || stripTags(profile.greeting?.description) || '';
        const primaryCta = hero.primaryCta || {
            label: config?.ui?.heroCtaPrimary || (isEn ? 'Explore Products' : '体验自研工具'),
            href: '#showcase'
        };
        const secondaryCta = hero.secondaryCta || {
            label: config?.ui?.heroCtaSecondary || (isEn ? 'Start a Conversation' : '聊聊合作'),
            href: '#contact'
        };
        const stats = Array.isArray(profile.stats) ? profile.stats.slice(0, 4) : [];
        const paths = Array.isArray(hero.paths) && hero.paths.length
            ? hero.paths
            : getFallbackPaths(isEn, isHant);

        const statsHtml = stats.length
            ? `<dl class="studio-stats" aria-label="${escape(config?.ui?.statsTitle || (isEn ? 'Track record' : '核心履历指标'))}">${stats.map(item =>
                `<div class="hero-stat-card"><dt>${escape(item.label)}</dt><dd>${escape(item.value ?? item.number ?? '')}</dd></div>`
            ).join('')}</dl>`
            : '';

        const pathsHtml = paths.length
            ? `<nav class="hero-paths" aria-label="${escape(isEn ? 'Choose your path' : (isHant ? '快速分流入口' : '快速分流入口'))}">${paths.map(item => {
                const href = safeHref(item.href, '#contact');
                const intentAttr = item.intentId ? ` data-intent-id="${escape(item.intentId)}"` : '';
                return `<a class="hero-path-card" href="${escape(href)}" data-hero-path="${escape(item.id || '')}"${intentAttr}>
                    <div class="hero-path-top">
                        <span class="hero-path-icon">${getPathIcon(item.id || item.icon)}</span>
                        ${item.audience ? `<span class="hero-path-audience">${escape(item.audience)}</span>` : ''}
                    </div>
                    <strong class="hero-path-title">${escape(item.title)}</strong>
                    <p class="hero-path-summary">${escape(item.summary)}</p>
                    <span class="hero-path-arrow" aria-hidden="true">→</span>
                </a>`;
            }).join('')}</nav>`
            : '';

        const primaryHref = safeHref(primaryCta.href, '#showcase');
        const secondaryHref = safeHref(secondaryCta.href, '#contact');

        return `<section id="home" class="studio-feature studio-hero" aria-labelledby="studio-main-title">
            <div class="studio-feature-intro">
                ${eyebrow ? `<p class="opc-status-pill"><span class="opc-status-dot" aria-hidden="true"></span><span>${escape(eyebrow)}</span></p>` : ''}
                <h1 class="hero-title" id="studio-main-title">${escape(title)}</h1>
                ${subtitle ? `<p class="hero-subtitle">${escape(subtitle)}</p>` : ''}
                <div class="hero-cta-row">
                    <a id="hero-primary-cta" class="hero-cta-primary" href="${escape(primaryHref)}"${primaryCta.intentId ? ` data-select-intent="${escape(primaryCta.intentId)}"` : ''}>${escape(primaryCta.label)}</a>
                    <a id="hero-secondary-cta" class="hero-cta-secondary" href="${escape(secondaryHref)}"${secondaryCta.intentId ? ` data-select-intent="${escape(secondaryCta.intentId)}"` : ''}>${escape(secondaryCta.label)}</a>
                </div>
            </div>
            ${statsHtml}
            ${pathsHtml}
        </section>`;
    }

    function getFallbackEnterprise(isEn, isHant) {
        if (isEn) {
            return {
                eyebrow: 'Enterprise Delivery',
                title: 'Production AI & Automation Systems',
                subtitle: 'Turn messy documents, scattered knowledge, and repetitive ops into auditable private software.',
                pillars: [
                    { id: 'kb', title: 'Private Knowledge Base', summary: 'Instant answers across internal PDFs and reports with verifiable page citations.', outcome: 'Trace every sentence back to the source page.', metric: 'Citation-backed', serviceHref: '/en/services/enterprise-rag/', serviceLabel: 'View details' },
                    { id: 'doc', title: 'Complex PDF & Table Extraction', summary: 'Convert scanned, stamped, multi-page tables into clean structured sheets.', outcome: 'Cut manual re-typing and cross-checking.', metric: 'Benchmark verified', serviceHref: '/en/services/document-intelligence/', serviceLabel: 'View details' },
                    { id: 'auto', title: 'Custom Workflow Automation', summary: '24/7 pipelines for reporting, reconciliation, alerts, and team tools.', outcome: 'Human-in-the-loop checkpoints for sensitive actions.', metric: 'Private deployment', serviceHref: '/en/services/ai-automation-consultant/', serviceLabel: 'View details' }
                ],
                processBar: {
                    label: 'Simple 3-step start',
                    steps: ['Send 1 redacted sample', '15-min feasibility alignment', 'Small milestone first, then full delivery'],
                    ctaLabel: 'Discuss an enterprise system',
                    intentId: 'enterprise'
                }
            };
        }
        return {
            eyebrow: isHant ? '企業 AI 與定制交付' : '企业 AI 与定制交付',
            title: isHant ? '把重複人工活，變成可驗收的私有軟件' : '把重复人工活，变成可验收的私有软件',
            subtitle: isHant ? '不賣概念，直接拿你的真實脫敏樣稿驗證效果，跑通再交付。' : '不卖概念，直接拿你的真实脱敏样稿验证效果，跑通再交付。',
            pillars: [
                { id: 'kb', title: isHant ? '企業私有知識庫' : '企业私有知识库', summary: isHant ? '內部資料秒級精準查找，每句回答都附原文出處與頁碼。' : '内部资料秒级精准查找，每句回答都附原文出处与页码。', outcome: isHant ? '杜絕胡說八道，支持私有部署。' : '杜绝胡说八道，支持私有部署。', metric: isHant ? '句句有出處' : '句句有出处', serviceHref: '/services/enterprise-rag/', serviceLabel: isHant ? '查看詳情' : '查看详情' },
                { id: 'doc', title: isHant ? '複雜 PDF 與財務表格提取' : '复杂 PDF 与财务表格提取', summary: isHant ? '把歪斜掃描件、蓋章件與跨頁複雜表格還原成乾淨表格數據。' : '把歪斜扫描件、盖章件与跨页复杂表格还原成干净表格数据。', outcome: isHant ? '告別人工抄錄核對，直接進入對賬。' : '告别人工抄录核对，直接进入对账。', metric: isHant ? '真實樣本驗收' : '真实样本验收', serviceHref: '/services/document-intelligence/', serviceLabel: isHant ? '查看詳情' : '查看详情' },
                { id: 'auto', title: isHant ? '定制化自動化業務系統' : '定制化自动化业务系统', summary: isHant ? '把每日報表整理、對賬提醒、飛書/企微協同串成全天候自動流水線。' : '把每日报表整理、对账提醒、飞书/企微协同串成全天候自动流水线。', outcome: isHant ? '關鍵環節保留人工一鍵確認。' : '关键环节保留人工一键确认。', metric: isHant ? '全棧端到端' : '全栈端到端', serviceHref: '/services/ai-automation/', serviceLabel: isHant ? '查看詳情' : '查看详情' }
            ],
            processBar: {
                label: isHant ? '合作節奏很直接' : '合作节奏很直接',
                steps: isHant
                    ? ['發 1 份脫敏業務樣稿', '15 分鐘當場判斷可行性', '小步驗證跑通再交付']
                    : ['发 1 份脱敏业务样稿', '15 分钟当场判断可行性', '小步验证跑通再交付'],
                ctaLabel: isHant ? '聊聊企業系統定制' : '聊聊企业系统定制',
                intentId: 'enterprise'
            }
        };
    }

    function renderEnterpriseSection(config, lang = 'zh') {
        const isEn = lang === 'en' || lang === 'plain-en';
        const isHant = lang === 'zh-Hant' || lang === 'plain-Hant';
        const ent = config?.enterprise || getFallbackEnterprise(isEn, isHant);
        const pillars = Array.isArray(ent.pillars) ? ent.pillars : [];
        const processBar = ent.processBar || null;

        const pillarsHtml = pillars.map(pillar => {
            const href = safeHref(pillar.serviceHref, '#contact');
            return `<article class="enterprise-pillar-card">
                <div class="enterprise-pillar-top">
                    <span class="enterprise-pillar-icon">${getPillarIcon(pillar.id || pillar.icon)}</span>
                    ${pillar.metric ? `<span class="enterprise-pillar-metric">${escape(pillar.metric)}</span>` : ''}
                </div>
                <h3>${escape(pillar.title)}</h3>
                <p class="enterprise-pillar-summary">${escape(pillar.summary)}</p>
                ${pillar.outcome ? `<p class="enterprise-pillar-outcome">${escape(pillar.outcome)}</p>` : ''}
                ${pillar.serviceLabel ? `<a class="enterprise-pillar-link" href="${escape(href)}"><span>${escape(pillar.serviceLabel)}</span><span aria-hidden="true">→</span></a>` : ''}
            </article>`;
        }).join('');

        const processHtml = processBar
            ? `<div class="enterprise-process-bar">
                <div class="enterprise-process-main">
                    ${processBar.label ? `<p class="enterprise-process-label">${escape(processBar.label)}</p>` : ''}
                    <ol class="enterprise-process-steps">${(processBar.steps || []).map((step, idx) =>
                        `<li><span class="enterprise-step-num" aria-hidden="true">0${idx + 1}</span><span>${escape(step)}</span></li>`
                    ).join('')}</ol>
                </div>
                ${processBar.ctaLabel ? `<a href="#contact" class="enterprise-process-cta" data-select-intent="${escape(processBar.intentId || 'enterprise')}">${escape(processBar.ctaLabel)}</a>` : ''}
            </div>`
            : '';

        return `<section id="enterprise" class="studio-enterprise content-section" aria-labelledby="enterprise-title">
            <header class="section-head">
                ${ent.eyebrow ? `<p class="section-eyebrow">${escape(ent.eyebrow)}</p>` : ''}
                <h2 id="enterprise-title">${escape(ent.title)}</h2>
                ${ent.subtitle ? `<p>${escape(ent.subtitle)}</p>` : ''}
            </header>
            <div class="enterprise-pillars-grid">${pillarsHtml}</div>
            ${processHtml}
        </section>`;
    }

    function getFallbackPartner(isEn, isHant) {
        if (isEn) {
            return {
                eyebrow: 'CO-BUILD · Partner With Me',
                title: 'You bring traffic & distribution. I ship the full stack.',
                story: 'I spent 8 years mastering end-to-end engineering across macOS, web, and production AI. Rather than splitting my focus learning marketing from scratch, I prefer teaming up with partners who already own audiences, channels, or validated commercial demand.',
                iBring: {
                    title: 'What I handle · Full-stack shipping',
                    items: [
                        'Product scoping & clean Apple-grade UX polish',
                        'End-to-end build across macOS, web, and AI systems',
                        'Production-ready launches — never fragile demos',
                        'Long-term iteration, stability, and maintenance'
                    ]
                },
                youBring: {
                    title: 'What you bring · Commercial & growth',
                    items: [
                        'Niche traffic, social reach, or private community',
                        'Overseas distribution, foreign-trade, or B2B channels',
                        'A real business workflow customers already pay for',
                        'Long-term, transparent partnership mindset'
                    ]
                },
                modes: [
                    { id: 'revshare', title: 'Product Rev-Share', desc: 'Co-promote live products like Glide or CrossLeads with transparent revenue sharing.' },
                    { id: 'cobuild', title: '0→1 Co-Build', desc: 'Turn your validated audience pain point into a real paid software product together.' },
                    { id: 'incubate', title: 'Domain Productization', desc: 'Package your industry know-how or client channel into reusable software.' }
                ],
                cta: { label: 'I have traffic / channels / an idea — let’s talk', intentId: 'partner' }
            };
        }
        return {
            eyebrow: isHant ? 'CO-BUILD · 尋找互補合夥人' : 'CO-BUILD · 寻找互补合伙人',
            title: isHant ? '你管商業與流量，我管全棧實現。' : '你管商业与流量，我管全栈实现。',
            story: isHant
                ? '我把 8 年時間都花在了把複雜系統做成穩定產品上，很清楚「能寫代碼」和「能搞流量」是兩套專業。我更想找手握流量渠道、出海資源或已驗證生意邏輯的夥伴，把兩邊長板拼成跑得飛快的小團隊。'
                : '我把 8 年时间都花在了把复杂系统做成稳定产品上，很清楚「能写代码」和「能搞流量」是两套专业。我更想找手握流量渠道、出海资源或已验证生意逻辑的伙伴，把两边长板拼成跑得飞快的小团队。',
            iBring: {
                title: isHant ? '我負責 · 全棧實現與長期打磨' : '我负责 · 全栈实现与长期打磨',
                items: isHant
                    ? ['產品方案梳理與極簡交互打磨', '跨端全棧開發（桌面端 / 商業網站 / AI 系統）', '極速交付可長期運行的正式產品，拒絕脆弱 Demo', '上線後的持續迭代與穩定性護航']
                    : ['产品方案梳理与极简交互打磨', '跨端全栈开发（桌面端 / 商业网站 / AI 系统）', '极速交付可长期运行的正式产品，拒绝脆弱 Demo', '上线后的持续迭代与稳定性护航']
            },
            youBring: {
                title: isHant ? '期待你帶來 · 流量、渠道或靠譜生意' : '期待你带来 · 流量、渠道或靠谱生意',
                items: isHant
                    ? ['垂直領域自媒體、私域受眾或推廣能力', '出海渠道、外貿或企業端客戶資源', '已驗證有人願意付費的真實業務需求', '長期主義、坦誠透明的合作心態']
                    : ['垂直领域自媒体、私域受众或推广能力', '出海渠道、外贸或企业端客户资源', '已验证有人愿意付费的真实业务需求', '长期主义、坦诚透明的合作心态']
            },
            modes: [
                { id: 'revshare', title: isHant ? '現有產品聯運分潤' : '现有产品联运分润', desc: isHant ? '攜手推廣 Glide 妙劃、搜買家等成熟產品，清晰分成。' : '携手推广 Glide 妙划、搜买家等成熟产品，清晰分成。' },
                { id: 'cobuild', title: isHant ? '0→1 共創新產品' : '0→1 共创新产品', desc: isHant ? '圍繞你的受眾痛點聯合打造新軟件，我包全部研發上線。' : '围绕你的受众痛点联合打造新软件，我包全部研发上线。' },
                { id: 'incubate', title: isHant ? '行業資源產品化' : '行业资源产品化', desc: isHant ? '把你的行業經驗與線下渠道封裝成可複制的標準工具。' : '把你的行业经验与线下渠道封装成可复制的标准工具。' }
            ],
            cta: {
                label: isHant ? '我有流量 / 渠道 / 想法，直接聊' : '我有流量 / 渠道 / 想法，直接聊',
                intentId: 'partner'
            }
        };
    }

    function renderPartnerSection(config, lang = 'zh') {
        const isEn = lang === 'en' || lang === 'plain-en';
        const isHant = lang === 'zh-Hant' || lang === 'plain-Hant';
        const partner = config?.partner || getFallbackPartner(isEn, isHant);
        const iBring = partner.iBring || { title: '', items: [] };
        const youBring = partner.youBring || { title: '', items: [] };
        const modes = Array.isArray(partner.modes) ? partner.modes : [];
        const cta = partner.cta || { label: isEn ? 'Let’s talk co-build' : '聊聊合伙共创', intentId: 'partner' };

        const renderList = items => (items || []).map(text =>
            `<li>${getCheckIcon()}<span>${escape(text)}</span></li>`
        ).join('');

        return `<section id="partner" class="studio-partner content-section" aria-labelledby="partner-title">
            <header class="section-head partner-head">
                ${partner.eyebrow ? `<p class="section-eyebrow">${escape(partner.eyebrow)}</p>` : ''}
                <h2 id="partner-title">${escape(partner.title)}</h2>
                ${partner.story ? `<p class="partner-story">${escape(partner.story)}</p>` : ''}
            </header>
            <div class="partner-columns">
                <article class="partner-card partner-card--mine">
                    <h3>${escape(iBring.title)}</h3>
                    <ul class="partner-check-list">${renderList(iBring.items)}</ul>
                </article>
                <article class="partner-card partner-card--yours">
                    <h3>${escape(youBring.title)}</h3>
                    <ul class="partner-check-list">${renderList(youBring.items)}</ul>
                </article>
            </div>
            ${modes.length ? `<div class="partner-modes">${modes.map(mode =>
                `<article class="partner-mode-card">
                    <h4>${escape(mode.title)}</h4>
                    <p>${escape(mode.desc)}</p>
                </article>`
            ).join('')}</div>` : ''}
            ${cta.label ? `<div class="partner-cta-wrap">
                <a href="#contact" class="partner-cta-btn" data-select-intent="${escape(cta.intentId || 'partner')}">
                    <span>${escape(cta.label)}</span>
                    <span aria-hidden="true">→</span>
                </a>
            </div>` : ''}
        </section>`;
    }

    function renderDeliveryStory(config) {
        const story = config?.ui?.studio?.deliveryStory;
        if (!story) return '';
        const stages = (story.steps || []).map((step, index) => {
            const num = String(index + 1).padStart(2, '0');
            return `<li><div class="delivery-stage-head"><span class="delivery-step-num" aria-hidden="true">${num}</span><h3>${escape(step.title)}</h3></div><p>${escape(step.body)}</p></li>`;
        }).join('');
        const checks = (story.checks || []).map(([input, expected]) =>
            `<tr><th scope="row">${escape(input)}</th><td>${escape(expected)}</td></tr>`
        ).join('');
        const routes = (story.routes || []).map(route => {
            const service = (config?.services?.items || []).find(item => item.icon === route.icon);
            if (!service) return '';
            return `<article><h4>${escape(service.title)}</h4><p>${escape(route.body)}</p>
                <a href="#contact" data-delivery-route="${escape(route.icon)}">${escape(route.action)}</a></article>`;
        }).join('');
        const evolution = story.evolutionNote
            ? `<p class="delivery-evolution">${escape(story.evolutionNote)}</p>`
            : '';
        return `<div class="delivery-story delivery-story--nested" aria-labelledby="delivery-title">
            <header class="delivery-heading">
                <p class="delivery-eyebrow">${escape(story.eyebrow)}</p>
                <h2 id="delivery-title">${escape(story.title)}</h2><p class="delivery-intro">${escape(story.intro)}</p>
            </header>
            <div class="delivery-record">
                <ol class="delivery-stages">${stages}</ol>
                <aside class="delivery-proof" aria-labelledby="delivery-proof-title">
                    <div class="delivery-build"><div><img src="/assets/img/studio/glide-app-icon.webp" width="36" height="36" alt="">
                        <strong lang="en">Glide <span>1.1.8</span></strong></div>
                        <time datetime="2026-10-31">2026.10.31</time></div>
                    <h3 id="delivery-proof-title">${escape(story.proofTitle)}</h3>
                    <table aria-labelledby="delivery-proof-title"><thead><tr><th scope="col">${escape(story.proofColumns?.[0] || '')}</th><th scope="col">${escape(story.proofColumns?.[1] || '')}</th></tr></thead><tbody>${checks}</tbody></table>
                    <ul class="delivery-sources">
                        <li><a href="https://www.v2ex.com/t/1244175?p=1#r_18126913" target="_blank" rel="noopener noreferrer">${escape(story.feedbackLabel)}</a></li>
                        <li><a href="https://www.glidemac.com/#changelog" target="_blank" rel="noopener noreferrer">${escape(story.releaseLabel)}</a></li>
                        <li><a href="https://www.glidemac.com/downloads/Glide_v1.1.8_arm64.dmg.sha256" target="_blank" rel="noopener noreferrer">${escape(story.checksumLabel)}</a></li>
                    </ul>
                    ${evolution}
                </aside>
            </div>
            <section class="delivery-collaboration" aria-labelledby="delivery-next">
                <header><h3 id="delivery-next">${escape(story.collaborationTitle)}</h3>
                    <p>${escape(story.collaborationIntro)}</p><a href="#services">${escape(story.servicesLabel)}</a></header>
                <div class="delivery-routes">${routes}</div>
            </section>
        </div>`;
    }

    function mountStudioHome(root) {
        function change(tab) {
            const section = tab.closest('.studio-feature-stage, .studio-feature');
            if (!section) return;
            for (const option of section.querySelectorAll('[data-feature-select]')) {
                const active = option === tab;
                option.setAttribute('aria-selected', String(active));
                option.tabIndex = active ? 0 : -1;
            }
            for (const panel of section.querySelectorAll('[data-feature-panel]')) {
                panel.hidden = panel.dataset.featurePanel !== tab.dataset.featureSelect;
            }
        }

        function handleClick(event) {
            const tab = event.target.closest('[data-feature-select]');
            if (tab && root.contains(tab)) change(tab);
        }

        function handleKey(event) {
            const tab = event.target.closest('[data-feature-select]');
            if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            const tablist = tab.closest('[role="tablist"]');
            if (!tablist) return;
            const options = [...tablist.querySelectorAll('[data-feature-select]')];
            const offset = event.key === 'ArrowLeft' ? -1 : 1;
            let index = (options.indexOf(tab) + offset + options.length) % options.length;
            if (event.key === 'Home') index = 0;
            if (event.key === 'End') index = options.length - 1;
            event.preventDefault();
            change(options[index]);
            options[index].focus();
        }

        root.addEventListener('click', handleClick);
        root.addEventListener('keydown', handleKey);
        return () => {
            root.removeEventListener('click', handleClick);
            root.removeEventListener('keydown', handleKey);
        };
    }

    const api = {
        renderStudioHero,
        renderEnterpriseSection,
        renderPartnerSection,
        renderDeliveryStory,
        mountStudioHome
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (typeof window !== 'undefined') window.StudioHome = api;
})();
