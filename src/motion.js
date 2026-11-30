import 'lenis/dist/lenis.css';

export function initMotion(edits,isDisabled){
 let cleanup=null,loading=false,heroCleanup=null,heroGeneration=0,firstRun=true,pendingAnchor=null;
 let activated=innerWidth>820;
 const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting)),{threshold:.1});
 document.querySelectorAll('[data-motion-scene],.hero-visual').forEach(el=>sceneObserver.observe(el));
 const navigationObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;document.querySelectorAll('.site-header nav a').forEach(link=>{if(link.hash===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}},{rootMargin:'-15% 0px -65% 0px'});
 document.querySelectorAll('#about,#clients,#results,#work,#approach,#packages,#contact').forEach(el=>navigationObserver.observe(el));
 function splitWords(element){
  if(element.dataset.split)return element.querySelectorAll('.caption-word');element.dataset.split='true';
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(word=>{if(!word.trim())fragment.append(document.createTextNode(word));else{const span=document.createElement('span');span.className='caption-word';span.textContent=word;fragment.append(span)}});node.replaceWith(fragment)}
  return element.querySelectorAll('.caption-word');
 }
 async function setup(){
  if(isDisabled()){cleanup?.();cleanup=null;heroGeneration++;heroCleanup?.();heroCleanup=null;return}
  if(!activated)return;
  if(cleanup||loading)return;loading=true;
  const [{gsap},{ScrollTrigger},{Flip},{default:Lenis}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger'),import('gsap/Flip'),import('lenis')]);
  loading=false;if(isDisabled())return;gsap.registerPlugin(ScrollTrigger,Flip);
  const events=new AbortController(),signal=events.signal;
  const listen=(target,name,handler,options={})=>target.addEventListener(name,handler,{...options,signal});
  const lenis=new Lenis({lerp:.085,anchors:false,smoothWheel:true,syncTouch:false});
  lenis.on('scroll',ScrollTrigger.update);const tick=time=>lenis.raf(time*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
  let navigationTween=null,filterTween=null,serviceTween=null;
  const headerOffset=()=>-(document.querySelector('.site-header').getBoundingClientRect().bottom+22);
  const scrollToSection=(target,onComplete)=>lenis.scrollTo(target,{offset:target.id==='home'?0:headerOffset(),duration:Math.min(1.7,Math.max(.85,Math.abs(target.getBoundingClientRect().top)/3500)),easing:t=>1-Math.pow(1-t,4),onComplete});
  // Keep the destination visible throughout navigation; a light scan stays
  // inside the navigation rather than covering the user's content.
  listen(document,'click',event=>{
   const link=event.target.closest('a[href^="#"]');
   if(!link||link.classList.contains('skip-link')||link.getAttribute('aria-disabled')==='true'||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
   let target;try{target=document.getElementById(decodeURIComponent(link.hash.slice(1)))}catch{}if(!target)return;
   event.preventDefault();event.stopPropagation();navigationTween?.kill();
   const focusTarget=()=>{target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.removeAttribute('tabindex')};
   if(location.hash!==link.hash)history.pushState(null,'',link.hash);
   scrollToSection(target,focusTarget);
   navigationTween=gsap.fromTo('.nav-scan',{xPercent:-120,opacity:1},{xPercent:420,opacity:0,duration:1.1,ease:'power2.inOut'});
  },{capture:true});
  listen(window,'popstate',()=>{const target=document.getElementById(location.hash.slice(1)||'home');if(target)scrollToSection(target)});
  listen(window,'portfolio:player-open',()=>{lenis.stop();gsap.fromTo('#player-dialog',{clipPath:'inset(48% 0 48% 0 round 20px)',scale:.98,opacity:1},{clipPath:'inset(0% 0 0% 0 round 20px)',scale:1,duration:.6,ease:'expo.out'})});
  listen(window,'portfolio:player-close',()=>lenis.start());
  listen(window,'portfolio:service-change',()=>{
   serviceTween?.kill();serviceTween=gsap.timeline().fromTo('.sheet-front',{rotationY:-18,rotationZ:-3,scale:.93},{rotationY:0,rotationZ:0,scale:1,duration:.65,ease:'back.out(1.3)'}).fromTo('.studio-glyph:not([hidden])',{y:10,opacity:0},{y:0,opacity:1,duration:.4,ease:'power2.out'},0);
  });
  let filterState;
  listen(window,'portfolio:filter-before',()=>{filterTween?.kill();gsap.killTweensOf('.work-card');filterState=Flip.getState('.work-card');gsap.set('.work-card',{clearProps:'transform,clipPath,opacity'})});
  listen(window,'portfolio:filter-after',()=>{filterTween=Flip.from(filterState,{duration:.65,ease:'power3.inOut',absoluteOnLeave:true,stagger:.035,onEnter:els=>gsap.fromTo(els,{opacity:0,rotationY:-9,scale:.96},{opacity:1,rotationY:0,scale:1,duration:.65,stagger:.05,ease:'power3.out'}),onComplete:()=>ScrollTrigger.refresh()})});
  const context=gsap.context(()=>{
   if(firstRun){
    const entrance=gsap.timeline({defaults:{ease:'power3.out'},delay:document.documentElement.classList.contains('intro')?.75:0});
    entrance.fromTo('.attention-line .highlight',{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% 0% -10% 0)',duration:1,ease:'power4.inOut',clearProps:'clipPath'},.5);
    entrance.from('.hello-pill',{y:14,opacity:0,duration:.55},0)
     .from(splitWords(document.querySelector('h1')),{yPercent:70,opacity:0,rotationZ:2,duration:.75,stagger:.08},.1)
     .from('.hero-portrait',{y:28,rotation:-2,scale:.96,duration:1.4},0)
     .from('.hero-description,.hero-actions,.hero-footnote',{y:15,opacity:0,duration:.7,stagger:.07},.45);
   }
   gsap.to('.scroll-progress span',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:.2}});
   if(innerWidth>820)gsap.to('.ambient-light',{yPercent:13,xPercent:3,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:2}});
   for(const title of document.querySelectorAll('.caption-heading')){
    gsap.from(splitWords(title),{yPercent:35,opacity:0,duration:.5,stagger:.06,ease:'power3.out',scrollTrigger:{trigger:title,start:'top 94%',once:true}});
   }
   if(innerWidth>820)gsap.to('.hero-visual',{y:45,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
   gsap.to('.portrait-orbits',{rotation:20,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
   gsap.to('.editorial-ribbon>div',{xPercent:-14,ease:'none',scrollTrigger:{trigger:'.editorial-ribbon',start:'top bottom',end:'bottom top',scrub:1.3}});
   gsap.from('.caption-lab',{rotationX:7,y:25,scale:.96,transformPerspective:900,ease:'none',scrollTrigger:{trigger:'.caption-lab',start:'top 95%',end:'center 65%',scrub:1}});
   ScrollTrigger.batch('.work-card',{start:'top 96%',once:true,onEnter:batch=>gsap.fromTo(batch,{clipPath:'inset(0% 0% 100% 0% round 13px)',y:25,rotationY:-7},{clipPath:'inset(0% 0% 0% 0% round 0px)',y:0,rotationY:0,duration:1,stagger:.09,ease:'power3.out'})});
   gsap.fromTo('.breakdown',{clipPath:'inset(7% 8% 7% 8% round 70px)'},{clipPath:'inset(0% 0% 0% 0% round 38px)',ease:'none',scrollTrigger:{trigger:'.breakdown',start:'top 97%',end:'top 32%',scrub:1.1}});
   // Count-up stats: the HTML holds the final value; it only counts when the card scrolls in.
   for(const el of document.querySelectorAll('[data-count]')){
    const match=el.dataset.count.match(/^([\d.]+)(.*)$/);if(!match)continue;
    const target=parseFloat(match[1]),decimals=(match[1].split('.')[1]||'').length,suffix=match[2],counter={value:0};
    ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>gsap.to(counter,{value:target,duration:1.8,ease:'power3.out',onStart:()=>{el.textContent=(0).toFixed(decimals)+suffix},onUpdate:()=>{el.textContent=counter.value.toFixed(decimals)+suffix},onComplete:()=>{el.textContent=el.dataset.count}})});
   }
   const rise=(selector,from={},start='top 92%')=>ScrollTrigger.batch(selector,{start,once:true,onEnter:batch=>gsap.fromTo(batch,{y:46,opacity:0,rotationX:-8,transformPerspective:900,...from},{y:0,opacity:1,rotationX:0,duration:.95,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'})});
   ScrollTrigger.batch('.section-heading .eyebrow,.recent-head .eyebrow,.breakdown-intro .eyebrow,.services-heading .eyebrow',{start:'top 94%',once:true,onEnter:batch=>gsap.fromTo(batch,{x:-18,opacity:0},{x:0,opacity:1,duration:.7,stagger:.08,ease:'power3.out',clearProps:'transform,opacity'})});
   rise('.stat-card');rise('.quote-card');rise('.package-card',{scale:.96});
   rise('.breakdown-notes>div',{y:30,rotationX:0});
   rise('.channel-list li',{y:16,rotationX:0},'top 96%');
   ScrollTrigger.batch('.quote-mark',{start:'top 90%',once:true,onEnter:batch=>gsap.fromTo(batch,{scale:.2,rotation:-25,opacity:0},{scale:1,rotation:0,opacity:1,duration:.9,stagger:.12,ease:'back.out(2.2)',clearProps:'transform,opacity'})});
   gsap.fromTo('.feature-marquee',{rotation:0},{rotation:-2.2,ease:'none',scrollTrigger:{trigger:'.feature-marquee',start:'top bottom',end:'bottom top',scrub:1.2}});
   gsap.to('.contact-flower',{rotation:100,ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom top',scrub:1}});
   gsap.to('.reel-orbit',{rotation:100,ease:'none',scrollTrigger:{trigger:'.services',start:'top bottom',end:'bottom top',scrub:1.4}});
   gsap.fromTo('.studio-stack',{rotation:-9,y:18},{rotation:5,y:-12,ease:'none',scrollTrigger:{trigger:'.studio-preview',start:'top bottom',end:'bottom top',scrub:1.2}});
  });
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  let cursorRing=null;
  if(fine.matches){
   cursorRing=document.createElement('div');cursorRing.className='cursor-ring';cursorRing.setAttribute('aria-hidden','true');cursorRing.innerHTML='<span>Play</span>';document.body.append(cursorRing);
   const xTo=gsap.quickTo(cursorRing,'x',{duration:.4,ease:'power3'}),yTo=gsap.quickTo(cursorRing,'y',{duration:.4,ease:'power3'});
   listen(window,'pointermove',event=>{if(event.pointerType!=='mouse')return;xTo(event.clientX);yTo(event.clientY);cursorRing.classList.add('is-visible')},{passive:true});
   listen(document,'pointerover',event=>{const play=event.target.closest('.video-frame:not(.placeholder-frame),.client-film-button');cursorRing.classList.toggle('is-play',!!play);cursorRing.classList.toggle('is-link',!play&&!!event.target.closest('a,button'))});
   listen(document.documentElement,'pointerleave',()=>cursorRing.classList.remove('is-visible'));
   listen(window,'portfolio:player-open',()=>cursorRing.classList.remove('is-visible','is-play'));
   for(const card of document.querySelectorAll('.stat-card,.quote-card,.package-card')){
    listen(card,'pointermove',event=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',`${event.clientX-r.left}px`);card.style.setProperty('--my',`${event.clientY-r.top}px`)});
   }
   for(const frame of document.querySelectorAll('.video-frame')){
    listen(frame,'pointermove',event=>{const r=frame.getBoundingClientRect();gsap.to(frame,{rotationY:((event.clientX-r.left)/r.width-.5)*6,rotationX:-((event.clientY-r.top)/r.height-.5)*4,transformPerspective:900,duration:.6,ease:'power2.out'})});
    listen(frame,'pointerleave',()=>gsap.to(frame,{rotationX:0,rotationY:0,duration:.8,ease:'power3.out'}));
   }
   for(const button of document.querySelectorAll('.magnetic')){
    listen(button,'pointermove',event=>{const r=button.getBoundingClientRect();gsap.to(button,{x:(event.clientX-r.left-r.width/2)*.1,y:(event.clientY-r.top-r.height/2)*.14,duration:.4})});
    listen(button,'pointerleave',()=>gsap.to(button,{x:0,y:0,duration:.6,ease:'elastic.out(1,.6)'}));
   }
  }
  const generation=++heroGeneration;
  async function startHero(){if(innerWidth<=820||navigator.connection?.saveData||isDisabled()||generation!==heroGeneration||heroCleanup)return;const {initHero}=await import('./hero.js');if(isDisabled()||generation!==heroGeneration)return;heroCleanup=initHero(document.querySelector('.hero-stage'),edits,isDisabled)}
  listen(window,'resize',startHero);let idle;if('requestIdleCallback'in window)idle=requestIdleCallback(startHero,{timeout:1800});else idle=setTimeout(startHero,900);
  firstRun=false;
  cleanup=()=>{cursorRing?.remove();document.querySelectorAll('[data-count]').forEach(el=>{el.textContent=el.dataset.count});events.abort();navigationTween?.kill();filterTween?.kill();serviceTween?.kill();lenis.destroy();gsap.ticker.remove(tick);context.revert();gsap.killTweensOf('.video-frame,.magnetic,#player-dialog,.work-card,.stat-card,.quote-card,.package-card,.quote-mark,.breakdown-notes>div,.channel-list li');gsap.set('.stat-card,.quote-card,.package-card,.quote-mark,.breakdown-notes>div,.channel-list li,.feature-marquee',{clearProps:'transform,opacity'});gsap.set('.video-frame,.magnetic,#player-dialog,.work-card,.sheet-front,.studio-glyph,.nav-scan',{clearProps:'transform,opacity,clipPath'});if('cancelIdleCallback'in window)cancelIdleCallback(idle);else clearTimeout(idle);heroGeneration++;heroCleanup?.();heroCleanup=null};
  ScrollTrigger.refresh();
  // The first phone tap can happen while the motion bundle is loading.
  // Continue that native anchor movement after Lenis takes ownership.
  if(pendingAnchor){const target=pendingAnchor;pendingAnchor=null;scrollToSection(target)}
 }
 // On phones, paint the portrait and content first. Load the choreography on
 // the first scroll/tap/key intent, before the visitor reaches the work.
 const activationEvents=['pointerdown','touchstart','wheel','keydown'];
 const activate=()=>{if(activated)return;activated=true;firstRun=false;activationEvents.forEach(name=>window.removeEventListener(name,activate));setup()};
 document.addEventListener('click',event=>{
  if(cleanup||isDisabled()||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  const link=event.target.closest('a[href^="#"]');if(!link||link.classList.contains('skip-link')||link.getAttribute('aria-disabled')==='true')return;
  let target;try{target=document.getElementById(decodeURIComponent(link.hash.slice(1)))}catch{}if(!target)return;
  pendingAnchor=target;activate();
 },{capture:true});
 if(!activated)activationEvents.forEach(name=>window.addEventListener(name,activate,{passive:true,once:true}));
 window.addEventListener('portfolio:motion-change',event=>{if(event.detail?.enabled)activate();setup()});setup();
}
