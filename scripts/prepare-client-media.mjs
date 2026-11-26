import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir,access,rename} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

// Add these two client films only. Existing edits and source files stay intact.
const clients=[
 {id:'tejaswi',original:'Teju akka.mp4',title:'Vietnam, day one — Tejaswi Anumole',category:'Lifestyle',client:'Tejaswi Anumole',clientUrl:'https://www.instagram.com/tejaswi_anumole/',duration:110,width:2160,height:3840,time:3,coverTitle:{lead:'Vietnam',emphasis:'Day one'},coverAccent:'#C7B6F8'},
 {id:'pooja-sannidhi',original:'Poojasannidhi.mp4',title:'Pooja Sannidhi — a brand story',category:'Brand',client:'Pooja Sannidhi',clientUrl:'https://www.instagram.com/poojasannidhi_/',duration:42,width:2160,height:3840,time:10,coverTitle:{lead:'Pooja',emphasis:'Sannidhi'},coverAccent:'#F5D547'}
];
const run=args=>new Promise((resolve,reject)=>{const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{windowsHide:true});let error='';child.stderr.on('data',d=>error+=d);child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error(error)))});
const exists=async file=>{try{await access(file);return true}catch{return false}};
await mkdir('qa/client-stills',{recursive:true});
await mkdir('public/media/clients',{recursive:true});
for(const edit of clients){
 const candidates=edit.id==='tejaswi'?[3,20,45,80]:[2,10,20,30];
 const frames=[];
 for(let i=0;i<candidates.length;i++){
  const file=`qa/client-stills/${edit.id}-${i}.png`;
  await run(['-ss',String(candidates[i]),'-threads','2','-i',edit.original,'-vf','scale=360:640','-frames:v','1',file]);
  frames.push({input:await sharp(file).extend({top:0,bottom:30,left:0,right:0,background:'#101215'}).toBuffer(),left:i*360,top:0});
 }
 await sharp({create:{width:1440,height:670,channels:3,background:'#101215'}}).composite(frames).webp({quality:88}).toFile(`qa/client-stills/${edit.id}-proof.webp`);
 await run(['-ss',String(edit.time),'-threads','2','-i',edit.original,'-vf','scale=720:1280','-frames:v','1',`public/media/clients/${edit.id}.webp`]);
 await sharp(`public/media/clients/${edit.id}.webp`).resize(360,640).webp({quality:88}).toFile(`public/media/clients/${edit.id}-360.webp`);
 console.log(`Posters ready: ${edit.id}`);
}
await Promise.all(clients.map(async edit=>{
 const dest=`public/media/clients/${edit.id}`;
 const master=edit.id==='tejaswi'?'qa/client-stills/tejaswi-full-hd.mp4':`${dest}.mp4`;
 if(edit.id==='tejaswi'&&await exists(`${dest}.mp4`)&&!await exists(master))await rename(`${dest}.mp4`,master);
 if(edit.id==='tejaswi'&&await exists(`${dest}.webm`))await rename(`${dest}.webm`,'qa/client-stills/tejaswi-720.webm');
 if(!await exists(master)){
  console.log(`Encoding Full HD: ${edit.id}`);
  await run(['-threads','3','-i',edit.original,'-map','0:v:0','-map','0:a:0?','-vf','scale=1080:1920:flags=lanczos,setsar=1','-c:v','libx264','-preset','veryfast','-crf','20','-threads','3','-c:a','aac','-b:a','160k','-movflags','+faststart',master]);
 }
 if(!await exists(`${dest}-preview.mp4`))await run(['-ss',String(edit.time),'-threads','2','-i',edit.original,'-t','4','-an','-vf','scale=360:640,fps=24','-c:v','libx264','-preset','veryfast','-crf','25','-threads','2','-movflags','+faststart',`${dest}-preview.mp4`]);
 if(edit.id==='tejaswi'){
  await mkdir('public/media/clients/tejaswi',{recursive:true});
  // Copy the encoded H.264/AAC packets into small fMP4 segments, no further compression.
  await run(['-i',master,'-map','0:v:0','-map','0:a:0','-c','copy','-f','hls','-hls_time','4','-hls_playlist_type','vod','-hls_segment_type','fmp4','-hls_fmp4_init_filename','init.mp4','-hls_segment_filename','public/media/clients/tejaswi/part-%03d.m4s','public/media/clients/tejaswi/index.m3u8']);
 }else if(!await exists(`${dest}.webm`))await run(['-threads','2','-i',master,'-vf','scale=720:1280','-c:v','libvpx-vp9','-b:v','0','-crf','30','-deadline','realtime','-cpu-used','8','-row-mt','1','-threads','2','-c:a','libopus','-b:a','96k',`${dest}.webm`]);
 console.log(`Client film ready: ${edit.id}`);
}));
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
for(const {time,...edit} of clients){
 const item={...edit,categoryConfirmed:true,poster:`/media/clients/${edit.id}.webp`,thumbnail:`/media/clients/${edit.id}.webp`,thumbnailSmall:`/media/clients/${edit.id}-360.webp`,thumbnailStyle:'cinematic',mp4:edit.id==='tejaswi'?null:`/media/clients/${edit.id}.mp4`,webm:edit.id==='tejaswi'?null:`/media/clients/${edit.id}.webm`,hls:edit.id==='tejaswi'?'/media/clients/tejaswi/index.m3u8':null,preview:`/media/clients/${edit.id}-preview.mp4`,captions:null};
 const index=edits.findIndex(e=>e.id===edit.id);
 if(index===-1)edits.push(item);
 else{const saved=edits[index];item.thumbnail=saved.thumbnail||item.thumbnail;item.thumbnailSmall=saved.thumbnailSmall||item.thumbnailSmall;edits[index]=item}
}
await writeFile('public/edits.json',JSON.stringify(edits,null,2)+'\n');
console.log('Both client films added. Original 4K files were read only.');
