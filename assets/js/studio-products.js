(function (host) {
  'use strict';

  const images = '/assets/img/studio/';
  const artworks = {
    glide_ai: { key: 'glide', mark: 'glide-app-icon.webp', photo: 'glide-in-motion.webp' },
    crossleads_soumaijia: { key: 'freight', mark: 'crossleads-mark.svg', photo: 'crossleads-at-sea.webp' }
  };
  const activeMounts = new WeakMap();

  function html(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function externalLink(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }

  function safeActionHref(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return '';
    if (raw.startsWith('#') || raw.startsWith('/')) return raw;
    return externalLink(raw);
  }

  function format(template, values) {
    return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
  }

  function getMoreProductIcon(id) {
    const key = String(id || '').toLowerCase();
    if (key === 'file2qbo') {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2.5"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>`;
    }
    if (key === 'neatclip') {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><polyline points="9 13 11 15 15 10"/></svg>`;
    }
    if (key === 'mindisle') {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><circle cx="12.5" cy="9.5" r="2.2"/></svg>`;
    }
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2.5 4 13.5 11.5 13.5 10.5 21.5 20 10.5 12.5 10.5 13 2.5"/></svg>`;
  }

  function renderBrandName(item, key, alias) {
    const productName = String(item.name ?? '').trim();
    const cleanAlias = String(alias ?? '').trim();
    if (key === 'glide') {
      if (cleanAlias && productName.endsWith(' ' + cleanAlias)) {
        const brand = productName.slice(0, -cleanAlias.length).trimEnd();
        return `<span class="bento-product-name" lang="en">${html(brand)}</span> <span class="work-brand-zh">${html(cleanAlias)}</span>`;
      }
      if (cleanAlias && productName.includes(cleanAlias)) {
        return `<span class="bento-product-name">${html(productName)}</span>`;
      }
      const brand = productName.replace(/\s+\([^()]*\)$/, '');
      const aliasMarkup = cleanAlias ? ` <span class="work-brand-zh">${html(cleanAlias)}</span>` : '';
      return `<span class="bento-product-name" lang="en">${html(brand)}</span>${aliasMarkup}`;
    }
    if (cleanAlias && productName.includes(cleanAlias)) {
      return `<span class="bento-product-name">${html(productName)}</span>`;
    }
    const brand = productName.replace(/\s+\([^()]*\)$/, '');
    const aliasMarkup = cleanAlias ? ` <span class="work-brand-zh">${html(cleanAlias)}</span>` : '';
    return `<span class="bento-product-name"><span lang="en">${html(brand)}</span>${aliasMarkup}</span>`;
  }

  function renderFeaturePanel(item, index, featureCopy, demoCopy) {
    const art = Object.hasOwn(artworks, item.id) && artworks[item.id];
    const url = html(externalLink(item.url));
    if (!art || !demoCopy) {
      return `<article class="work-card bento-product-tile"><h3 class="bento-product-name">${html(item.name)}</h3><h4 class="bento-product-subtitle">${html(item.title)}</h4><p class="work-summary">${html(item.description)}</p><a class="work-link bento-product-link" href="${url}" target="_blank" rel="noopener noreferrer">${html(item.cta || demoCopy?.home || item.name)}</a></article>`;
    }
    const key = art.key;
    const story = featureCopy?.[key] || {};
    const alias = demoCopy[key + 'Alias'];
    const brandHtml = renderBrandName(item, key, alias);
    const headline = story.title || item.title;
    const actionLabel = story.action || demoCopy[key + 'Try'];
    const photoAlt = story.alt || demoCopy[key + 'Alt'] || headline;
    const rawPills = Array.isArray(story.pills) && story.pills.length
      ? story.pills
      : (Array.isArray(item.tags) ? item.tags.slice(0, 4) : []);
    const pills = rawPills.length
      ? `<ul class="studio-feature-pills">${rawPills.slice(0, 4).map(pill => `<li>${html(pill)}</li>`).join('')}</ul>`
      : '';
    const meta = story.meta
      ? `<p class="studio-feature-meta">${html(story.meta)}</p>`
      : '';

    return `<article class="studio-feature-panel studio-feature-panel--${key} bento-product-tile" id="feature-panel-${key}" data-feature-panel="${key}" data-work="${key}" data-platform="${html(item.platform)}" data-intro="${html(item.title)}">
      <div class="studio-feature-media studio-feature-media--${key}">
        <img class="studio-feature-photo" src="${images}${art.photo}" alt="${html(photoAlt)}" width="800" height="450" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
      </div>
      <div class="studio-feature-copy">
        <div class="studio-feature-brand">
          <img class="work-mark" src="${images}${art.mark}" alt="" width="40" height="40">
          <p class="studio-feature-product work-brand">${brandHtml}</p>
          <span class="studio-feature-platform">${html(item.platform)}</span>
        </div>
        <h3>${html(headline)}</h3>
        <p class="studio-feature-summary bento-product-subtitle">${html(item.description)}</p>
        ${pills}
        ${meta}
        <div class="studio-feature-actions">
          <a id="launch-${key}" class="studio-feature-cta" href="${url}" data-studio-demo="${key}" data-open="${key}">${html(actionLabel)}</a>
          <a class="studio-feature-site work-link bento-product-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${html(item.cta || demoCopy.home)}"><span>${html(demoCopy.home)}</span><span class="studio-feature-site-arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>`;
  }

  function renderMoreProducts(config, lang) {
    const shelf = config?.moreProducts;
    if (!shelf || !Array.isArray(shelf.items) || !shelf.items.length) return '';
    const isEn = lang === 'en' || lang === 'plain-en';
    const cards = shelf.items.map(item => {
      const href = safeActionHref(item.url);
      const isExternal = href.startsWith('http://') || href.startsWith('https://');
      const linkHtml = href && item.linkLabel
        ? `<a class="more-product-link" href="${html(href)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}><span>${html(item.linkLabel)}</span><span aria-hidden="true">${isExternal ? '↗' : '→'}</span></a>`
        : '';
      return `<article class="more-product-card">
        <div class="more-product-top">
          <span class="more-product-icon">${getMoreProductIcon(item.id)}</span>
          ${item.badge ? `<span class="more-product-badge">${html(item.badge)}</span>` : ''}
        </div>
        <h4>${html(item.name)}</h4>
        <p class="more-product-summary">${html(item.summary)}</p>
        ${item.proof ? `<p class="more-product-proof">${html(item.proof)}</p>` : ''}
        ${linkHtml}
      </article>`;
    }).join('');
    return `<div class="studio-more-products" aria-label="${html(shelf.title || (isEn ? 'More shipped work' : '更多已落地作品'))}">
      <header class="more-products-head">
        ${shelf.eyebrow ? `<p class="section-eyebrow">${html(shelf.eyebrow)}</p>` : ''}
        <h3>${html(shelf.title)}</h3>
        ${shelf.subtitle ? `<p>${html(shelf.subtitle)}</p>` : ''}
      </header>
      <div class="more-products-grid">${cards}</div>
    </div>`;
  }

  function renderStudioProducts(config, lang = 'zh') {
    const projects = config?.projects;
    if (!projects?.items?.length) return '';
    const featureCopy = config.ui?.studio?.feature;
    const demoCopy = config.ui?.studio?.productDemo;
    const featuredItems = projects.items.filter(item => Object.hasOwn(artworks, item.id));
    if (!featuredItems.length || !demoCopy) return '';
    const isEn = lang === 'en' || lang === 'plain-en';
    const isHant = lang === 'zh-Hant' || lang === 'plain-Hant';
    const eyebrow = projects.eyebrow || (isEn ? 'Live Self-Built Products' : (isHant ? '線上運行 · 自研旗艦產品' : '线上运行 · 自研旗舰产品'));
    const panels = featuredItems.map((item, i) => renderFeaturePanel(item, i, featureCopy, demoCopy)).join('');
    return `<div class="studio-feature-stage" aria-label="${html(projects.title)}">
      <header class="section-head showcase-head">
        <p class="section-eyebrow">${html(eyebrow)}</p>
        <h2>${html(projects.title)}</h2>
        ${projects.subtitle ? `<p>${html(projects.subtitle)}</p>` : ''}
      </header>
      <div class="studio-flagship-grid studio-feature-frame">${panels}</div>
      ${renderMoreProducts(config, lang)}
    </div>` + renderViewer(demoCopy);
  }

  function renderViewer(messages) {
    const copy = Object.fromEntries(Object.entries(messages).map(([key, value]) => [key, html(value)]));
    return `<dialog id="project-viewer" class="project-viewer" aria-labelledby="viewer-title">
    <div class="viewer-shell">
      <header class="viewer-bar"><span>${copy.experience}</span><button type="button" class="viewer-close desk-back" autofocus>${copy.close}</button></header>
      <div class="viewer-body" tabindex="-1">
        <div class="viewer-identity"><img class="viewer-icon" alt="" width="56" height="56"><div><p class="viewer-platform"></p><h2 id="viewer-title" tabindex="-1"></h2></div></div>
        <p class="viewer-intro"></p>
        <section id="demo-glide" class="viewer-demo" data-project="glide" data-info="${copy.glideInfo}" hidden>
          <section class="gdraw" data-glide-draw aria-label="${copy.glideDemo}">
            <header class="gdraw-head"><h3 class="gdraw-title">${copy.board}</h3><button class="gdraw-reset" type="button" data-reset disabled>${copy.reset}</button></header>
            <div class="gdraw-pad" data-pad tabindex="-1" role="group" aria-label="${copy.board}" aria-describedby="gdraw-help">
              <div class="gdraw-window" aria-hidden="true">
                <div class="gdraw-chrome"><i></i><i></i><i></i></div>
                <div class="gdraw-page"><div class="gdraw-sidebar"></div><div class="gdraw-doc"><b>${copy.note}</b><ul class="gdraw-note"><li><kbd>↑</kbd>${copy.max}</li><li><kbd>↑←</kbd>${copy.left}</li><li><kbd>↑→</kbd>${copy.right}</li></ul></div></div>
              </div>
              <div class="gdraw-target" aria-hidden="true"></div>
              <canvas class="gdraw-ink" aria-hidden="true"></canvas>
              <span class="gdraw-cue" aria-hidden="true"><i></i>${copy.start}</span>
            </div>
            <div class="gdraw-controls">
              <p class="gdraw-help" id="gdraw-help">${copy.help} <span id="gdraw-touch-help">${copy.touch}</span></p>
              <div class="gdraw-pair" role="group" aria-label="${copy.examples}">
                <span class="gdraw-watch">${copy.watch}</span>
                <button type="button" data-snap="max" aria-pressed="false"><span aria-hidden="true">↑</span>${copy.max}</button>
                <button type="button" data-snap="left" aria-pressed="false"><span aria-hidden="true">↰</span>${copy.left}</button>
                <button type="button" data-snap="right" aria-pressed="false"><span aria-hidden="true">↱</span>${copy.right}</button>
              </div>
              <div class="gdraw-feedback">
                <p class="gdraw-status" role="status" aria-live="polite" aria-atomic="true">${copy.centered}</p>
              </div>
            </div>
          </section>
        </section>
        <section id="demo-freight" class="viewer-demo" data-project="freight" data-info="${copy.freightInfo}" hidden>
          <section class="freight-demo" data-freight-demo aria-label="${copy.freightDemo}">
            <header class="freight-demo__bar">
              <h3>${copy.buyerDesk}</h3>
              <span class="freight-demo__fixture">${copy.fictional}</span>
            </header>
            <div class="freight-demo__body">
              <div class="freight-tabs" role="tablist" aria-label="${copy.buyerDesk}">
                <button type="button" role="tab" id="freight-search-tab" data-freight-tab="search" aria-controls="freight-search-view" aria-selected="true">${copy.search}</button>
                <button type="button" role="tab" id="freight-pool-tab" data-freight-tab="pool" aria-controls="freight-pool-view" aria-selected="false" tabindex="-1">${copy.pool} <b data-freight-count>0</b></button>
              </div>
              <section id="freight-search-view" role="tabpanel" aria-labelledby="freight-search-tab" data-freight-panel="search">
                <div class="freight-demo__search" role="group" aria-label="${copy.products}">
                  <span class="freight-demo__lens" aria-hidden="true"></span>
                  <button type="button" data-freight-key="bikes" aria-pressed="true">${copy.bikes}</button>
                  <button type="button" data-freight-key="filters" aria-pressed="false">${copy.filters}</button>
                </div>
                <div class="freight-demo__results-head">${copy.results}</div>
                <div class="freight-demo__result">
                  <div class="freight-demo__summary">
                    <span class="freight-demo__country" lang="en" data-freight-country>NL</span>
                    <div class="freight-demo__company"><strong data-freight-name>${copy.bikeName}</strong><span data-freight-sector>${copy.bikeSector}</span></div>
                  </div>
                  <button type="button" class="freight-demo__save" data-freight-save aria-pressed="false">
                    <span class="freight-demo__plus" aria-hidden="true"></span><span data-freight-action>${copy.add}</span>
                  </button>
                </div>
              </section>
              <section id="freight-pool-view" role="tabpanel" aria-labelledby="freight-pool-tab" data-freight-panel="pool" hidden>
                <ul class="freight-pool-list" data-freight-list aria-label="${copy.savedList}" hidden></ul>
                <div class="freight-pool-empty" data-freight-empty>
                  <p>${copy.empty}</p>
                  <button type="button" data-freight-find>${copy.goSearch}</button>
                </div>
              </section>
              <p class="freight-pool-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
              <template data-freight-row>
                <li class="freight-pool-row">
                  <div class="freight-demo__summary">
                    <span class="freight-demo__country" lang="en" data-pool-country></span>
                    <div class="freight-demo__company"><strong data-pool-name></strong><span data-pool-sector></span></div>
                  </div>
                  <button type="button" class="freight-pool-remove">${copy.remove}</button>
                </li>
              </template>
            </div>
          </section>
        </section>
        <details class="viewer-detail"><summary>${copy.info}</summary><p></p></details>
      </div>
      <footer class="viewer-footer"><button class="viewer-switch" type="button"></button><a class="viewer-site" target="_blank" rel="noopener noreferrer"></a></footer>
    </div>
  </dialog>`;
  }

  function recognize(points, height) {
    if (points.length < 2) return null;
    const start = points[0];
    const end = points[points.length - 1];
    const rise = start.y - end.y;
    const reach = end.x - start.x;
    const minimum = Math.max(12, Math.min(24, height * .1));
    if (rise < minimum) return null;

    const tolerance = Math.max(6, Math.min(18, rise * .32));
    let length = 0;
    let lateralDrift = 0;
    let hasCorner = false;
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      const prev = points[i - 1];
      length += Math.hypot(p.x - prev.x, p.y - prev.y);
      lateralDrift = Math.max(lateralDrift, Math.abs(p.x - start.x));
      // A corner must pass near the top of the first leg, away from its endpoints.
      if (start.y - p.y >= minimum && Math.abs(end.x - p.x) >= minimum &&
          Math.abs(p.x - start.x) <= tolerance && Math.abs(p.y - end.y) <= Math.min(tolerance, Math.abs(reach) * .35)) {
        hasCorner = true;
      }
    }
    if (length > (rise + Math.abs(reach)) * 1.4 + 5) return null;
    if (hasCorner && Math.abs(reach) >= minimum) return reach < 0 ? 'left' : 'right';
    return lateralDrift <= tolerance ? 'max' : null;
  }

  function mountGlide(demo, copy, on, signal) {
    const upcoming = { max: copy.nextMax, left: copy.nextLeft, right: copy.nextRight };
    const completed = { max: copy.doneMax, left: copy.doneLeft, right: copy.doneRight };
    const pad = demo.querySelector('[data-pad]');
    const canvas = demo.querySelector('canvas');
    const pen = canvas.getContext('2d');
    const buttons = demo.querySelectorAll('[data-snap]');
    const reset = demo.querySelector('[data-reset]');
    const status = demo.querySelector('.gdraw-status');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let points = [];
    let pointerId = null;
    let wheelSign = 0;
    let wheelPoint;
    let wheelTimer, fadeTimer, exampleFrame;

    function endInput() {
      const id = pointerId;
      pointerId = null;
      if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      wheelSign = 0;
      clearTimeout(wheelTimer);
      cancelAnimationFrame(exampleFrame);
      delete demo.dataset.preview;
      delete demo.dataset.drawing;
    }

    function cleanSlate() {
      endInput();
      clearTimeout(fadeTimer);
      points = [];
      canvas.classList.remove('is-fading');
      const ratio = Math.min(devicePixelRatio || 1, 3);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      if (!pen) return;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.lineCap = 'round';
      pen.lineJoin = 'round';
      pen.lineWidth = 3;
      pen.strokeStyle = '#16799d';
      pen.fillStyle = '#16799d';
    }

    function addPoint(p) {
      const prev = points[points.length - 1];
      if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) < 1.5) return;
      points.push(p);
      if (!pen) return;
      pen.beginPath();
      if (prev) {
        pen.moveTo(prev.x, prev.y);
        pen.lineTo(p.x, p.y);
        pen.stroke();
      } else {
        pen.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        pen.fill();
      }
    }

    function preview() {
      const action = recognize(points, canvas.clientHeight);
      if (action === (demo.dataset.preview || null)) return;
      if (action) demo.dataset.preview = action;
      else delete demo.dataset.preview;
      status.textContent = action ? upcoming[action] : copy.drawing;
    }

    function setWindow(action) {
      if (action) demo.dataset.side = action;
      else delete demo.dataset.side;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.snap === action));
      reset.disabled = !action;
    }

    function finish(action) {
      endInput();
      if (action) {
        setWindow(action);
        status.textContent = completed[action];
      } else {
        status.textContent = copy.missed;
      }
      fadeTimer = setTimeout(() => canvas.classList.add('is-fading'), 440);
    }

    function cancelStroke() {
      cleanSlate();
      status.textContent = demo.dataset.side ? completed[demo.dataset.side] : copy.ready;
    }

    function localPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.clientWidth / rect.width,
        y: (event.clientY - rect.top) * canvas.clientHeight / rect.height
      };
    }

    on(canvas, 'pointerdown', event => {
      if (!event.isPrimary || pointerId !== null || (event.button !== 0 && event.button !== 2)) return;
      cleanSlate();
      pad.focus({ preventScroll: true });
      event.preventDefault();
      pointerId = event.pointerId;
      demo.dataset.drawing = '';
      canvas.setPointerCapture(pointerId);
      addPoint(localPoint(event));
      status.textContent = copy.drawing;
    });
    on(canvas, 'pointermove', event => {
      if (event.pointerId !== pointerId) return;
      // Pointer capture retains the stroke when a finger crosses the top of a small pad.
      for (const sample of event.getCoalescedEvents?.() || []) addPoint(localPoint(sample));
      addPoint(localPoint(event));
      preview();
    });
    on(canvas, 'pointerup', event => {
      if (event.pointerId !== pointerId) return;
      addPoint(localPoint(event));
      finish(recognize(points, canvas.clientHeight));
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      on(canvas, type, event => { if (event.pointerId === pointerId) cancelStroke(); });
    }
    on(canvas, 'contextmenu', event => event.preventDefault());

    // Browsers report scroll offsets, not the physical finger direction. The first
    // vertical wheel movement starts the upward leg for either OS scroll preference.
    on(canvas, 'wheel', event => {
      if (event.ctrlKey || event.metaKey || pointerId !== null) return;
      if (!event.deltaX && !event.deltaY) return;
      if (!wheelSign) {
        if (!event.cancelable || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        cleanSlate();
        wheelSign = -Math.sign(event.deltaY);
        demo.dataset.drawing = '';
        pad.focus({ preventScroll: true });
        wheelPoint = { x: canvas.clientWidth / 2, y: canvas.clientHeight * .78 };
        addPoint(wheelPoint);
        status.textContent = copy.drawing;
      }
      if (event.cancelable) event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
      const limit = canvas.clientHeight * .36;
      const gain = wheelSign * Math.min(unit, limit / Math.max(Math.abs(event.deltaX), Math.abs(event.deltaY)));
      // Keep the virtual pen within the drawing area even during touchpad inertia.
      wheelPoint = {
        x: Math.max(4, Math.min(canvas.clientWidth - 4, wheelPoint.x + event.deltaX * gain)),
        y: Math.max(4, Math.min(canvas.clientHeight - 4, wheelPoint.y + event.deltaY * gain))
      };
      addPoint(wheelPoint);
      preview();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => finish(recognize(points, canvas.clientHeight)), 150);
    }, { passive: false });

    function showExample(action) {
      cleanSlate();
      const x = canvas.clientWidth / 2;
      const h = canvas.clientHeight;
      const start = { x, y: h * .78 };
      const corner = { x, y: h * .28 };
      const endX = action === 'max' ? x : x + (action === 'left' ? -1 : 1) * h * .45;
      addPoint(start);
      const began = performance.now();
      const duration = action === 'max' ? 190 : 270;
      const turn = action === 'max' ? 1 : .54;
      let reachedTurn = false;
      function draw(now) {
        const t = reducedMotion.matches ? 1 : Math.min(1, (now - began) / duration);
        if (t < turn) addPoint({ x, y: start.y + (corner.y - start.y) * t / turn });
        else {
          if (!reachedTurn) {
            addPoint(corner);
            reachedTurn = true;
          }
          if (action !== 'max') addPoint({ x: x + (endX - x) * (t - turn) / (1 - turn), y: corner.y });
        }
        if (t >= 1) finish(action);
        else exampleFrame = requestAnimationFrame(draw);
      }
      demo.dataset.drawing = '';
      demo.dataset.preview = action;
      status.textContent = upcoming[action];
      draw(began);
    }

    for (const button of buttons) on(button, 'click', () => showExample(button.dataset.snap));
    on(reset, 'click', () => {
      cleanSlate();
      setWindow(null);
      status.textContent = copy.centered;
    });
    on(demo, 'glide-hide', cancelStroke);
    signal.addEventListener('abort', cleanSlate, { once: true });
    on(window, 'blur', () => { if (pointerId !== null || wheelSign) cancelStroke(); });
  }

  function mountFreight(demo, copy, on, signal) {
    const samples = {
      bikes: { country: 'NL', name: copy.bikeName, sector: copy.bikeSector },
      filters: { country: 'DE', name: copy.filterName, sector: copy.filterSector }
    };
    const buttons = [...demo.querySelectorAll('[data-freight-key]')];
    const country = demo.querySelector('[data-freight-country]');
    const name = demo.querySelector('[data-freight-name]');
    const sector = demo.querySelector('[data-freight-sector]');
    const count = demo.querySelector('[data-freight-count]');
    const save = demo.querySelector('[data-freight-save]');
    const action = demo.querySelector('[data-freight-action]');
    const status = demo.querySelector('[role="status"]');
    const tabs = [...demo.querySelectorAll('[data-freight-tab]')];
    const panels = [...demo.querySelectorAll('[data-freight-panel]')];
    const list = demo.querySelector('[data-freight-list]');
    const rowTemplate = demo.querySelector('[data-freight-row]');
    const empty = demo.querySelector('[data-freight-empty]');
    const find = demo.querySelector('[data-freight-find]');
    const saved = new Set();
    let active = 'bikes';
    let feedbackTimer;

    function renderResult() {
      const sample = samples[active];
      country.textContent = sample.country;
      name.textContent = sample.name;
      sector.textContent = sample.sector;
      save.setAttribute('aria-pressed', String(saved.has(active)));
      action.textContent = saved.has(active) ? copy.removePool : copy.add;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.freightKey === active)));
    }

    function renderPool() {
      count.textContent = String(saved.size);
      const rows = [];
      for (const key of saved) {
        const sample = samples[key];
        const row = rowTemplate.content.firstElementChild.cloneNode(true);
        row.querySelector('[data-pool-country]').textContent = sample.country;
        row.querySelector('[data-pool-name]').textContent = sample.name;
        row.querySelector('[data-pool-sector]').textContent = sample.sector;
        const remove = row.querySelector('button');
        remove.dataset.freightRemove = key;
        remove.setAttribute('aria-label', format(copy.removeName, sample));
        rows.push(row);
      }
      list.replaceChildren(...rows);
      list.hidden = saved.size === 0;
      empty.hidden = saved.size > 0;
    }

    function showFeedback(message, poolChanged) {
      clearTimeout(feedbackTimer);
      status.textContent = message;
      demo.toggleAttribute('data-pool-feedback', poolChanged);
      feedbackTimer = setTimeout(() => {
        status.textContent = '';
        demo.removeAttribute('data-pool-feedback');
      }, 3100);
    }

    function changePool(key) {
      const adding = !saved.has(key);
      if (adding) saved.add(key);
      else saved.delete(key);
      renderPool();
      renderResult();
      showFeedback(format(adding ? copy.added : copy.removed, { name: samples[key].name, count: saved.size }), true);
    }

    function selectTab(selected) {
      for (const tab of tabs) {
        const current = tab === selected;
        tab.setAttribute('aria-selected', String(current));
        tab.tabIndex = current ? 0 : -1;
      }
      for (const panel of panels) panel.hidden = panel.dataset.freightPanel !== selected.dataset.freightTab;
      selected.focus({ preventScroll: true });
    }

    tabs.forEach((tab, index) => {
      on(tab, 'click', () => selectTab(tab));
      on(tab, 'keydown', event => {
        const destinations = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (!(event.key in destinations)) return;
        event.preventDefault();
        selectTab(tabs[destinations[event.key]]);
      });
    });

    buttons.forEach(button => on(button, 'click', () => {
      active = button.dataset.freightKey;
      renderResult();
      showFeedback(format(copy.found, samples[active]), false);
    }));

    on(save, 'click', () => changePool(active));
    on(list, 'click', event => {
      const remove = event.target.closest('[data-freight-remove]');
      if (!remove || !list.contains(remove)) return;
      changePool(remove.dataset.freightRemove);
      (list.querySelector('[data-freight-remove]') || find).focus({ preventScroll: true });
    });
    on(find, 'click', () => selectTab(tabs[0]));

    signal.addEventListener('abort', () => clearTimeout(feedbackTimer), { once: true });
    renderResult();
    renderPool();
  }


  function mountStudioProducts(root = document, lang = 'zh', config) {
    const viewer = root.querySelector('.project-viewer');
    const copy = config?.ui?.studio?.productDemo;
    const previous = activeMounts.get(root);
    if (previous && previous.viewer === viewer && previous.lang === lang && previous.copy === copy) return previous.dispose;
    if (previous) previous.dispose();
    if (!viewer || !copy || typeof viewer.showModal !== 'function') return () => {};

    const document = root.ownerDocument || root;
    const win = document.defaultView;
    const controller = new win.AbortController();
    const signal = controller.signal;
    const on = (element, type, listener, options = {}) => element.addEventListener(type, listener, { ...options, signal });
    const body = viewer.querySelector('.viewer-body');
    const bar = viewer.querySelector('.viewer-bar');
    const close = viewer.querySelector('.viewer-close');
    const switcher = viewer.querySelector('.viewer-switch');
    const title = viewer.querySelector('#viewer-title');
    const detail = viewer.querySelector('.viewer-detail');
    const site = viewer.querySelector('.viewer-site');
    const cards = new Map([...root.querySelectorAll('[data-work]')].map(card => [card.dataset.work, card]));
    const reducedMotion = typeof win.matchMedia === 'function' ? win.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const mobileSheet = typeof win.matchMedia === 'function' ? win.matchMedia('(max-width: 700px)') : { matches: false };
    let activeProject, origin;
    let awaitingBack = false;
    let scrollLocked = false;
    let lockedScrollY = 0;
    let dragPointerId = null;
    let dragStartY = 0;
    let dragOffset = 0;
    let dragging = false;
    let springTimer;
    const route = () => cards.has(location.hash.slice(6)) && location.hash.startsWith('#desk-') ? location.hash.slice(6) : null;
    const otherProject = name => name === 'glide' ? 'freight' : 'glide';
    const projectName = card => card.querySelector('.work-brand').textContent.trim();
    const glide = viewer.querySelector('[data-glide-draw]');
    const stopGesture = () => { if (activeProject === 'glide') glide.dispatchEvent(new win.Event('glide-hide')); };

    function updateCloseLabel() {
      if (!origin) return;
      close.textContent = mobileSheet.matches
        ? copy.close
        : (origin.id.startsWith('launch-') ? copy.backDesk : copy.backWork);
    }

    function lockPageScroll() {
      if (scrollLocked) return;
      lockedScrollY = win.scrollY;
      scrollLocked = true;
      document.documentElement.style.setProperty('--viewer-scroll-y', lockedScrollY + 'px');
      document.documentElement.classList.add('viewer-scroll-lock');
    }

    function unlockPageScroll() {
      if (!scrollLocked) return;
      scrollLocked = false;
      document.documentElement.classList.remove('viewer-scroll-lock');
      document.documentElement.style.removeProperty('--viewer-scroll-y');
      win.scrollTo({ top: lockedScrollY, behavior: 'instant' });
    }

    function clearDragState(animate) {
      const id = dragPointerId;
      dragPointerId = null;
      dragging = false;
      dragOffset = 0;
      clearTimeout(springTimer);
      if (id !== null && bar && bar.hasPointerCapture?.(id)) bar.releasePointerCapture(id);
      delete viewer.dataset.dragging;
      if (animate && !reducedMotion.matches) {
        viewer.dataset.spring = '';
        viewer.style.transform = '';
        const onEnd = event => {
          if (event && (event.target !== viewer || event.propertyName !== 'transform')) return;
          clearTimeout(springTimer);
          viewer.removeEventListener('transitionend', onEnd);
          delete viewer.dataset.spring;
        };
        springTimer = setTimeout(() => onEnd(null), 260);
        viewer.addEventListener('transitionend', onEnd, { signal });
      } else {
        delete viewer.dataset.spring;
        viewer.style.transform = '';
      }
    }

    mountGlide(glide, copy, on, signal);
    mountFreight(viewer.querySelector('[data-freight-demo]'), copy, on, signal);

    function showProject(name) {
      clearDragState(false);
      if (viewer.dataset.phase === 'closing') {
        viewer.style.setProperty('--viewer-open-from', getComputedStyle(viewer).transform);
        viewer.style.setProperty('--backdrop-open-from', getComputedStyle(viewer, '::backdrop').opacity);
      } else if (!viewer.open) {
        viewer.style.removeProperty('--viewer-open-from');
        viewer.style.removeProperty('--backdrop-open-from');
      }
      delete viewer.dataset.phase;
      if (viewer.open && activeProject === name) return;
      stopGesture();
      const switching = viewer.open;
      activeProject = viewer.dataset.project = name;
      const card = cards.get(name);
      const panel = viewer.querySelector(`.viewer-demo[data-project="${name}"]`);
      for (const view of viewer.querySelectorAll('.viewer-demo')) view.hidden = view !== panel;
      const displayName = projectName(card);
      title.textContent = displayName;
      viewer.querySelector('.viewer-platform').textContent = card.dataset.platform;
      viewer.querySelector('.viewer-icon').src = card.querySelector('.work-mark').src;
      viewer.querySelector('.viewer-intro').textContent = card.dataset.intro || card.querySelector('.bento-product-subtitle')?.textContent || '';
      detail.open = false;
      detail.querySelector('p').textContent = panel.dataset.info;
      site.href = card.querySelector('.work-link').href;
      site.textContent = format(copy.visit, { name: displayName });
      const next = cards.get(otherProject(name));
      switcher.hidden = !next;
      if (next) switcher.textContent = format(copy.tryOther, { name: projectName(next) });
      updateCloseLabel();
      delete body.dataset.enter;
      if (switching) {
        void body.offsetWidth;
        body.dataset.enter = '';
        title.focus({ preventScroll: true });
      } else {
        lockPageScroll();
        viewer.showModal();
        close.focus({ preventScroll: true });
      }
      body.scrollTop = 0;
    }

    function activateFeatureTab(name) {
      const tab = document.getElementById('feature-tab-' + name);
      if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
    }

    function hideProject() {
      if (!viewer.open || viewer.dataset.phase === 'closing') return;
      stopGesture();
      viewer.style.setProperty('--viewer-close-from', getComputedStyle(viewer).transform);
      viewer.style.setProperty('--backdrop-close-from', getComputedStyle(viewer, '::backdrop').opacity);
      clearDragState(false);
      viewer.dataset.phase = 'closing';
      function finish() {
        if (signal.aborted || viewer.dataset.phase !== 'closing' || route()) return;
        viewer.close();
        delete viewer.dataset.phase;
        clearDragState(false);
        unlockPageScroll();
        activeProject = null;
        const source = origin;
        function restoreSource() {
          if (signal.aborted || viewer.open || location.href !== source.base) return;
          let el = document.getElementById(source.id);
          if (el && !el.getClientRects().length && source.id.startsWith('launch-')) {
            activateFeatureTab(source.id.slice('launch-'.length));
          }
          if (!el?.getClientRects().length) el = document.getElementById(source.id.replace(/^launch-/, 'card-'));
          if (!el) return;
          el.focus({ preventScroll: true });
          if (source.direct) el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          else win.scrollTo({ top: source.y, behavior: 'instant' });
        }
        restoreSource();
        win.requestAnimationFrame(restoreSource);
      }
      const exit = viewer.getAnimations().find(anim => anim.animationName === 'viewer-close');
      if (exit) exit.finished.then(finish, finish);
      else finish();
    }

    function syncLocation() {
      awaitingBack = false;
      const name = route();
      if (!name) { hideProject(); return; }
      if (history.state?.studioViewer) origin = history.state.studioViewer;
      else if (!viewer.open) {
        const launcher = document.getElementById('launch-' + name) || cards.get(name)?.querySelector('a[data-open]');
        origin = { id: launcher.id, y: win.scrollY, base: location.href.split('#')[0], direct: true };
      }
      showProject(name);
    }

    function closeViewer() {
      if (awaitingBack || viewer.dataset.phase === 'closing') return;
      if (history.state?.studioViewer && !history.state.studioViewer.direct) {
        awaitingBack = true;
        history.back();
      } else {
        const state = { ...history.state };
        delete state.studioViewer;
        history.replaceState(state, '', origin.base);
        syncLocation();
      }
    }

    // Keep fallback URLs on ordinary links until native dialog support is confirmed.
    const links = [...document.querySelectorAll('a[data-open]')].filter(link => cards.has(link.dataset.open));
    const fallbackLinks = new Map(links.map(link => [link, link.getAttribute('href')]));
    for (const link of links) {
      link.href = '#desk-' + link.dataset.open;
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', viewer.id);
      on(link, 'click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const source = { id: link.id, y: win.scrollY, base: location.href, direct: false };
        history.pushState({ ...history.state, studioViewer: source }, '', link.hash);
        syncLocation();
      });
    }
    on(close, 'click', closeViewer);
    on(switcher, 'click', () => {
      if (awaitingBack || viewer.dataset.phase === 'closing') return;
      history.replaceState({ ...history.state, studioViewer: origin }, '', '#desk-' + otherProject(activeProject));
      syncLocation();
    });
    on(viewer, 'cancel', event => { event.preventDefault(); closeViewer(); });
    let pressedBackdrop = false;
    on(viewer, 'pointerdown', event => { pressedBackdrop = event.target === viewer; });
    on(viewer, 'click', event => {
      if (pressedBackdrop && event.target === viewer) closeViewer();
      pressedBackdrop = false;
    });
    if (bar) {
      on(bar, 'pointerdown', event => {
        if (!mobileSheet.matches || !viewer.open || awaitingBack || viewer.dataset.phase === 'closing') return;
        if (!event.isPrimary || dragPointerId !== null) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (event.target.closest('button, a, input, select, textarea')) return;
        dragPointerId = event.pointerId;
        dragStartY = event.clientY;
        dragOffset = 0;
        dragging = false;
        bar.setPointerCapture?.(dragPointerId);
      });
      on(bar, 'pointermove', event => {
        if (event.pointerId !== dragPointerId) return;
        const dy = event.clientY - dragStartY;
        if (!dragging) {
          if (dy < 6) return;
          dragging = true;
          clearTimeout(springTimer);
          delete viewer.dataset.spring;
          viewer.dataset.dragging = '';
        }
        dragOffset = Math.max(0, dy);
        viewer.style.transform = `translateY(${Math.round(dragOffset)}px)`;
      });
      on(bar, 'pointerup', event => {
        if (event.pointerId !== dragPointerId) return;
        const id = dragPointerId;
        const shouldClose = dragging && dragOffset > 80;
        const wasDragging = dragging;
        dragPointerId = null;
        dragging = false;
        dragOffset = 0;
        if (bar.hasPointerCapture?.(id)) bar.releasePointerCapture(id);
        if (shouldClose) closeViewer();
        else clearDragState(wasDragging);
      });
      for (const type of ['pointercancel', 'lostpointercapture']) {
        on(bar, type, event => {
          if (event.pointerId === dragPointerId) clearDragState(dragging);
        });
      }
    }
    if (typeof mobileSheet.addEventListener === 'function') {
      on(mobileSheet, 'change', () => {
        if (!mobileSheet.matches && dragPointerId !== null) clearDragState(false);
        if (viewer.open) updateCloseLabel();
      });
    }
    on(win, 'blur', () => { if (dragPointerId !== null) clearDragState(false); });
    on(win, 'popstate', syncLocation);
    on(win, 'hashchange', syncLocation);
    function dispose() {
      if (signal.aborted) return;
      controller.abort();
      clearDragState(false);
      if (viewer.open) viewer.close();
      delete viewer.dataset.phase;
      unlockPageScroll();
      for (const [link, fallback] of fallbackLinks) {
        if (fallback !== null) link.setAttribute('href', fallback);
        link.removeAttribute('aria-haspopup');
        link.removeAttribute('aria-controls');
      }
      activeMounts.delete(root);
    }
    activeMounts.set(root, { viewer, lang, copy, dispose });
    syncLocation();
    return dispose;
  }

  const api = { renderStudioProducts, mountStudioProducts };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(host, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
