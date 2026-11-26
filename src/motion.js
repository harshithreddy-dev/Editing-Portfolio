export function initMotion(edits,isDisabled){
 let cleanup=null,loading=false,heroCleanup=null,heroGeneration=0,firstRun=true;
 const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting)),{threshold:.1});
 document.querySelectorAll('[data-motion-scene],.hero-visual').forEach(el=>sceneObserver.observe(el));
 const navigationObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;document.querySelectorAll('.site-header nav a').forEach(link=>{if(link.hash===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}},{rootMargin:'-15% 0px -65% 0px'});
 document.querySelectorAll('#about,#work,#approach,#contact').forEach(el=>navigationObserver.observe(el));
 function splitWords(element){
  if(element.dataset.split)return element.querySelectorAll('.caption-word');
  element.dataset.split='true';
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(word=>{if(!word.trim())fragment.append(document.createTextNode(word));else{const span=document.createElement('span');span.className='caption-word';span.textContent=word;fragment.append(span)}});node.replaceWith(fragment)}
  return element.querySelectorAll('.caption-word');
 }
 async function setup(){
  if(isDisabled()){cleanup?.();cleanup=null;heroGeneration++;heroCleanup?.();heroCleanup=null;return}
  if(cleanup||loading)return;loading=true;
  const [{gsap},{ScrollTrigger},{Flip},{default:Lenis}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger'),import('gsap/Flip'),import('lenis')]);
  loading=false;if(isDisabled())return;
  gsap.registerPlugin(ScrollTrigger,Flip);
  const events=new AbortController(),signal=events.signal;
  const listen=(target,name,handler)=>target.addEventListener(name,handler,{signal});
  const lenis=new Lenis({duration:1.05,anchors:{offset:-105},smoothWheel:true});
  lenis.on('scroll',ScrollTrigger.update);const tick=time=>lenis.raf(time*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
  listen(window,'portfolio:player-open',()=>{lenis.stop();gsap.fromTo('#player-dialog',{y:30,scale:.95,opacity:0},{y:0,scale:1,opacity:1,duration:.45,ease:'power3.out'})});
  listen(window,'portfolio:player-close',()=>lenis.start());
  let filterState;
  listen(window,'portfolio:filter-before',()=>{gsap.killTweensOf('.work-card');filterState=Flip.getState('.work-card')});
  listen(window,'portfolio:filter-after',()=>{Flip.from(filterState,{duration:.55,ease:'power3.inOut',absoluteOnLeave:true,stagger:.025,onEnter:els=>gsap.fromTo(els,{opacity:0,scale:.93,y:20},{opacity:1,scale:1,y:0,duration:.4,stagger:.035}),onComplete:()=>ScrollTrigger.refresh()})});
  const context=gsap.context(()=>{
   if(firstRun){
    const entrance=gsap.timeline({defaults:{ease:'power3.out'}});
    entrance.from('.hello-pill',{y:14,opacity:0,duration:.55},0)
     .from(splitWords(document.querySelector('h1')),{yPercent:50,opacity:0,duration:.65,stagger:.075},.1)
     .from('.hero-portrait',{y:35,rotation:-4,scale:.94,duration:1.3},0)
     .from('.floating-frame',{y:50,opacity:0,scale:.85,duration:1.2,stagger:.1},.18)
     .from('.hero-description,.hero-actions,.hero-footnote',{y:15,opacity:0,duration:.7,stagger:.07},.4);
   }
   gsap.to('.scroll-progress span',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:.2}});
   for(const title of document.querySelectorAll('.caption-heading')){
    gsap.from(splitWords(title),{yPercent:45,opacity:0,duration:.6,stagger:.06,ease:'power3.out',scrollTrigger:{trigger:title,start:'top 90%',once:true}});
   }
   gsap.to('.hero-visual',{y:75,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
   gsap.to('.editorial-ribbon>div',{xPercent:-14,ease:'none',scrollTrigger:{trigger:'.editorial-ribbon',start:'top bottom',end:'bottom top',scrub:1.3}});
   gsap.from('.caption-lab',{rotationX:7,y:25,scale:.96,transformPerspective:900,ease:'none',scrollTrigger:{trigger:'.caption-lab',start:'top 95%',end:'center 65%',scrub:1}});
   ScrollTrigger.batch('.work-card',{start:'top 96%',once:true,onEnter:batch=>gsap.fromTo(batch,{y:35,opacity:.1},{y:0,opacity:1,duration:.85,stagger:.08,ease:'power3.out'})});
   gsap.from('.breakdown-video',{rotation:4,y:45,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'.breakdown',start:'top 78%',once:true}});
   gsap.to('.detail-asterisk',{rotation:80,ease:'none',scrollTrigger:{trigger:'.breakdown',start:'top bottom',end:'bottom top',scrub:1.2}});
   gsap.to('.contact-flower',{rotation:100,ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom top',scrub:1}});
  });
  // Tilt follows a real pointer only, and leaves keyboard and touch controls unchanged.
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  if(fine.matches){
   for(const frame of document.querySelectorAll('.video-frame')){
    listen(frame,'pointermove',event=>{const r=frame.getBoundingClientRect();gsap.to(frame,{rotationY:((event.clientX-r.left)/r.width-.5)*7,rotationX:-((event.clientY-r.top)/r.height-.5)*5,transformPerspective:900,duration:.6,ease:'power2.out'})});
    listen(frame,'pointerleave',()=>gsap.to(frame,{rotationX:0,rotationY:0,duration:.8,ease:'power3.out'}));
   }
   for(const button of document.querySelectorAll('.magnetic')){
    listen(button,'pointermove',event=>{const r=button.getBoundingClientRect();gsap.to(button,{x:(event.clientX-r.left-r.width/2)*.1,y:(event.clientY-r.top-r.height/2)*.14,duration:.4})});
    listen(button,'pointerleave',()=>gsap.to(button,{x:0,y:0,duration:.6,ease:'elastic.out(1,.6)'}));
   }
  }
  const generation=++heroGeneration;
  async function startHero(){if(innerWidth<=820||navigator.connection?.saveData||isDisabled()||generation!==heroGeneration||heroCleanup)return;const {initHero}=await import('./hero.js');if(isDisabled()||generation!==heroGeneration)return;heroCleanup=initHero(document.querySelector('.hero-stage'),edits,isDisabled)}
  listen(window,'resize',startHero);
  let idle;if('requestIdleCallback'in window)idle=requestIdleCallback(startHero,{timeout:1800});else idle=setTimeout(startHero,900);
  firstRun=false;
  cleanup=()=>{events.abort();lenis.destroy();gsap.ticker.remove(tick);context.revert();gsap.killTweensOf('.video-frame,.magnetic,#player-dialog,.work-card');gsap.set('.video-frame,.magnetic,#player-dialog,.work-card',{clearProps:'transform,opacity'});if('cancelIdleCallback'in window)cancelIdleCallback(idle);else clearTimeout(idle);heroGeneration++;heroCleanup?.();heroCleanup=null};
  ScrollTrigger.refresh();
 }
 window.addEventListener('portfolio:motion-change',setup);
 setup();
}
