import './clients.css';

const filled=value=>typeof value==='string'&&value.trim()&&!value.includes('{{');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:null}catch{return null}};
const local=value=>filled(value)&&value.startsWith('/')&&!value.startsWith('//')&&!value.includes('..');
const time=seconds=>`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;

export function renderClientStories(reviews,edits){
 let missing=0;
 for(const review of reviews){
  const edit=edits.find(e=>e.id===review.videoRef||e.original===review.videoRef);
  if(!filled(review.name)||!filled(review.channel)||!url(review.channelUrl)||!edit){missing++;continue}
  const real=review.quoteStatus==='verified'&&filled(review.quote);
  const sample=!real&&review.quoteStatus==='sample'&&filled(review.sampleQuote);
  const feedback=real?`<div class="client-feedback"><p class="feedback-label">In their words</p><blockquote>“${esc(review.quote)}”</blockquote><p class="feedback-credit">${esc(review.name)}</p>${filled(review.result)?`<p class="review-result">${esc(review.result)}</p>`:''}${local(review.screenshot)?`<details><summary>See the original message</summary><img src="${esc(review.screenshot)}" alt="Original client message" loading="lazy"></details>`:''}</div>`:sample?`<div class="client-feedback sample-feedback"><p class="feedback-label"><span class="sample-badge">Sample testimonial</span></p><p class="feedback-disclosure">Illustrative wording — not client feedback.</p><blockquote>“${esc(review.sampleQuote)}”</blockquote><p class="feedback-credit">The client's actual words will replace this sample.</p></div>`:`<div class="client-feedback"><p class="feedback-label">Client feedback</p><p class="feedback-disclosure">Their words will be added here.</p></div>`;
  const piece=document.createElement('article');piece.className='client-story';piece.dataset.client=edit.id;piece.setAttribute('aria-labelledby',`client-${edit.id}`);
  piece.innerHTML=`<div class="client-identity"><span class="client-monogram" aria-hidden="true">${esc(review.initials||review.name.slice(0,2))}</span><div><p class="client-kind">${esc(review.type||'Client collaboration')}</p><h3 id="client-${esc(edit.id)}">${esc(review.name)}</h3><a class="client-instagram" href="${esc(url(review.channelUrl))}" target="_blank" rel="noopener noreferrer">${esc(review.channel)}<span aria-hidden="true">↗</span><span class="sr-only"> on Instagram, opens a new tab</span></a></div></div><div class="client-film"><button class="client-film-button" data-edit="${esc(edit.id)}" aria-label="Watch the ${esc(review.name)} edit"><img src="${esc(edit.thumbnail||edit.poster)}" srcset="${esc(edit.thumbnailSmall||edit.thumbnail)} 360w, ${esc(edit.thumbnail||edit.poster)} 720w" sizes="(max-width:560px) 76vw, (max-width:820px) 40vw, 29vw" alt="Frame from the ${esc(review.name)} ${esc(edit.category.toLowerCase())} edit" loading="lazy" width="720" height="1280"><span class="client-film-meta"><span>${esc(edit.category)} edit</span><span>${time(edit.duration)}</span></span><span class="client-film-play"><span aria-hidden="true">▶</span>Watch the edit</span></button><p class="client-film-caption">${edit.id==='tejaswi'?'Vietnam, day one.':'A closer look at the details.'}<span>1080p / ${esc(edit.category)}</span></p></div><div class="client-story-copy"><p class="client-description">${esc(review.description||'')}</p>${filled(review.workedOn)?`<p class="client-scope">${esc(review.workedOn)}</p>`:''}${feedback}</div>`;
  document.querySelector('#client-stories').append(piece);
 }
 document.querySelector('#clients').hidden=!document.querySelector('#client-stories').children.length;
 return missing;
}
