(() => {
  'use strict';

  let dialog;
  let content;
  let previousFocus;
  let previousOverflow = '';
  let mode = '';
  let lessonId = '';
  let activeGroup = 'all';
  let searchText = '';
  let copySequence = 0;
  const copyText = new Map();
  const getData = () => window.SSAI_CONTENT || {};
  const list = value => Array.isArray(value) ? value : [];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const atmosphere = () => `<div class="reader-atmosphere" aria-hidden="true"><div class="reader-aura"></div><div class="reader-orbit"><i></i><i></i><i></i></div><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor"><path d="M-200 700C180 1050 110 370 480 330S730 1040 1070 830 1300 200 1700 400"/><path d="M-100 620C220 910 230 250 570 220S820 960 1150 740 1290 80 1700 280"/><path d="M-170 520C320 810 330 130 660 110S910 840 1220 630 1360-20 1740 170"/><path d="M-90 430C390 680 430 0 770-10S990 730 1320 520 1480-70 1760 50"/></g></svg></div>`;

  function safeMediaPath(value) {
    const path = String(value || '').trim();
    if (/^(?:assets\/)?media\/[a-zA-Z0-9_./-]+$/.test(path) && !path.includes('..')) return path.startsWith('assets/') ? path : `assets/${path}`;
    if (/^https?:\/\//i.test(path)) return path;
    return '';
  }

  function formattedHTML(value) {
    const template = document.createElement('template');
    template.innerHTML = String(value || '');
    const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'H2', 'H3', 'H4', 'DETAILS', 'SUMMARY', 'DIV', 'SPAN', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
    const prohibited = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON']);
    function clean(parent) {
      for (const node of [...parent.childNodes]) {
        if (node.nodeType === Node.COMMENT_NODE) { node.remove(); continue; }
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (prohibited.has(node.tagName)) { node.remove(); continue; }
        clean(node);
        if (!allowed.has(node.tagName)) { node.replaceWith(...node.childNodes); continue; }
        for (const attr of [...node.attributes]) {
          if (attr.name === 'class' && /^(?:table-scroll|source-expand|numbered|bullet|source-body)(?:\s+(?:table-scroll|source-expand|numbered|bullet|source-body))*$/.test(attr.value)) continue;
          if (['colspan', 'rowspan'].includes(attr.name) && /^(?:[1-9]|[1-9][0-9])$/.test(attr.value)) continue;
          node.removeAttribute(attr.name);
        }
      }
    }
    clean(template.content);
    return template.innerHTML;
  }

  function mediaFigures(items, className = '') {
    const figures = list(items).map((item, index) => {
      const src = safeMediaPath(item.src);
      const placeholder = !src && item.type === 'placeholder';
      if (!src && !placeholder) return '';
      const caption = item.caption || item.title || item.alt || `参考 ${index + 1}`;
      const video = !placeholder && (item.type === 'video' || /\.(?:mp4|webm|mov)(?:\?|$)/i.test(src));
      const media = placeholder
        ? `<div class="reader-figure-placeholder"><span>VISUAL REFERENCE / ${String(index + 1).padStart(2, '0')}</span><strong>${esc(item.title || caption)}</strong></div>`
        : video
        ? `<video controls playsinline preload="metadata" ${safeMediaPath(item.poster) ? `poster="${esc(safeMediaPath(item.poster))}"` : ''} aria-label="${esc(caption)}"><source src="${esc(src)}">你的浏览器暂不支持此视频。</video>`
        : `<img src="${esc(src)}" alt="${esc(item.alt || caption)}" loading="lazy" decoding="async">`;
      return `<figure class="reader-figure">${media}<figcaption><span>${String(index + 1).padStart(2, '0')}</span>${esc(caption)}</figcaption></figure>`;
    }).join('');
    return figures ? `<div class="reader-gallery ${esc(className)}">${figures}</div>` : '';
  }

  function copyButton(text, label = '复制提示词') {
    const key = `reader-copy-${++copySequence}`;
    copyText.set(key, String(text));
    return `<button type="button" class="reader-copy" data-reader-copy="${key}"><span>${esc(label)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="6" width="9" height="11" rx="2"/><path d="M12 6V3H3v11h4"/></svg></button>`;
  }

  function textSection(title, values, ordered = false, kicker = '') {
    if (!list(values).length) return '';
    const tag = ordered ? 'ol' : 'ul';
    return `<section class="reader-section"><div class="reader-section-heading">${kicker ? `<span class="reader-kicker">${esc(kicker)}</span>` : ''}<h2>${esc(title)}</h2></div><${tag} class="reader-list ${ordered ? 'reader-steps' : ''}">${values.map(item => `<li>${esc(item)}</li>`).join('')}</${tag}></section>`;
  }

  function begin(nextMode) {
    if (!dialog || !content) return false;
    content.querySelectorAll('video').forEach(video => video.pause());
    if (!dialog.open) {
      previousFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.body.classList.add('reader-open');
      dialog.showModal();
    }
    mode = nextMode;
    dialog.setAttribute('data-reader-mode', nextMode);
    copyText.clear();
    dialog.scrollTop = 0;
    document.dispatchEvent(new CustomEvent('readerchange', { bubbles: true, detail: { open: true, mode } }));
    return true;
  }

  function focusTitle() {
    requestAnimationFrame(() => {
      dialog.scrollTop = 0;
      content.querySelector('#readerTitle')?.focus({ preventScroll: true });
    });
  }

  function openLesson(id) {
    const lessons = list(getData().lessons);
    const index = lessons.findIndex(item => item.id === id);
    if (index < 0 || !begin('lesson')) return;
    lessonId = id;
    const lesson = lessons[index];
    const gallery = list(lesson.gallery).length ? lesson.gallery : lesson.media ? [lesson.media] : [];
    const shared = list(getData().sharedGuides);
    content.innerHTML = `${atmosphere()}<div class="reader-shell">
      <div class="reader-topline"><button type="button" class="reader-text-button" data-reader-prompts>提示词总览 ↗</button><span>SS—AI / FIELD NOTES / ${String(index + 1).padStart(2, '0')} — ${String(lessons.length).padStart(2, '0')}</span></div>
      <header class="reader-hero"><p class="reader-kicker">${esc(lesson.type === 'video' ? 'VIDEO STORYTELLING' : 'IMAGE MAKING')} / ${esc(lesson.label)}</p><h1 id="readerTitle" tabindex="-1">${esc(lesson.title)}</h1><p class="reader-intro">${esc(lesson.desc)}</p><div class="reader-hero-meta"><span>${lesson.type === 'video' ? '视频创作' : '生图创作'}</span><span>${list(lesson.steps).length} 个实践步骤</span><span>SS-Ai 基础问答</span></div></header>
      ${lesson.prompt ? `<section class="reader-prompt-feature"><div><p class="reader-kicker">READY TO USE</p><h2>从这段提示词开始</h2></div>${copyButton(lesson.prompt)}<pre class="reader-prompt-text" tabindex="0">${esc(lesson.prompt)}</pre><p class="reader-small">把方括号中的变量替换成你的产品与创作目标，再按结果逐项调整。</p><span class="reader-copy-status" role="status" aria-live="polite"></span></section>` : ''}
      ${gallery.length ? `<section class="reader-section"><div class="reader-section-heading"><span class="reader-kicker">VISUAL REFERENCES</span><h2>效果与场景参考</h2></div>${mediaFigures(gallery)}</section>` : ''}
      ${textSection('开始前，准备这些', lesson.prep, false, '01 / BEFORE YOU START')}
      ${textSection('一步一步，把想法做出来', lesson.steps, true, '02 / THE PROCESS')}
      ${textSection('这些细节，值得留意', lesson.notes, false, '03 / KEEP IN MIND')}
      ${textSection('交付前的检查', lesson.checks, false, '04 / FINAL CHECK')}
      ${lesson.exercise ? `<section class="reader-exercise"><span class="reader-kicker">YOUR TURN</span><h2>动手试一试</h2><p>${esc(lesson.exercise)}</p></section>` : ''}
      ${lesson.supplement ? `<section class="reader-section reader-source"><div class="reader-section-heading"><span class="reader-kicker">GO A LITTLE DEEPER</span><h2>深入讲解与示例</h2></div>${formattedHTML(lesson.supplement)}</section>` : ''}
      ${shared.length ? `<section class="reader-shared"><p class="reader-kicker">MORE FIELD NOTES</p><h2>再往前走一步</h2><div>${shared.map((guide, i) => `<button type="button" data-reader-guide="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(guide.title)}<b aria-hidden="true">↗</b></button>`).join('')}</div></section>` : ''}
      <nav class="reader-pager" aria-label="教程翻页"><button type="button" ${index === 0 ? 'disabled' : `data-reader-lesson="${esc(lessons[index - 1].id)}"`}><span aria-hidden="true">←</span> 上一篇</button><span>${String(index + 1).padStart(2, '0')} / ${String(lessons.length).padStart(2, '0')}</span><button type="button" ${index === lessons.length - 1 ? 'disabled' : `data-reader-lesson="${esc(lessons[index + 1].id)}"`}>下一篇 <span aria-hidden="true">→</span></button></nav>
      <div class="reader-endnote">SS—AI / 从问题出发，把创作变成可实践的步骤。</div>
    </div>`;
    focusTitle();
  }

  function promptEntry(entry, sectionNumber, index) {
    const media = mediaFigures(entry.media, 'reader-prompt-gallery');
    const long = String(entry.prompt || '').length >= 600;
    const summary = String(entry.summary || '').replace('原表将本条标注为内部执行规则。这里保留作创作参考：', '创作要点：');
    const heading = `<div class="reader-entry-heading"><span class="reader-entry-number">${esc(sectionNumber)}.${String(index + 1).padStart(2, '0')}</span><div><p class="reader-kicker">${esc(entry.kind === 'playbook' ? 'CREATIVE PLAYBOOK' : entry.kind === 'guide' ? 'CREATIVE RULES' : 'PRACTICAL PROMPT')}</p><h3>${esc(entry.title)}</h3><p class="reader-entry-summary">${esc(summary)}</p></div></div>`;
    const note = entry.note ? entry.note.replace(/^Word 中还有三条实践建议[：:]\s*/, '实践建议：').replace(/^原表标注“内部执行，不输出”。/, '') : '';
    if (long) return `<article class="reader-entry reader-entry-long ${media ? 'has-media' : 'no-media'}" id="reader-entry-${esc(entry.id)}">${heading}<div class="reader-entry-columns">${media ? `<div class="reader-entry-visual" tabindex="0" aria-label="滚动查看效果参考">${media}</div>` : `<div class="reader-entry-visual reader-typographic-art" aria-hidden="true"><span>FROM WORDS</span><strong>Make<br><em>it move.</em></strong><i>✳</i><span>IMAGE / MOTION / IDEAS</span></div>`}<div class="reader-entry-writing"><div class="reader-entry-actions">${copyButton(entry.prompt)}<span class="reader-copy-status" role="status" aria-live="polite"></span></div><section class="reader-full-prompt"><h4>完整提示词</h4><pre class="reader-prompt-text" tabindex="0" aria-label="滚动阅读完整提示词">${esc(entry.prompt)}</pre></section>${note ? `<p class="reader-entry-note">${esc(note)}</p>` : ''}</div></div></article>`;
    return `<article class="reader-entry" id="reader-entry-${esc(entry.id)}">${heading}
      ${media}
      ${list(entry.steps).length ? `<ol class="reader-mini-steps">${entry.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>` : ''}
      ${entry.prompt ? `<div class="reader-entry-actions">${copyButton(entry.prompt)}<span class="reader-copy-status" role="status" aria-live="polite"></span></div><details open class="reader-full-prompt"><summary>完整提示词 <span aria-hidden="true">−</span></summary><pre class="reader-prompt-text" tabindex="0">${esc(entry.prompt)}</pre></details>` : ''}
      ${note ? `<p class="reader-entry-note">${esc(note)}</p>` : ''}
      ${!media && list(entry.placeholders).length ? `<div class="reader-reference-notes"><span class="reader-kicker">参考素材方向</span>${entry.placeholders.map(value => `<span>${esc(value)}</span>`).join('')}</div>` : ''}
    </article>`;
  }

  function renderPromptResults() {
    const result = content.querySelector('#readerPromptResults');
    if (!result) return;
    copyText.clear();
    const query = searchText.trim().toLocaleLowerCase();
    let count = 0;
    const html = list(getData().promptCatalog?.sections).map(section => {
      if (activeGroup !== 'all' && section.id !== activeGroup) return '';
      const entries = list(section.entries).filter(entry => !query || [section.title, section.subtitle, entry.title, entry.summary, entry.prompt, entry.note, ...list(entry.steps)].join(' ').toLocaleLowerCase().includes(query));
      if (!entries.length) return '';
      count += entries.length;
      return `<section class="reader-prompt-group" id="reader-group-${esc(section.id)}"><header class="reader-group-heading"><span>${esc(section.number)}</span><div><p class="reader-kicker">${esc(section.ribbon)}</p><h2>${esc(section.title)}</h2><p>${esc(section.subtitle)}</p></div></header><div class="reader-entry-grid">${entries.map((entry, i) => promptEntry(entry, section.number, i)).join('')}</div></section>`;
    }).join('');
    result.innerHTML = html || '<div class="reader-empty"><span>没有找到对应内容</span><p>试试更短的关键词，或切换到「全部」。</p></div>';
    const counter = content.querySelector('#readerResultCount');
    if (counter) counter.textContent = `${count} 条创作参考`;
    content.querySelectorAll('[data-reader-filter]').forEach(button => {
      const selected = button.dataset.readerFilter === activeGroup;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function openPrompts(groupId) {
    const catalog = getData().promptCatalog;
    if (!catalog || !begin('prompts')) return;
    lessonId = '';
    const groups = list(catalog.sections);
    activeGroup = groups.some(group => group.id === groupId) ? groupId : 'all';
    searchText = '';
    const total = groups.reduce((sum, section) => sum + list(section.entries).length, 0);
    content.innerHTML = `${atmosphere()}<div class="reader-shell reader-library-shell"><div class="reader-topline"><button type="button" class="reader-text-button" data-reader-close>← 返回创作地图</button><span>SS—AI / THE PROMPT LIBRARY</span></div><header class="reader-hero"><p class="reader-kicker">WORDS INTO POSSIBILITIES</p><h1 id="readerTitle" tabindex="-1">${esc(catalog.title || '提示词总览')}<span class="reader-title-dot">.</span></h1><p class="reader-intro">${esc(catalog.subtitle)}</p><div class="reader-hero-meta"><span>${groups.length} 组创作专题</span><span>${total} 条实用参考</span><span>IMAGE / VIDEO / IDEAS</span></div></header><div class="reader-library-controls"><div class="reader-filter-row" role="group" aria-label="提示词分类"><button type="button" data-reader-filter="all" aria-pressed="true" class="is-active">全部 <span>${String(total).padStart(2, '0')}</span></button>${groups.map(group => `<button type="button" data-reader-filter="${esc(group.id)}" aria-pressed="false">${esc(group.title)} <span>${String(list(group.entries).length).padStart(2, '0')}</span></button>`).join('')}</div><div class="reader-search-row"><label class="reader-search"><span aria-hidden="true">⌕</span><input id="readerSearch" type="search" placeholder="搜索提示词、场景或问题…" aria-label="搜索提示词" autocomplete="off"></label><span id="readerResultCount" role="status" aria-live="polite"></span></div></div><div id="readerPromptResults"></div><div class="reader-endnote">SS—AI / 好的创作，从一个清楚的问题开始。</div></div>`;
    renderPromptResults();
    focusTitle();
  }

  function openGuide(id) {
    const guides = list(getData().sharedGuides);
    const index = /^\d+$/.test(String(id)) ? Number(id) : guides.findIndex(item => item.id === id || item.title === id);
    if (index < 0 || !guides[index] || !begin('guide')) return;
    const guide = guides[index];
    content.innerHTML = `${atmosphere()}<div class="reader-shell reader-guide-shell"><div class="reader-topline"><button type="button" class="reader-text-button" ${lessonId ? `data-reader-lesson="${esc(lessonId)}"` : 'data-reader-prompts'}>← 返回${lessonId ? '教程' : '提示词总览'}</button><span>SS—AI / MORE FIELD NOTES / ${String(index + 1).padStart(2, '0')}</span></div><header class="reader-hero"><p class="reader-kicker">THE CREATIVE FIELD GUIDE</p><h1 id="readerTitle" tabindex="-1">${esc(guide.title)}</h1></header><section class="reader-source reader-guide-body">${formattedHTML(guide.html)}</section><nav class="reader-pager" aria-label="指南翻页"><button type="button" ${index ? `data-reader-guide="${index - 1}"` : 'disabled'}>← 上一篇</button><span>${String(index + 1).padStart(2, '0')} / ${String(guides.length).padStart(2, '0')}</span><button type="button" ${index < guides.length - 1 ? `data-reader-guide="${index + 1}"` : 'disabled'}>下一篇 →</button></nav></div>`;
    focusTitle();
  }

  function finishClose() {
    document.body.classList.remove('reader-open');
    document.body.style.overflow = previousOverflow;
    content?.querySelectorAll('video').forEach(video => video.pause());
    document.dispatchEvent(new CustomEvent('readerchange', { bubbles: true, detail: { open: false, mode } }));
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    mode = '';
    lessonId = '';
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  async function copy(value, button) {
    const text = copyText.get(value);
    if (text == null) return;
    let success = false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); success = true; }
    } catch { /* A local-file preview may deny clipboard permission. */ }
    if (!success) {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.className = 'reader-copy-fallback';
      dialog.append(field);
      field.focus();
      field.select();
      try { success = document.execCommand('copy'); } catch { success = false; }
      field.remove();
      button.focus({ preventScroll: true });
    }
    const status = button.closest('.reader-entry, .reader-prompt-feature')?.querySelector('.reader-copy-status');
    const label = button.querySelector('span');
    if (status) status.textContent = success ? '已复制，可粘贴到你的创作工具。' : '请展开提示词，选中文字后复制。';
    if (label) label.textContent = success ? '已复制' : '手动复制';
    button.classList.toggle('is-copied', success);
  }

  function initialize() {
    dialog = document.getElementById('readerDialog');
    content = document.getElementById('readerContent');
    if (!dialog || !content) return;
    dialog.setAttribute('aria-modal', 'true');
    dialog.querySelector('.reader-close')?.setAttribute('type', 'button');
    dialog.addEventListener('close', finishClose);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
      }
    });
    document.addEventListener('click', event => {
      const trigger = event.target.closest('button, a, [data-lesson], [data-prompts], [data-guide]');
      if (!trigger) return;
      if (trigger.matches('.reader-close, [data-reader-close]')) { event.preventDefault(); close(); }
      else if (trigger.hasAttribute('data-reader-copy')) { event.preventDefault(); copy(trigger.dataset.readerCopy, trigger); }
      else if (trigger.hasAttribute('data-reader-filter')) { event.preventDefault(); activeGroup = trigger.dataset.readerFilter; renderPromptResults(); }
      else if (trigger.hasAttribute('data-reader-lesson') || trigger.hasAttribute('data-lesson')) { event.preventDefault(); openLesson(trigger.dataset.readerLesson || trigger.dataset.lesson); }
      else if (trigger.hasAttribute('data-reader-guide') || trigger.hasAttribute('data-guide')) { event.preventDefault(); openGuide(trigger.dataset.readerGuide ?? trigger.dataset.guide); }
      else if (trigger.hasAttribute('data-reader-prompts') || trigger.hasAttribute('data-prompts')) { event.preventDefault(); openPrompts(trigger.dataset.prompts || undefined); }
    });
    content.addEventListener('input', event => {
      if (event.target.id === 'readerSearch') { searchText = event.target.value; renderPromptResults(); }
    });
  }

  window.SSAIReader = { openLesson, openPrompts, openGuide, close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
