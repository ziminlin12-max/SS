(() => {
  'use strict';
  const section = document.querySelector('.gallery-section');
  if (!section) return;
  const viewport = section.querySelector('.gallery-viewport');
  const cards = [...section.querySelectorAll('.story-card')];
  const range = section.querySelector('.gallery-range');
  const counter = section.querySelector('.gallery-counter strong');
  const previous = section.querySelector('[data-gallery-prev]');
  const next = section.querySelector('[data-gallery-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const notes = [
    ['先观察主体、空间与动作，找出画面的视觉重心。', '记录构图、光线、配色和材质，把感受转成具体语言。', '保留有效的表达方法，为自己的产品找到切入点。'],
    ['把参考图中的主体、构图与质感分别描述清楚。', '用产品参考约束外观，让图案、颜色和结构有依据。', '每次只调整一个变量，保留能重复使用的描述。'],
    ['先确认观看人群、投放版位与画幅。', '一张图突出一个信息，让产品与卖点足够清楚。', '从手机观看的尺寸检查文字、留白和视觉层级。'],
    ['记录本轮创作中真正有效的提示词与参数。', '比较修改前后的差异，把经验留下来。', '沿着同一目标继续调整，让灵感成为稳定的方法。'],
    ['先确定产品事实、受众、平台与时长。', '按开场、动作、证明与收尾组织每一个镜头。', '把画面、口播与字幕写具体，再逐镜检查可执行性。'],
    ['拆开景别、机位、动作和剪辑节奏。', '找到开头抓住注意力的原因，以及信息如何推进。', '保留结构方法，用自己的产品和场景重新表达。'],
    ['固定人物参考、五官特征与服装信息。', '使用更清楚的参考和短镜头，减少跨镜头变化。', '逐镜比较脸型、发型与光线，让人物贯穿故事。'],
    ['先规划画面中的产品位置与品牌留白。', '把图像生成和准确的文字、标识处理分开。', '检查比例、位置与边缘，让品牌信息自然融入画面。']
  ];
  const surfaces = ['#e9dfbc','#f7e68b','#aed7cf','#ddd7c8','#f0c2cf','#ded8bd','#d8dfc7','#cbd8be'];
  const track = section.querySelector('.journey-track');
  const sticky = section.querySelector('.journey-sticky');
  const wheelLinked = !reduced;
  let maxDistance = 0, sectionStart = 0, lastPosition = -1, lastProgress = -1;
  const maxScroll = () => wheelLinked ? maxDistance : Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const step = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : viewport.clientWidth * .8;
  const position = () => wheelLinked ? clamp(scrollY - sectionStart, 0, maxDistance) : viewport.scrollLeft;
  function updateControls(value = position()) {
    const max = maxScroll();
    const progress = max ? Math.round(value / max * 1000) : 0;
    if (progress !== lastProgress) {
      range.value = progress;
      counter.textContent = String(max ? clamp(Math.round(value / max * (cards.length - 1)) + 1, 1, cards.length) : 1).padStart(2, '0');
      previous.disabled = value <= 2;
      next.disabled = value >= max - 2;
      lastProgress = progress;
    }
  }
  function renderGallery() {
    const value = position();
    if (wheelLinked && Math.abs(value - lastPosition) > .01) {
      track.style.transform = 'translate3d(' + (-value).toFixed(2) + 'px,0,0)';
      lastPosition = value;
    }
    updateControls(value);
  }
  function goTo(value) {
    const target = clamp(value, 0, maxScroll());
    if (wheelLinked) {
      const top = sectionStart + target;
      if (window.SSAILenis) window.SSAILenis.scrollTo(top, {duration:.65});
      else window.scrollTo({top,behavior:'smooth'});
    } else viewport.scrollTo({left:target,behavior:'instant'});
  }
  previous.addEventListener('click', () => goTo(position() - step()));
  next.addEventListener('click', () => goTo(position() + step()));
  range.addEventListener('input', () => goTo(maxScroll() * Number(range.value) / 1000));
  viewport.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    goTo(event.key === 'Home' ? 0 : event.key === 'End' ? maxScroll() : position() + step() * (event.key === 'ArrowLeft' ? -1 : 1));
  });
  let resizeFrame = 0;
  function sizeGallery() {
    resizeFrame = 0;
    if (wheelLinked) {
      // Measure only on resize, never during scrolling. Keep all text inside the screen.
      const style = getComputedStyle(viewport);
      const space = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 4;
      const cardWidth = clamp((space - 108) * .8, 220, 340);
      section.style.setProperty('--gallery-card-width', cardWidth.toFixed(2) + 'px');
      const captions = Math.max(...cards.map(card => card.querySelector('.gallery-caption').offsetHeight));
      section.style.setProperty('--gallery-image-height', Math.max(120, Math.min(cardWidth * 1.25, space - captions)).toFixed(2) + 'px');
      maxDistance = Math.max(0, track.scrollWidth - viewport.clientWidth);
      sectionStart = section.getBoundingClientRect().top + scrollY;
      const height = (sticky.offsetHeight + maxDistance) + 'px';
      const heightChanged = section.style.height !== height;
      section.style.height = height;
      if (heightChanged) window.ScrollTrigger?.refresh();
      lastPosition = -1;
    }
    lastProgress = -1;
    renderGallery();
  }
  const scheduleSize = () => { if (!resizeFrame) resizeFrame = requestAnimationFrame(sizeGallery); };
  if (wheelLinked) {
    section.classList.add('gallery-wheel');
    viewport.setAttribute('aria-label', '灵感画廊，向下滚动横向浏览，浏览完继续下一板块');
    range.tabIndex = -1;
    range.setAttribute('aria-hidden','true');
    previous.tabIndex = next.tabIndex = -1;
    // One composited translation follows the page's existing scroll. No nested wheel interception or second inertia loop.
    addEventListener('scroll', renderGallery, {passive:true});
    window.SSAILenis?.on('scroll', renderGallery);
  } else viewport.addEventListener('scroll', renderGallery, {passive:true});
  viewport.addEventListener('dragstart', event => event.preventDefault());
  addEventListener('resize', scheduleSize, {passive:true});
  addEventListener('load', scheduleSize, {once:true});
  document.fonts.ready.then(scheduleSize);
  window.ScrollTrigger?.addEventListener('refresh', scheduleSize);
  sizeGallery();
  const dialog = document.createElement('dialog');
  dialog.className = 'gallery-dialog';
  dialog.setAttribute('aria-labelledby', 'galleryDetailTitle');
  dialog.setAttribute('aria-modal', 'true');
  dialog.innerHTML = '<div class="gallery-detail-scroll"><div class="gallery-detail-top"><button class="gallery-detail-back" type="button" data-gallery-close>← <span>返回灵感画廊</span></button><span>SS—AI / VISUAL FIELD NOTES</span><button class="gallery-detail-close" type="button" data-gallery-close aria-label="关闭画廊详情">×</button></div><div class="gallery-detail-grid"></div></div>';
  document.body.append(dialog);
  let previousFocus, origin = '50% 50%', closing = false;
  const animate = (target, values) => {
    if (window.gsap && !reduced) return gsap.to(target, values);
    Object.entries(values).forEach(([key,value]) => { if (!['duration','ease','onComplete'].includes(key)) target.style[key] = value; });
    values.onComplete?.();
  };
  function closeDetail() {
    if (!dialog.open || closing) return;
    closing = true;
    window.gsap?.killTweensOf(dialog);
    animate(dialog, {clipPath:`circle(0px at ${origin})`,duration:.65,ease:'power3.inOut',onComplete:() => dialog.close()});
  }
  dialog.addEventListener('click', event => { if (event.target.closest('[data-gallery-close]')) closeDetail(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDetail(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('gallery-open'); closing = false;
    if (!document.body.classList.contains('reader-open') && !document.body.classList.contains('menu-open')) window.SSAILenis?.start();
    previousFocus?.focus({preventScroll:true});
  });
  cards.forEach((card, index) => {
    const button = card.querySelector('.gallery-card-button');
    button.addEventListener('click', event => {
      if (dialog.open) return;
      previousFocus = button;
      const image = card.querySelector('img');
      const title = card.querySelector('h3').textContent;
      const description = card.querySelector('.gallery-caption p').textContent;
      const kicker = card.querySelector('.gallery-caption-kicker').textContent;
      origin = event.detail ? `${event.clientX}px ${event.clientY}px` : '50% 50%';
      dialog.style.setProperty('--gallery-surface', surfaces[index]);
      dialog.style.clipPath = `circle(0px at ${origin})`;
      dialog.querySelector('.gallery-detail-grid').innerHTML = `<div class="gallery-detail-visual"><span class="gallery-detail-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><img src="${escape(image.getAttribute('src'))}" alt="${escape(image.alt)}"></div><div class="gallery-detail-copy"><span>${escape(kicker)}</span><h2 id="galleryDetailTitle">${escape(title)}</h2><p>${escape(description)}</p><ol class="gallery-detail-notes">${notes[index].map((note,i)=>`<li><span>${String(i+1).padStart(2,'0')}</span>${escape(note)}</li>`).join('')}</ol><div class="gallery-detail-footer"><span>LOOK / THINK / CREATE</span><span>${String(index+1).padStart(2,'0')} — 08</span></div></div>`;
      document.body.classList.add('gallery-open'); window.SSAILenis?.stop(); dialog.showModal();
      dialog.querySelector('.gallery-detail-scroll').scrollTop = 0;
      animate(dialog, {clipPath:`circle(150vmax at ${origin})`,duration:.85,ease:'power3.inOut',onComplete:()=>dialog.querySelector('.gallery-detail-close').focus({preventScroll:true})});
    });
  });
  new ResizeObserver(scheduleSize).observe(viewport);
})();
