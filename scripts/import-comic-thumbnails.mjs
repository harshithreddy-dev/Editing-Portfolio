import {readFile,mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import assert from 'node:assert/strict';
const manifest=JSON.parse(await readFile(process.argv[2]||'qa/comic-import.json','utf8'));
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
await mkdir('public/media/comic-v1',{recursive:true});
const proof=[];
for(let i=0;i<manifest.length;i++){
 const entry=manifest[i],edit=edits.find(e=>e.id===entry.id);
 assert(edit,`Unknown edit: ${entry.id}`);
 const output=`public/media/comic-v1/${entry.id}.webp`;
 await sharp(entry.source).resize(720,1280,{fit:'cover',position:'centre'}).webp({quality:90,effort:6}).toFile(output);
 await sharp(entry.source).resize(360,640,{fit:'cover',position:'centre'}).webp({quality:88,effort:6}).toFile(`public/media/comic-v1/${entry.id}-360.webp`);
 edit.thumbnail=`/media/comic-v1/${entry.id}.webp`;
 edit.thumbnailSmall=`/media/comic-v1/${entry.id}-360.webp`;
 const tile=await sharp(output).resize(225,400).toBuffer();
 proof.push({input:tile,left:(i%4)*225,top:Math.floor(i/4)*400});
}
await writeFile('public/edits.json',JSON.stringify(edits,null,2)+'\n');
await mkdir('qa',{recursive:true});
await sharp({create:{width:900,height:800,channels:3,background:'#101215'}}).composite(proof).webp({quality:90}).toFile('qa/comic-covers-proof.webp');
console.log(`Imported ${manifest.length} comic covers. No video files were read or encoded.`);
