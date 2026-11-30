import {CONTACT_EMAIL,emailHref,gmailHref,emailIsPlaceholder} from "./contact.js";
import './style.css';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let manuallyPaused = false;
try { manuallyPaused=sessionStorage.getItem('harshith-motion-paused')==='true' } catch {}
const motionDisabled=()=>reduced.matches||manuallyPaused;
const motionButton=document.querySelector('#motion-toggle');
function syncMotion(){
 const paused=motionDisabled();
 document.body.classList.toggle('motion-paused',paused);document.body.classList.toggle('motion-enabled',!paused);
 motionButton.setAttribute('aria-pressed',String(paused));motionButton.disabled=reduced.matches;
 motionButton.querySelector('.motion-label').textContent=reduced.matches?'Reduced motion':paused?'Resume motion':'Pause motion';
 motionButton.querySelector('.motion-icon').textContent=paused?'▶':'Ⅱ';
 window.dispatchEvent(new CustomEvent('portfolio:motion-change',{detail:{enabled:!paused}}));
 if(paused)document.querySelectorAll('.video-frame').forEach(stopPreview);
}
motionButton.addEventListener('click',()=>{manuallyPaused=!manuallyPaused;try{sessionStorage.setItem('harshith-motion-paused',String(manuallyPaused))}catch{}syncMotion()});
reduced.addEventListener('change',syncMotion);
syncMotion();
const filled = value => typeof value === 'string' && value.trim() && !value.includes('{{');
const safeUrl = value => {try {const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:null}catch{return null}};
const localPath = value => filled(value) && value.startsWith('/') && !value.startsWith('//') ? value : null;
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const [edits, config] = await Promise.all(['edits','site-config'].map(async name=>{const r=await fetch(`/${name}.json`);if(!r.ok)throw new Error(`Unable to load ${name}`);return r.json()}));
const grid = document.querySelector('#work-grid');
const formatTime = seconds => `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;

// Placeholder edits ("placeholder": true in edits.json) reuse the card shell
// with a gray "Coming soon" frame. Swap in real media fields to replace one.
function placeholderCard(edit){
 const article=document.createElement('article');article.className='work-card is-placeholder';article.dataset.category=edit.category;article.dataset.id=edit.id;
 article.innerHTML=`<div class="video-frame placeholder-frame" role="img" aria-label="${esc(edit.title)}: coming soon"><span class="tile-top"><span>${esc(edit.category)}</span><span>Soon</span></span><span class="placeholder-label" aria-hidden="true">Coming soon</span></div><h3>${esc(edit.title)}</h3><p>${esc(edit.category)} edit</p>`;
 return article;
}
function card(edit){
 if(edit.placeholder)return placeholderCard(edit);
 const article=document.createElement('article');article.className='work-card';article.dataset.category=edit.category;article.dataset.id=edit.id;
 const thumbnailSet=localPath(edit.thumbnailSmall)&&localPath(edit.thumbnail)?`srcset="${esc(edit.thumbnailSmall)} 360w, ${esc(edit.thumbnail)} 720w" sizes="(max-width:820px) 44vw, 22vw"`:'';
 if(edit.thumbnailStyle==='cinematic')article.classList.add('cinematic-card');
 article.style.setProperty('--cover-accent',/^#[0-9a-f]{6}$/i.test(edit.coverAccent||'')?edit.coverAccent:'#F5D547');
 const coverCopy=edit.coverTitle?`<span class="cover-copy" aria-hidden="true"><span>${esc(edit.coverTitle.lead)}</span><strong>${esc(edit.coverTitle.emphasis)}</strong></span>`:'';
 article.innerHTML=`<button class="video-frame" data-edit="${esc(edit.id)}"><img src="${esc(localPath(edit.thumbnail)||edit.poster)}" ${thumbnailSet} alt="${edit.thumbnailStyle==='comic'?'Comic illustration of':'Frame from'} ${esc(edit.title)}" loading="lazy" width="720" height="1280"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-preview="${esc(edit.preview)}"></video><span class="tile-top"><span>${esc(edit.category)}</span><span>${formatTime(edit.duration)}</span></span>${coverCopy}<span class="tile-bottom">Watch edit <span class="mini-play" aria-hidden="true">▶</span></span></button><h3>${esc(edit.title)}</h3><p>${edit.client?(safeUrl(edit.clientUrl)?`<a href="${esc(safeUrl(edit.clientUrl))}" target="_blank" rel="noopener noreferrer">${esc(edit.client)}</a>`:esc(edit.client)):`${esc(edit.category)} edit`}</p>`;
 const previewButton=document.createElement('button');previewButton.className='preview-toggle';previewButton.dataset.previewEdit=edit.id;previewButton.setAttribute('aria-pressed','false');previewButton.textContent='Preview muted';previewButton.setAttribute('aria-label',`Preview muted: ${edit.title}`);article.append(previewButton);
 return article;
}
edits.forEach(edit=>grid.append(card(edit)));
// "Recent edits" strip under the hero: list the edit IDs from edits.json here.
const RECENT_EDIT_IDS=['tejaswi','pooja-sannidhi','90-day'];
const recentGrid=document.querySelector('#recent-grid');
for(const id of RECENT_EDIT_IDS){const edit=edits.find(e=>e.id===id&&!e.placeholder);if(edit)recentGrid.append(card(edit))}
document.querySelector('#recent').hidden=!recentGrid.children.length;
document.querySelector('[data-filter="All"] span').textContent=String(edits.filter(e=>!e.placeholder).length).padStart(2,'0');
function updateCount(){
 const visible=[...grid.children].filter(c=>!c.hidden),count=visible.filter(c=>!c.classList.contains('is-placeholder')).length;
 document.querySelector('.work-count').textContent=count?`${count} ${count===1?'edit':'edits'} / sound on when you press play`:visible.length?'New edits coming soon':'';
 document.querySelector('.empty-work').hidden=visible.length>0;
}
updateCount();

// Each service has a small, usable graphic study. Hover is an enhancement;
// click and keyboard focus offer exactly the same selection on every device.
const studio=document.querySelector('#studio-preview');
const serviceLabels={reels:'Find the story. Make it move.',captions:'Every word gets its moment.',posting:'Good edits. Ready for the feed.',daily:'A rhythm you can keep coming back to.'};
function selectService(button){
 const mode=button.dataset.service;if(studio.dataset.mode===mode)return;
 studio.dataset.mode=mode;studio.setAttribute('aria-label',`Service illustration: ${button.firstChild.textContent.trim()}`);
 studio.querySelector('.studio-label').textContent=serviceLabels[mode];
 document.querySelectorAll('.service-select').forEach(item=>{item.setAttribute('aria-pressed',String(item===button));item.closest('article').classList.toggle('is-active',item===button)});
 window.dispatchEvent(new CustomEvent('portfolio:service-change',{detail:{mode}}));
}
document.querySelectorAll('.service-select').forEach(button=>{
 button.addEventListener('click',()=>selectService(button));button.addEventListener('focus',()=>selectService(button));
 button.closest('article').addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')selectService(button)});
});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 window.dispatchEvent(new Event('portfolio:filter-before'));
 grid.classList.toggle('is-filtered',button.dataset.filter!=='All');
 document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
 for(const article of grid.children){article.hidden=button.dataset.filter!=='All'&&article.dataset.category!==button.dataset.filter;if(article.hidden)stopPreview(article.querySelector('.video-frame'))}
 updateCount();
 window.dispatchEvent(new Event('portfolio:filter-after'));
}));

// The observer grants permission to fetch a preview; hover/focus actually starts it.
const visiblePreviews=new WeakSet();
const previewObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visiblePreviews.add(entry.target);else{visiblePreviews.delete(entry.target);stopPreview(entry.target)}}},{threshold:.12});
async function startPreview(frame,manual=false){
 if((!manual&&(motionDisabled()||navigator.connection?.saveData))||!visiblePreviews.has(frame)||dialog.open)return;
 const video=frame.querySelector('video');if(!video)return;
 if(!video.src)video.src=video.dataset.preview;
 try{await video.play();if(manual||frame.matches(':hover,:focus-visible')){frame.classList.add('previewing');frame.closest('.work-card')?.querySelector('.preview-toggle')?.setAttribute('aria-pressed','true')}else video.pause()}catch{}
}
function stopPreview(frame){if(!frame)return;frame.querySelector('video')?.pause();frame.classList.remove('previewing');frame.closest('.work-card')?.querySelector('.preview-toggle')?.setAttribute('aria-pressed','false')}
for(const frame of document.querySelectorAll('.video-frame')){
 previewObserver.observe(frame);frame.addEventListener('pointerenter',()=>startPreview(frame));frame.addEventListener('pointerleave',()=>stopPreview(frame));frame.addEventListener('focus',()=>startPreview(frame));frame.addEventListener('blur',()=>stopPreview(frame));
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-preview-edit]');if(!button)return;const frame=button.closest('.work-card').querySelector('.video-frame');if(frame.classList.contains('previewing'))stopPreview(frame);else{document.querySelectorAll('.video-frame').forEach(stopPreview);startPreview(frame,true)}});

const dialog=document.querySelector('#player-dialog');
dialog.dataset.lenisPrevent='';
const player=document.querySelector('#full-player');
let lastTrigger;
let stream=null,playerGeneration=0;
const playerHint=document.querySelector('.player-hint');
const defaultPlayerHint=playerHint.textContent;
function openPlayer(edit,trigger){
 const generation=++playerGeneration;stream?.destroy();stream=null;player.removeAttribute('src');playerHint.textContent=defaultPlayerHint;
 lastTrigger=trigger;document.querySelectorAll('.video-frame').forEach(stopPreview);
 document.querySelector('#player-title').textContent=edit.title;
 document.querySelector('#player-category').textContent=edit.client?`${edit.category} / ${edit.client}`:edit.category;
 player.replaceChildren();
 if(!localPath(edit.hls))for(const [src,type] of [[edit.mp4,'video/mp4'],[edit.webm,'video/webm']]){if(!localPath(src))continue;const source=document.createElement('source');source.src=src;source.type=type;player.append(source)}
 if(localPath(edit.captions)){const track=document.createElement('track');track.kind='captions';track.src=edit.captions;track.srclang='en';track.label='English';track.default=true;player.append(track)}
 player.poster=edit.poster;player.setAttribute('aria-label',`${edit.title}, ${edit.category} edit. Use controls to play with sound.`);player.muted=false;
 dialog.showModal();document.body.style.overflow='hidden';window.dispatchEvent(new Event('portfolio:player-open'));
 if(localPath(edit.hls)){
  if(player.canPlayType('application/vnd.apple.mpegurl')){player.src=edit.hls;player.load();player.play().catch(()=>{})}
  else import('hls.js/dist/hls.light.mjs').then(({default:Hls})=>{
   if(generation!==playerGeneration||!dialog.open)return;
   if(!Hls.isSupported()){playerHint.textContent='This browser cannot play this stream. Try a current Chrome, Edge, Firefox or Safari browser.';return}
   stream=new Hls({enableWorker:false,maxBufferLength:15,maxMaxBufferLength:30});
   stream.loadSource(edit.hls);stream.attachMedia(player);
   stream.on(Hls.Events.MANIFEST_PARSED,()=>{if(generation===playerGeneration)player.play().catch(()=>{})});
   stream.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal&&generation===playerGeneration){playerHint.textContent='The video could not load. Close and reopen it to try again.';stream?.destroy();stream=null}});
  }).catch(()=>{if(generation===playerGeneration)playerHint.textContent='The video could not load. Close and reopen it to try again.'});
 }else{player.load();player.play().catch(()=>{})}
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-edit]');if(!button)return;const edit=edits.find(e=>e.id===button.dataset.edit);if(edit)openPlayer(edit,button)});
document.querySelector('#close-player').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{playerGeneration++;stream?.destroy();stream=null;player.pause();player.removeAttribute('src');player.replaceChildren();player.load();document.body.style.overflow='';lastTrigger?.focus({preventScroll:true});window.dispatchEvent(new Event('portfolio:player-close'))});


const whatsapp=filled(config.whatsapp)?config.whatsapp.replace(/\D/g,''):'';
document.querySelectorAll('.contact-whatsapp').forEach(link=>{
 if(whatsapp.length>=8){link.href=`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hey Harshith! I'd like to talk about an edit.")}`;link.target='_blank';link.rel='noopener noreferrer'}
 else {link.setAttribute('aria-disabled','true');link.setAttribute('aria-label','Message me on WhatsApp — contact details coming soon');link.addEventListener('click',event=>{event.preventDefault();document.querySelector('#contact').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})})}
});
document.querySelectorAll('[data-email]').forEach(link=>{link.href=emailHref(link.dataset.email)});
// Desktop: many visitors have no desktop mail app, so a bare mailto: does nothing.
// Offer Gmail, the mail app, or copying the address. Phones go straight to mailto:.
const emailDialog=document.querySelector('#email-dialog');emailDialog.dataset.lenisPrevent='';
const emailStatus=document.querySelector('#email-status');
const touchFirst=matchMedia('(pointer:coarse)');
document.querySelector('#email-address').textContent=CONTACT_EMAIL;
let emailTrigger=null;
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-email]');
 if(!link||touchFirst.matches||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();emailTrigger=link;
 document.querySelector('#email-gmail').href=gmailHref(link.dataset.email);
 document.querySelector('#email-app').href=emailHref(link.dataset.email);
 emailStatus.textContent='';emailDialog.showModal();
});
document.querySelector('#close-email').addEventListener('click',()=>emailDialog.close());
document.querySelectorAll('#email-gmail,#email-app').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>emailDialog.close(),150)));
emailDialog.addEventListener('click',event=>{if(event.target===emailDialog){const r=emailDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)emailDialog.close()}});
emailDialog.addEventListener('close',()=>emailTrigger?.focus({preventScroll:true}));
document.querySelector('#email-copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(CONTACT_EMAIL);emailStatus.textContent='Copied. Paste it into any email app.'}
 catch{const range=document.createRange();range.selectNodeContents(document.querySelector('#email-address'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);emailStatus.textContent='Selected. Press Ctrl+C (or Cmd+C) to copy.'}
});
const contactLinks=document.querySelector('#contact-links');
if(safeUrl(config.instagram)){const link=document.createElement('a');link.href=safeUrl(config.instagram);link.textContent='Instagram';link.target='_blank';link.rel='noopener noreferrer';contactLinks.append(link)}
document.querySelector('#contact-pending').hidden=whatsapp.length>=8;
if(import.meta.env.DEV&&emailIsPlaceholder())console.warn('Development only: set CONTACT_EMAIL in src/contact.js. The Email me buttons use a placeholder address.');
if(import.meta.env.DEV&&!whatsapp){
 const warning=document.createElement('aside');warning.className='dev-warning';warning.setAttribute('role','status');warning.textContent='Development only: add your WhatsApp number in public/site-config.json.';document.querySelector('main').append(warning);
}

import('./motion.js').then(({initMotion})=>initMotion(edits,motionDisabled)).catch(()=>{});
