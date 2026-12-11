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
  const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const step = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : viewport.clientWidth * .8;
  function updateControls() {
    const max = maxScroll();
    range.value = max ? Math.round(viewport.scrollLeft / max * 1000) : 0;
    counter.textContent = String(max ? clamp(Math.round(viewport.scrollLeft / max * (cards.length - 1)) + 1, 1, cards.length) : 1).padStart(2, '0');
    previous.disabled = viewport.scrollLeft <= 2;
    next.disabled = viewport.scrollLeft >= max - 2;
  }
  let motionFrame = 0, lastPosition = 0, tilt = 0;
  function paintMotion() {
    const position = viewport.scrollLeft;
    const delta = position - lastPosition;
    lastPosition = position;
    const target = clamp(-delta * .34, -6, 6);
    tilt += (target - tilt) * .17;
    cards.forEach((card, index) => card.style.setProperty('--gallery-tilt', `${tilt * (index % 2 ? .82 : 1)}deg`));
    updateControls();
    if (Math.abs(delta) > .05 || Math.abs(tilt) > .015) motionFrame = requestAnimationFrame(paintMotion);
    else { motionFrame = 0; cards.forEach(card => card.style.removeProperty('--gallery-tilt')); }
  }
  viewport.addEventListener('scroll', () => {
    if (reduced) updateControls();
    else if (!motionFrame) motionFrame = requestAnimationFrame(paintMotion);
  }, {passive:true});
  function move(direction) {
    cancelInertia();
    viewport.scrollBy({left:step() * direction, behavior:reduced ? 'instant' : 'smooth'});
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  range.addEventListener('input', () => { cancelInertia(); viewport.scrollLeft = maxScroll() * Number(range.value) / 1000; });
  viewport.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') viewport.scrollTo({left:event.key === 'Home' ? 0 : maxScroll(),behavior:reduced ? 'instant' : 'smooth'});
    else move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  let drag = null, suppressClick = false, inertiaFrame = 0;
  function cancelInertia() { cancelAnimationFrame(inertiaFrame); inertiaFrame = 0; }
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    cancelInertia();
    drag = {id:event.pointerId, startX:event.clientX, startScroll:viewport.scrollLeft, lastX:event.clientX, time:event.timeStamp, velocity:0, moved:false};
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!(event.buttons & 1)) { endDrag(event); return; }
    if (!drag.moved && Math.abs(event.clientX - drag.startX) > 6) {
      drag.moved = true; viewport.setPointerCapture(event.pointerId); viewport.classList.add('is-dragging');
    }
    if (!drag.moved) return;
    event.preventDefault();
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    drag.velocity = (drag.lastX - event.clientX) / elapsed * 16;
    viewport.scrollLeft = drag.startScroll - (event.clientX - drag.startX);
    drag.lastX = event.clientX; drag.time = event.timeStamp;
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const state = drag; drag = null; viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    if (!state.moved) return;
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
    let velocity = event.type !== 'pointercancel' && event.timeStamp - state.time < 90 ? clamp(state.velocity, -55, 55) : 0;
    if (reduced) return;
    let previousTime = performance.now();
    function coast(now) {
      const elapsed = Math.min(32, now - previousTime) / 16; previousTime = now;
      const before = viewport.scrollLeft;
      viewport.scrollLeft += velocity * elapsed;
      velocity *= Math.pow(.92, elapsed);
      if (Math.abs(velocity) > .15 && Math.abs(viewport.scrollLeft - before) > .05) inertiaFrame = requestAnimationFrame(coast);
      else inertiaFrame = 0;
    }
    inertiaFrame = requestAnimationFrame(coast);
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('wheel', cancelInertia, {passive:true});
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
      if (suppressClick || dialog.open) return;
      cancelInertia();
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
  new ResizeObserver(updateControls).observe(viewport);
  updateControls();
})();
