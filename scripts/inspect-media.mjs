import ffmpeg from 'ffmpeg-static';
import {spawnSync} from 'node:child_process';
import {mkdir,readFile} from 'node:fs/promises';
import sharp from 'sharp';
await mkdir('qa',{recursive:true});
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
const layers=[];
for(let i=0;i<edits.length;i++){
 const edit=edits[i],frames=[];
 for(let j=0;j<4;j++){
  const filename=`qa/${edit.id}-${j}.jpg`;
  spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-ss',String(edit.duration*(j+1)/5),'-i',edit.original,'-frames:v','1','-vf','scale=320:200:force_original_aspect_ratio=decrease,pad=320:200:(ow-iw)/2:(oh-ih)/2',filename],{windowsHide:true});
  frames.push({input:filename,left:j*320,top:0});
 }
 const row=await sharp({create:{width:1280,height:200,channels:3,background:'#101215'}}).composite(frames).jpeg().toBuffer();
 layers.push({input:row,left:0,top:i*225+25});
 const label=Buffer.from(`<svg width="1280" height="25"><text x="8" y="18" fill="white" font-family="Arial" font-size="14">${edit.id} — 20%, 40%, 60%, 80%</text></svg>`);layers.push({input:label,left:0,top:i*225});
}
await sharp({create:{width:1280,height:edits.length*225,channels:3,background:'#101215'}}).composite(layers).jpeg({quality:85}).toFile('qa/contact-sheet.jpg');
