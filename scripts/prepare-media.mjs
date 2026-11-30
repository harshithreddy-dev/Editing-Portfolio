import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

const root = process.cwd();
const output = path.join(root, 'public/media');
await mkdir(output, {recursive:true});
const titles = {
 'IRONMAN-FINAL.mp4':['iron-man','Iron Man','Film & Fandom'],
 'TonyStark-Final.mp4':['tony-stark','The mind of Tony Stark','Film & Fandom'],
 'Wanda.mp4':['wanda','The Scarlet Witch','Film & Fandom'],
 'Dr Strange.mp4':['dr-strange','Doctor Strange','Film & Fandom'],
 'Thor.mp4':['thor','The God of Thunder','Film & Fandom'],
 'Tony&Banner.mp4':['tony-banner','Stark meets Banner','Film & Fandom'],
 '90day-intro-final.mp4':['90-day','A new chapter','Lifestyle'],
 'BND x BKU.mp4':['bnd-bku','BND × BKU','Film'],
};
function run(args, capture=false) { return new Promise((resolve,reject)=>{
 const child = spawn(ffmpeg,['-hide_banner','-y',...args],{windowsHide:true});
 let stderr=''; child.stderr.on('data',d=>{stderr+=d; if(stderr.length>16000)stderr=stderr.slice(-16000)});
 child.on('error',reject);child.on('close',code=>code===0||capture?resolve(stderr):reject(new Error(stderr)));
}); }
async function exists(file){try{await access(file);return true}catch{return false}}
const edits=[];
const previous = new Map(JSON.parse(await readFile(path.join(root,'public/edits.json'),'utf8').catch(()=>'[]')).map(edit=>[edit.id,edit]));
for (const [filename,[id,title,category]] of Object.entries(titles)) {
 const input=path.join(root,filename); if(!await exists(input))continue;
 const info=await run(['-i',input],true);
 const duration=info.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
 const seconds=duration?Number(duration[1])*3600+Number(duration[2])*60+Number(duration[3]):0;
 const dims=info.match(/Video:.*? (\d{3,5})x(\d{3,5})/);
 const saved=previous.get(id)||{};
 edits.push({id,title:saved.title||title,category:saved.category||category,categoryConfirmed:saved.categoryConfirmed??(category!=='Lifestyle'),client:saved.client||null,clientUrl:saved.clientUrl||null,original:filename,duration:Math.round(seconds),width:Number(dims?.[1]||1080),height:Number(dims?.[2]||1920),poster:`/media/${id}.webp`,thumbnail:saved.thumbnail||null,thumbnailSmall:saved.thumbnailSmall||null,thumbnailStyle:saved.thumbnailStyle||null,coverTitle:saved.coverTitle||null,coverAccent:saved.coverAccent||null,mp4:`/media/${id}.mp4`,webm:`/media/${id}.webm`,preview:`/media/${id}-preview.mp4`,captions:saved.captions||null});
}
const mediaEdits=[...edits];
// Client films use their dedicated preparation pipeline; retain their records.
for(const saved of previous.values())if(!edits.some(edit=>edit.id===saved.id))edits.push(saved);
// Keep the hand-edited order of edits.json (placeholders included); new edits go last.
const order=[...previous.keys()],rank=id=>{const i=order.indexOf(id);return i<0?order.length:i};
edits.sort((a,b)=>rank(a.id)-rank(b.id));
await writeFile(path.join(root,'public/edits.json'),JSON.stringify(edits,null,2));
await sharp(path.join(root,'Harshith.jpeg')).resize({width:900,withoutEnlargement:true}).webp({quality:85}).toFile(path.join(output,'harshith.webp'));
await sharp(path.join(root,'Harshith.jpeg')).resize({width:480,withoutEnlargement:true}).webp({quality:82}).toFile(path.join(output,'harshith-480.webp'));
let index=0;
async function worker(){while(index<mediaEdits.length){const edit=mediaEdits[index++];const input=path.join(root,edit.original);console.log(`Preparing ${edit.original}`);
 const base=['-threads','2','-i',input];
 const scale="scale=720:1280:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1";
 const mp4=path.join(output,`${edit.id}.mp4`);
 if(!await exists(mp4))await run([...base,'-vf',scale,'-c:v','libx264','-preset','veryfast','-crf','26','-threads','2','-c:a','aac','-b:a','96k','-movflags','+faststart',mp4]);
 const poster=path.join(output,`${edit.id}.webp`);
 const posterTime={'iron-man':2.3,'tony-stark':25.8,'wanda':16.2,'dr-strange':25.6,'thor':16.8,'tony-banner':7.6,'90-day':27,'bnd-bku':7.2}[edit.id];
 await run(['-ss',String(posterTime),...base,'-vf',`${edit.id==='iron-man'?'thumbnail=30,':''}${scale}`,'-frames:v','1','-quality','85',poster]);
 const preview=path.join(output,`${edit.id}-preview.mp4`);
 if(!await exists(preview))await run(['-ss','1',...base,'-t','4','-an','-vf','scale=360:-2,fps=24','-c:v','libx264','-preset','veryfast','-crf','29','-threads','2','-movflags','+faststart',preview]);
 const webm=path.join(output,`${edit.id}.webm`);
 if(!await exists(webm))await run(['-threads','2','-i',mp4,'-vf',scale,'-c:v','libvpx-vp9','-b:v','0','-crf','38','-deadline','realtime','-cpu-used','8','-row-mt','1','-threads','2','-c:a','libopus','-b:a','64k',webm]);
 console.log(`Ready: ${edit.id}`);
}}
await Promise.all([worker(),worker()]);
await run(['-ss','1','-threads','2','-i',path.join(root,'IRONMAN-FINAL.mp4'),'-t','4','-an','-vf','crop=trunc(ih*9/16/2)*2:ih,scale=540:960,fps=24','-c:v','libx264','-preset','veryfast','-crf','26','-threads','2','-movflags','+faststart',path.join(output,'iron-man-hero.mp4')]);
console.log('All eight edits and the portrait are ready.');
