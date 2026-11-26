import {readFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
const ids=new Set();
for(const edit of edits){
 assert(!ids.has(edit.id),`Duplicate edit ID: ${edit.id}`);ids.add(edit.id);
 assert(edit.title&&edit.category&&edit.duration>0,`Missing edit metadata: ${edit.id}`);
 if(edit.thumbnail){assert(edit.thumbnail.startsWith('/media/')&&!edit.thumbnail.includes('..'),`Invalid thumbnail: ${edit.id}`);assert((await stat(`public${edit.thumbnail}`)).size>0,`Missing thumbnail: ${edit.id}`)}
 if(edit.thumbnailSmall){assert(edit.thumbnailSmall.startsWith('/media/')&&!edit.thumbnailSmall.includes('..'),`Invalid responsive thumbnail: ${edit.id}`);assert((await stat(`public${edit.thumbnailSmall}`)).size>0,`Missing responsive thumbnail: ${edit.id}`)}
 for(const key of ['poster','mp4','webm','preview']){
  assert(edit[key]?.startsWith('/media/')&&!edit[key].includes('..'),`Invalid ${key}: ${edit.id}`);
  assert((await stat(`public${edit[key]}`)).size>0,`Empty ${key}: ${edit.id}`);
 }
}
assert((await stat('public/media/iron-man-hero.mp4')).size>0,'Missing hero loop');
assert((await stat('public/media/harshith.webp')).size>0,'Missing portrait');
assert((await stat('public/media/harshith-480.webp')).size>0,'Missing responsive portrait');
assert.equal(JSON.parse(await readFile('public/testimonials.json','utf8')).length,3,'Keep exactly three client records');
JSON.parse(await readFile('public/site-config.json','utf8'));
console.log(`Validated ${edits.length} edits, 32 media assets, hero loop, portrait, and three review records.`);
