import {readFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
const ids=new Set();
for(const edit of edits){
 assert(!ids.has(edit.id),`Duplicate edit ID: ${edit.id}`);ids.add(edit.id);
 // Placeholder cards ("Coming soon") have no media yet.
 if(edit.placeholder){assert(edit.title&&edit.category,`Missing placeholder metadata: ${edit.id}`);continue}
 assert(edit.title&&edit.category&&edit.duration>0,`Missing edit metadata: ${edit.id}`);
 if(edit.thumbnail){assert(edit.thumbnail.startsWith('/media/')&&!edit.thumbnail.includes('..'),`Invalid thumbnail: ${edit.id}`);assert((await stat(`public${edit.thumbnail}`)).size>0,`Missing thumbnail: ${edit.id}`)}
 if(edit.thumbnailSmall){assert(edit.thumbnailSmall.startsWith('/media/')&&!edit.thumbnailSmall.includes('..'),`Invalid responsive thumbnail: ${edit.id}`);assert((await stat(`public${edit.thumbnailSmall}`)).size>0,`Missing responsive thumbnail: ${edit.id}`)}
 for(const key of ['poster','preview',...(edit.hls?['hls']:['mp4','webm'])]){
  assert(edit[key]?.startsWith('/media/')&&!edit[key].includes('..'),`Invalid ${key}: ${edit.id}`);
  assert((await stat(`public${edit[key]}`)).size>0,`Empty ${key}: ${edit.id}`);
 }
 if(edit.hls){
  const manifest=await readFile(`public${edit.hls}`,'utf8');
  assert(manifest.includes('#EXT-X-ENDLIST'),'Client playlist must be complete');
  const base=`public${edit.hls.slice(0,edit.hls.lastIndexOf('/')+1)}`;
  const files=[...manifest.matchAll(/URI="([^"]+)"/g)].map(m=>m[1]).concat(manifest.split(/\r?\n/).filter(line=>line&&!line.startsWith('#')));
  assert(files.length>1,'Missing streaming segments');
  for(const file of files){assert(!file.includes('..')&&!file.includes('/'),'Invalid segment path');const asset=await stat(base+file);assert(asset.size>0&&asset.size<25*1024*1024,`Invalid segment: ${file}`)}
 }
}
assert((await stat('public/media/iron-man-hero.mp4')).size>0,'Missing hero loop');
assert((await stat('public/media/harshith.webp')).size>0,'Missing portrait');
assert((await stat('public/media/harshith-480.webp')).size>0,'Missing responsive portrait');
const reviews=JSON.parse(await readFile('public/testimonials.json','utf8'));
assert.equal(reviews.length,3,'Keep exactly three client records');
for(const review of reviews.filter(r=>r.quoteStatus==='sample')){assert(!review.quote,'Sample text must not be saved as real feedback');assert(review.sampleQuote&&ids.has(review.videoRef),'Sample must pair with a real edit')}
JSON.parse(await readFile('public/site-config.json','utf8'));
console.log(`Validated ${edits.length} edits and playback assets, streaming segments, hero loop, portrait, and three review records.`);
