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
const [edits, reviews, config] = await Promise.all(['edits','testimonials','site-config'].map(async name=>{const r=await fetch(`/${name}.json`);if(!r.ok)throw new Error(`Unable to load ${name}`);return r.json()}));
const grid = document.querySelector('#work-grid');
const formatTime = seconds => `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;

function card(edit){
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
document.querySelector('[data-filter="All"] span').textContent=String(edits.length).padStart(2,'0');
function updateCount(){const count=[...grid.children].filter(c=>!c.hidden).length;document.querySelector('.work-count').textContent=`${count} ${count===1?'edit':'edits'} / sound on when you press play`;document.querySelector('.empty-work').hidden=count>0}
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
function openPlayer(edit,trigger){
 lastTrigger=trigger;document.querySelectorAll('.video-frame').forEach(stopPreview);
 document.querySelector('#player-title').textContent=edit.title;
 document.querySelector('#player-category').textContent=edit.client?`${edit.category} / ${edit.client}`:edit.category;
 player.replaceChildren();
 for(const [src,type] of [[edit.mp4,'video/mp4'],[edit.webm,'video/webm']]){const source=document.createElement('source');source.src=src;source.type=type;player.append(source)}
 if(localPath(edit.captions)){const track=document.createElement('track');track.kind='captions';track.src=edit.captions;track.srclang='en';track.label='English';track.default=true;player.append(track)}
 player.poster=edit.poster;player.setAttribute('aria-label',`${edit.title}, ${edit.category} edit. Use controls to play with sound.`);player.muted=false;
 dialog.showModal();document.body.style.overflow='hidden';window.dispatchEvent(new Event('portfolio:player-open'));player.load();player.play().catch(()=>{});
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-edit]');if(!button)return;const edit=edits.find(e=>e.id===button.dataset.edit);if(edit)openPlayer(edit,button)});
document.querySelector('#close-player').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.replaceChildren();player.load();document.body.style.overflow='';lastTrigger?.focus({preventScroll:true});window.dispatchEvent(new Event('portfolio:player-close'))});

let missingReviews=0;
for(const review of reviews){
 const edit=edits.find(e=>e.id===review.videoRef||e.original===review.videoRef);
 if(!filled(review.quote)||!filled(review.name)||!filled(review.channel)||!safeUrl(review.channelUrl)||!localPath(review.avatar)||!edit){missingReviews++;continue}
 const piece=document.createElement('article');piece.className='review';
 piece.innerHTML=`${card(edit).innerHTML}<div class="review-copy"><blockquote>“${esc(review.quote)}”</blockquote><a class="review-identity" href="${esc(safeUrl(review.channelUrl))}" target="_blank" rel="noopener noreferrer"><img src="${esc(localPath(review.avatar))}" alt="${esc(review.channel)} avatar" loading="lazy"><p>${esc(review.name)}<small>${esc(review.channel)}</small></p></a>${filled(review.workedOn)?`<p class="review-worked">${esc(review.workedOn)}</p>`:''}${filled(review.result)?`<p class="review-result">${esc(review.result)}</p>`:''}${localPath(review.screenshot)?`<details><summary>See the original message</summary><img src="${esc(localPath(review.screenshot))}" alt="Original client message" loading="lazy"></details>`:''}</div>`;
 // card() includes text siblings; keep the paired video alone in the first column.
 const video=piece.querySelector('.video-frame');piece.replaceChildren(video,piece.querySelector('.review-copy'));
 document.querySelector('#review-list').append(piece);
}
document.querySelector('#testimonials').hidden=!document.querySelector('#review-list').children.length;

const whatsapp=filled(config.whatsapp)?config.whatsapp.replace(/\D/g,''):'';
document.querySelectorAll('.contact-whatsapp').forEach(link=>{
 if(whatsapp.length>=8){link.href=`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hey Harshith! I'd like to talk about an edit.")}`;link.target='_blank';link.rel='noopener noreferrer'}
 else {link.setAttribute('aria-disabled','true');link.setAttribute('aria-label','Message me on WhatsApp — contact details coming soon');link.addEventListener('click',event=>{event.preventDefault();document.querySelector('#contact').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})})}
});
const contactLinks=document.querySelector('#contact-links');
if(filled(config.email)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email)){const link=document.createElement('a');link.href=`mailto:${config.email}`;link.textContent='Email me';contactLinks.append(link)}
if(safeUrl(config.instagram)){const link=document.createElement('a');link.href=safeUrl(config.instagram);link.textContent='Instagram';link.target='_blank';link.rel='noopener noreferrer';contactLinks.append(link)}
document.querySelector('#contact-pending').hidden=whatsapp.length>=8;
if(import.meta.env.DEV&&(missingReviews||!whatsapp)){
 const warning=document.createElement('aside');warning.className='dev-warning';warning.setAttribute('role','status');warning.textContent=`Development only: ${missingReviews} unfilled reviews hidden. ${!whatsapp?'Add your contact details in public/site-config.json. ':''}Lifestyle assignment is provisional. Add confirmed client credits and URLs in public/edits.json.`;document.querySelector('main').append(warning);
}

import('./motion.js').then(({initMotion})=>initMotion(edits,motionDisabled)).catch(()=>{});
