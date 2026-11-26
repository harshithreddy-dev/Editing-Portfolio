import * as THREE from 'three';

export function initHero(stage,edits,reduced){
 let cleanup=null,visible=false,loading=false,epoch=0;
 const selected=['tony-stark','iron-man','wanda'].map(id=>edits.find(e=>e.id===id)).filter(Boolean);
 async function create(){
  if(loading||cleanup||reduced.matches||innerWidth<=700)return;loading=true;const generation=++epoch;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:devicePixelRatio<2,powerPreference:'low-power'})}catch{loading=false;return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
  const host=stage.querySelector('.hero-canvas');host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.z=9.8;
  const group=new THREE.Group();scene.add(group);
  const resources=[],videos=[],loader=new THREE.TextureLoader();
  const positions=[[-2.25,-.1,-.8,-.3,-.14],[0,.35,.15,-.12,.07],[2.25,-.25,-1,-.38,.16]];
  const textures=await Promise.all(selected.map(edit=>loader.loadAsync(edit.poster).catch(()=>null)));
  if(!visible||generation!==epoch){textures.forEach(t=>t?.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();loading=false;return}
  function cover(texture,edit){texture.colorSpace=THREE.SRGBColorSpace;const sourceAspect=edit.width/edit.height,targetAspect=9/16;if(sourceAspect>targetAspect){texture.repeat.x=targetAspect/sourceAspect;texture.offset.x=(1-texture.repeat.x)/2}else{texture.repeat.y=sourceAspect/targetAspect;texture.offset.y=(1-texture.repeat.y)/2}}
  selected.forEach((edit,i)=>{
   const texture=textures[i];if(!texture)return;cover(texture,edit);resources.push(texture);
   const geometry=new THREE.PlaneGeometry(2.28,4.05),material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});resources.push(geometry,material);
   const mesh=new THREE.Mesh(geometry,material);const [x,y,z,ry,rz]=positions[i];mesh.position.set(x,y,z);mesh.rotation.set(0,ry,rz);group.add(mesh);
   // Only the central edit animates; the surrounding panels retain their real posters.
   if(i===1){const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.src='/media/iron-man-hero.mp4';videos.push(video);video.addEventListener('playing',()=>{if(!visible)return;const videoTexture=new THREE.VideoTexture(video);videoTexture.colorSpace=THREE.SRGBColorSpace;resources.push(videoTexture);material.map=videoTexture;material.needsUpdate=true},{once:true});video.play().catch(()=>{})}
  });
  let raf=0,mouseX=0,mouseY=0,stopped=false;
  const resize=()=>{if(innerWidth<=700&&cleanup){epoch++;cleanup();return}const {width,height}=stage.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};resize();
  const observer=new ResizeObserver(resize);observer.observe(stage);
  const pointer=event=>{mouseX=(event.clientX/innerWidth-.5)*.08;mouseY=(event.clientY/innerHeight-.5)*.05};window.addEventListener('pointermove',pointer,{passive:true});
  const draw=time=>{if(stopped)return;group.rotation.y+=(mouseX-group.rotation.y)*.04;group.rotation.x+=(-mouseY-group.rotation.x)*.04;group.position.y=Math.sin(time*.00035)*.045;renderer.render(scene,camera);raf=requestAnimationFrame(draw)};
  const pause=()=>{stopped=true;cancelAnimationFrame(raf);videos.forEach(v=>v.pause())};
  const resume=()=>{if(!visible||document.hidden||document.querySelector('dialog').open)return;stopped=false;videos.forEach(v=>v.play().catch(()=>{}));cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};
  const visibility=()=>document.hidden?pause():resume();document.addEventListener('visibilitychange',visibility);window.addEventListener('portfolio:player-open',pause);window.addEventListener('portfolio:player-close',resume);
  stage.classList.add('is-3d');raf=requestAnimationFrame(draw);loading=false;
  cleanup=()=>{pause();observer.disconnect();window.removeEventListener('pointermove',pointer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('portfolio:player-open',pause);window.removeEventListener('portfolio:player-close',resume);videos.forEach(v=>{v.removeAttribute('src');v.load()});resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();stage.classList.remove('is-3d');cleanup=null};
 }
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)create();else{epoch++;cleanup?.()}},{threshold:.05});observer.observe(stage);
 reduced.addEventListener('change',()=>{if(reduced.matches){epoch++;cleanup?.()}else if(visible)create()});
}
