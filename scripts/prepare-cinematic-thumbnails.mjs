import {spawn} from 'node:child_process';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

// Extract stills only. Never writes to, re-encodes or filters a video file.
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
const selections={
 'iron-man':{time:2.3,x:.5,lead:'Iron',emphasis:'Man',accent:'#F5D547'},
 'tony-stark':{time:25.8,x:.5,lead:'The mind of',emphasis:'Tony Stark',accent:'#C7B6F8'},
 'wanda':{time:16.2,x:.38,lead:'The Scarlet',emphasis:'Witch',accent:'#F5D547'},
 'dr-strange':{time:25.6,x:.33,lead:'Doctor',emphasis:'Strange',accent:'#C7B6F8'},
 'thor':{time:16.8,x:.58,lead:'The God of',emphasis:'Thunder',accent:'#F5D547'},
 'tony-banner':{time:7.6,x:.5,lead:'Stark meets',emphasis:'Banner',accent:'#C7B6F8'},
 '90-day':{time:27,x:.70,lead:'A new',emphasis:'Chapter',accent:'#F5D547'},
 'bnd-bku':{time:7.2,x:.48,lead:'BND',emphasis:'× BKU',accent:'#C7B6F8'}
};
await mkdir('public/media/cinematic-v1',{recursive:true});
await mkdir('qa/cinematic-stills',{recursive:true});
const proof=[];
for(let i=0;i<edits.length;i++){
 const edit=edits[i],selection=selections[edit.id];if(!selection)continue;
 const still=`qa/cinematic-stills/${edit.id}.png`;
 const crop=edit.id==='90-day'?`crop=trunc(ih*.82*9/16/2)*2:trunc(ih*.82/2)*2:max(0\\,min(iw-ow\\,iw*${selection.x}-ow/2)):ih*.09`:`crop=trunc(ih*9/16/2)*2:ih:max(0\\,min(iw-ow\\,iw*${selection.x}-ow/2)):0`;
 await new Promise((resolve,reject)=>{
  const args=['-hide_banner','-loglevel','error','-y','-ss',String(selection.time),'-threads','2','-i',edit.original,'-vf',`${edit.id==='iron-man'?'thumbnail=30,':''}${crop}`,'-frames:v','1',still];
  const child=spawn(ffmpeg,args,{windowsHide:true});let error='';child.stderr.on('data',d=>error+=d);child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error(error)));
 });
 for(const width of [720,360]){await sharp(still).resize(width,Math.round(width*16/9)).webp({quality:88,effort:6}).toFile(`public/media/cinematic-v1/${edit.id}${width===360?'-360':''}.webp`)}
 edit.thumbnail=`/media/cinematic-v1/${edit.id}.webp`;edit.thumbnailSmall=`/media/cinematic-v1/${edit.id}-360.webp`;edit.thumbnailStyle='cinematic';
 edit.coverTitle={lead:selection.lead,emphasis:selection.emphasis};edit.coverAccent=selection.accent;
 proof.push({input:await sharp(still).resize(225,400).toBuffer(),left:(i%4)*225,top:Math.floor(i/4)*400});
 console.log(`Still ready: ${edit.id}`);
}
await writeFile('public/edits.json',JSON.stringify(edits,null,2)+'\n');
await sharp({create:{width:900,height:800,channels:3,background:'#101215'}}).composite(proof).webp({quality:90}).toFile('qa/cinematic-proof.webp');
console.log('Eight cinematic covers ready. Video files untouched.');
