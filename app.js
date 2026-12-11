(() => {
  'use strict';
  const data=window.SSAI_CONTENT;
  const $=(s,p=document)=>p.querySelector(s);
  const $$=(s,p=document)=>[...p.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(pointer:fine)').matches;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let filter='all',lenis,lastMenuFocus;
  if(!data)return;
  const kinds=['REFERENCE STUDY','SOCIAL CAMPAIGN','LIFESTYLE IMAGE','THE CREATIVE HOOK','STORY & SCRIPT','VIDEO BREAKDOWN','FACE CONSISTENCY','BRAND COMPOSITION','SHAPE & SCENE'];
  const artLabels=['REFERENCE TO WORDS.','MADE FOR THE FEED.','EVERYDAY MOMENTS.','THE FIRST 3 SECONDS.','WRITE IT. MAKE IT.','LEARN. REMIX. REPEAT.','ONE FACE. EACH SHOT.','MAKE SPACE FOR THE MARK.','SAME SUBJECT. NEW WORLD.'];
  const artSymbols=['◎','Ad','◌','03','Aa','↗','01','Lo','⇄'];
  const artClasses=['reference-art','social-art','lifestyle-art','','script-art','analysis-art','face-art','logo-art','shift-art'];
  $('#lessonGrid').innerHTML=data.lessons.map((l,i)=>`<button class="lesson-card" data-lesson="${esc(l.id)}" data-type="${esc(l.type)}" data-search="${esc([l.title,l.desc,l.keys].join(' '))}"><div class="lesson-visual"><div class="lesson-frame"></div><div class="video-art ${artClasses[i]}" aria-hidden="true"><i></i><strong>${artSymbols[i]}</strong><small>${artLabels[i]}</small></div><span class="lesson-number">${String(i+1).padStart(2,'0')}</span><div class="lesson-hover"><i>↗</i><span>打开完整教程</span><span>${l.steps.length} 个步骤 · 提示词 · 练习</span></div></div><div class="lesson-meta"><span>${kinds[i]}</span><span>${l.type==='image'?'生图创作':'视频创作'} / ${String(i+1).padStart(2,'0')}</span></div><h3>${esc(l.title)}<i>↗</i></h3><p>${esc(l.desc)}</p></button>`).join('');
  const lessonCounts={all:data.lessons.length,image:data.lessons.filter(l=>l.type==='image').length,video:data.lessons.filter(l=>l.type==='video').length};
  $$('[data-filter]').forEach(button=>{const count=lessonCounts[button.dataset.filter];const total=button.querySelector('sup');if(total&&count!==undefined)total.textContent=String(count).padStart(2,'0')});
  const sections=data.promptCatalog?.sections||[];
  $('#promptCategories').innerHTML=sections.map((g,i)=>`<button class="prompt-row" data-prompts="${esc(g.id)}"><span class="prompt-no">${String(i+1).padStart(2,'0')}</span><div><h3>${esc(g.title)}</h3><p>${esc(g.subtitle)}</p></div><span class="prompt-count">${String(g.entries.length).padStart(2,'0')} ${g.entries.length>1?'PROMPTS':'PROMPT'}</span><span class="prompt-arrow">↗</span></button>`).join('');
  $('#guideList').innerHTML=data.sharedGuides.map((g,i)=>`<button class="guide-button" data-guide="${i}"><small>${String(i+1).padStart(2,'0')}</small><h3>${esc(g.title)}</h3><span>↗</span></button>`).join('');
  $('#faqList').innerHTML=data.site.faq.map(f=>`<details data-category="${esc(f.category||'')}"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('');
  // Local smooth scroll and scroll-linked motion use the reference site's easing family.
  if(window.Lenis&&!reduced){
    lenis=new Lenis({lerp:.1,smoothWheel:true,syncTouch:false,anchors:false,prevent:node=>node.closest?.('#readerDialog')});
    window.SSAILenis=lenis;
    if(window.gsap){lenis.on('scroll',()=>window.ScrollTrigger?.update());gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);}
    else{const frame=t=>{lenis.raf(t);requestAnimationFrame(frame)};requestAnimationFrame(frame);}
  }
  function toAnchor(id){const element=$(id);if(!element)return;closeMenu();if(lenis)lenis.scrollTo(element,{offset:id==='#top'?0:-($('.site-nav').offsetHeight+20),duration:1.4});else element.scrollIntoView({behavior:reduced?'auto':'smooth'});history.replaceState(null,'',id);}
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link&&!link.hasAttribute('data-prompts')){const href=link.getAttribute('href');if(href.length>1&&$(href)){e.preventDefault();toAnchor(href);}}
    const category=e.target.closest('[data-category]');if(category){filter=category.dataset.category;updateLessons();}
  });
  function updateLessons(){
    const query=$('#lessonSearch').value.trim().toLowerCase();
    let shown=0;
    $$('.lesson-card').forEach(card=>{const visible=(filter==='all'||card.dataset.type===filter)&&(!query||card.dataset.search.toLowerCase().includes(query));card.hidden=!visible;if(visible)shown++;});
    $('#lessonGrid').classList.toggle('is-filtered',filter!=='all'||!!query);$('#emptyState').hidden=shown>0;
    $$('[data-filter]').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
    window.ScrollTrigger?.refresh();
  }
  $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;updateLessons()}));
  $('#lessonSearch').addEventListener('input',updateLessons);
  const menu=$('#fullMenu'),toggle=$('.menu-toggle');
  $$('.menu-links>*').forEach((el,i)=>el.style.setProperty('--i',i));
  function openMenu(){lastMenuFocus=document.activeElement;document.body.classList.add('menu-open');menu.inert=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','关闭导航菜单');lenis?.stop();setTimeout(()=>$('.menu-links>a').focus({preventScroll:true}),150);}
  function closeMenu(){if(!document.body.classList.contains('menu-open'))return;document.body.classList.remove('menu-open');menu.inert=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','打开导航菜单');if(!document.body.classList.contains('reader-open'))lenis?.start();lastMenuFocus?.focus({preventScroll:true});}
  toggle.addEventListener('click',()=>document.body.classList.contains('menu-open')?closeMenu():openMenu());
  $$('[data-prompts]',menu).forEach(b=>b.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')closeMenu();
    if(e.key==='Tab'&&document.body.classList.contains('menu-open')){const els=[toggle,...$$('a,button',menu)];const i=els.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&i===els.length-1){e.preventDefault();toggle.focus()}}
  });
  document.addEventListener('readerchange',e=>{if(document.body.classList.contains('reader-open')){lenis?.stop();closeMenu()}else lenis?.start()});
  // Update sticky header contrast from the section below the header.
  let scheduled=false,lastY=scrollY;
  function updateScroll(){
    scheduled=false;$('.site-nav').classList.toggle('nav-solid',scrollY>innerHeight*.55);const total=document.documentElement.scrollHeight-innerHeight;
    $('.scroll-progress i').style.transform=`scaleY(${total>0?scrollY/total:0})`;
    const section=document.elementFromPoint(12,120)?.closest('section,footer,.marquee');
    if(section&&!document.body.classList.contains('menu-open')){
      const dark=section.matches('.section-dark,.section-black,.journey');
      $('.site-nav').classList.toggle('nav-on-dark',dark);
      $('.site-nav').style.setProperty('--nav-bg',section.matches('.section-black')?'#111112':dark?'#282c20':section.matches('footer,.marquee-lime')?'#d2ff00':'#f4f4ed');
    }
    if(Math.abs(scrollY-lastY)>3){$$('.marquee').forEach(el=>el.classList.toggle('reverse',scrollY<lastY));lastY=scrollY;}
  }
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
  if(fine&&!reduced){
    const pointer=$('.pointer');let px=-100,py=-100,tx=-100,ty=-100;
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;pointer.classList.add('visible')},{passive:true});
    document.addEventListener('pointerleave',()=>pointer.classList.remove('visible'));
    document.addEventListener('pointerover',e=>pointer.classList.toggle('is-hover',!!e.target.closest('.lesson-card,.story-image')));
    const animate=()=>{px+=(tx-px)*.23;py+=(ty-py)*.23;pointer.style.left=px+'px';pointer.style.top=py+'px';requestAnimationFrame(animate)};animate();
  }
  if(window.gsap&&window.ScrollTrigger&&!reduced){
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.hero-word',{scale:1.04,ease:'none',scrollTrigger:{trigger:'.hero-shell',start:'top top',end:'bottom top',scrub:1}});
    gsap.to('.hero-contours',{rotation:8,scale:1.13,ease:'none',scrollTrigger:{trigger:'.hero-shell',start:'top top',end:'bottom top',scrub:1}});
    gsap.to('.hero-scene',{scale:1.04,ease:'none',scrollTrigger:{trigger:'.hero-shell',start:'top top',end:'bottom top',scrub:1,onUpdate:self=>window.SSAIScene?.setProgress(self.progress)}});
    gsap.to('.hero h1',{yPercent:-28,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero-shell',start:'top -40%',end:'bottom 15%',scrub:.6}});
    gsap.to('.asterisk',{rotation:180,ease:'none',scrollTrigger:{trigger:'.intro',start:'top bottom',end:'bottom top',scrub:1}});
    $$('.reveal-lines').forEach(el=>{
      const target=el.matches('h2')?el:$('h2',el);if(!target)return;
      const lines=target.innerHTML.split(/<br\s*\/?>/i);
      target.innerHTML=lines.map(line=>`<span class="line-mask"><span>${line}</span></span>`).join('');
      gsap.fromTo($$('.line-mask>span',target),{yPercent:105,rotation:3},{yPercent:0,rotation:0,stagger:.12,duration:1.15,ease:'power4.out',scrollTrigger:{trigger:el,start:'top 88%',end:'bottom 60%',scrub:.8}});
    });
    const journey=$('.journey'),track=$('.journey-track'),sticky=$('.journey-sticky');
    const distance=()=>Math.max(0,track.scrollWidth-innerWidth+innerWidth*.1);
    const journeyRun=()=>Math.max(innerHeight*(innerWidth<=760?1.4:2),distance());
    const sizeJourney=()=>{journey.style.height=`${sticky.offsetHeight+journeyRun()}px`;};
    sizeJourney();ScrollTrigger.addEventListener('refreshInit',sizeJourney);
    gsap.to(track,{x:()=>-distance(),ease:'none',scrollTrigger:{trigger:journey,start:'top top',end:()=>`+=${journeyRun()}`,scrub:1,invalidateOnRefresh:true,onUpdate:s=>$('.journey-meter i').style.transform=`scaleX(${s.progress})`}});
    gsap.fromTo('.image-orb',{xPercent:25,rotation:-28},{xPercent:0,rotation:-18,ease:'none',scrollTrigger:{trigger:'.creative-split',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.fromTo('.video-orb',{xPercent:45,rotation:-30},{xPercent:0,rotation:15,ease:'none',scrollTrigger:{trigger:'.creative-split',start:'top bottom',end:'bottom top',scrub:1}});
    $$('.lesson-card').forEach((el,i)=>gsap.from(el,{y:70+(i%3)*25,opacity:.25,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}}));
    gsap.from('.footer-display',{y:80,ease:'none',scrollTrigger:{trigger:'.footer',start:'top bottom',end:'bottom bottom',scrub:.6}});
    addEventListener('load',()=>ScrollTrigger.refresh());
    document.fonts.ready.then(()=>ScrollTrigger.refresh());
  }
  function reveal(){
    if(reduced){$('.loader').remove();return;}
    if(window.gsap){
      gsap.set('.loader',{animation:'none'});
      const state={value:0};
      const tl=gsap.timeline({onComplete:()=>{$('.loader').remove();window.ScrollTrigger?.refresh()}});
      tl.to(state,{value:100,duration:1.05,ease:'power2.inOut',onUpdate:()=>$('.loader-count').textContent=String(Math.round(state.value)).padStart(3,'0')},0);
      tl.to('.loader-line',{scaleX:1,duration:1.05,ease:'power2.inOut'},0);
      tl.to('.loader-brand',{y:-35,opacity:0,duration:.45,ease:'power2.in'},1.05);
      tl.to('.loader',{yPercent:-101,duration:.95,ease:'power4.inOut'},1.15);
      tl.from('.hero-word',{opacity:0,duration:1.2,ease:'power3.out'},1.45);
      tl.from('.hero-scene',{scale:.7,opacity:0,duration:1.4,ease:'power3.out'},1.5);
      tl.from('.site-nav,.hero-topline,.hero h1,.hero-index,.hero-scroll',{y:20,opacity:0,duration:.7,stagger:.05,ease:'power3.out'},1.75);
    }else setTimeout(()=>$('.loader').remove(),1000);
  }
  reveal();
  if(location.hash&&location.hash!=='#top'&&location.hash!=='#prompts'){setTimeout(()=>{if($(location.hash))toAnchor(location.hash)},2200)}
})();
