import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

// Still images only. Keep playback posters and every video byte unchanged.
const selections=[
 {id:'tejaswi',file:'Teju akka.mp4',time:9.5,crop:'crop=2160:3840:0:0',asset:'tejaswi-9-5'},
 {id:'pooja-sannidhi',file:'Poojasannidhi.mp4',time:13,crop:'crop=1242:2208:459:0'}
];
const output='public/media/clients/covers-v2';
await mkdir(output,{recursive:true});await mkdir('qa/thumb-candidates',{recursive:true});
const edits=JSON.parse(await readFile('public/edits.json','utf8'));
const proof=[];
const selected=process.argv[2]?selections.filter(item=>item.id===process.argv[2]):selections;
if(!selected.length)throw Error('Unknown client cover selection');
for(let i=0;i<selected.length;i++){
 const {id,file,time,crop,asset=id}=selected[i];
 const still=`qa/thumb-candidates/${id}-selected.png`;
 await new Promise((resolve,reject)=>{const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-ss',String(time),'-threads','2','-i',file,'-vf',crop,'-frames:v','1',still],{windowsHide:true});let error='';child.stderr.on('data',d=>error+=d);child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error(error)))});
 for(const width of [720,360])await sharp(still).resize(width,Math.round(width*16/9)).webp({quality:92,effort:6}).toFile(`${output}/${asset}${width===360?'-360':''}.webp`);
 const edit=edits.find(e=>e.id===id);if(!edit)throw Error(`Missing edit: ${id}`);
 edit.thumbnail=`/media/clients/covers-v2/${asset}.webp`;edit.thumbnailSmall=`/media/clients/covers-v2/${asset}-360.webp`;
 proof.push({input:await sharp(still).resize(360,640).toBuffer(),left:i*360,top:0});
 console.log(`New cover ready: ${id}`);
}
await writeFile('public/edits.json',JSON.stringify(edits,null,2)+'\n');
await sharp({create:{width:selected.length*360,height:640,channels:3,background:'#101215'}}).composite(proof).webp({quality:92}).toFile('qa/thumb-candidates/new-client-covers.webp');
