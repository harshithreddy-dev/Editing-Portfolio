import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// One view-scoped scene: a reflective orbit, a sculptural asterisk, and a real edit.
export function initHero(stage,edits,isDisabled){
 let visible=false,cleanup=null,loading=false,generation=0,destroyed=false;
 const visual=stage.closest('.hero-visual');
 const eligible=()=>!destroyed&&!isDisabled()&&innerWidth>820;
 async function create(){
  if(!visible||!eligible()||loading||cleanup)return;
  loading=true;const current=++generation;let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{loading=false;return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  stage.querySelector('.hero-canvas').append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(37,1,.1,50);camera.position.z=9;
  const resources=[],videos=[];const environment=new RoomEnvironment();const pmrem=new THREE.PMREMGenerator(renderer);const envMap=pmrem.fromScene(environment,.04);scene.environment=envMap.texture;resources.push(envMap);environment.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xe7ddff,0x242536,2));
  const key=new THREE.DirectionalLight(0xffffff,4);key.position.set(-3,5,4);scene.add(key);
  const purple=new THREE.DirectionalLight(0xafa1ff,4);purple.position.set(4,0,2);scene.add(purple);
  const chrome=new THREE.MeshPhysicalMaterial({color:0xd4d6e4,metalness:1,roughness:.16,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.6});resources.push(chrome);
  const orbitGeometry=new THREE.TorusGeometry(.61,.18,20,80);resources.push(orbitGeometry);const orbit=new THREE.Mesh(orbitGeometry,chrome);orbit.position.set(-2.15,-1.4,1.1);orbit.rotation.set(.65,.65,-.4);scene.add(orbit);
  const shape=new THREE.Shape();for(let i=0;i<16;i++){const angle=i*Math.PI/8,r=i%2===0?.67:.26,x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y)}shape.closePath();
  const starGeometry=new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.075,bevelThickness:.075});starGeometry.center();resources.push(starGeometry);
  const star=new THREE.Mesh(starGeometry,chrome);star.position.set(1.65,1.75,.5);star.rotation.set(.25,-.5,.15);scene.add(star);
  const edit=edits.find(e=>e.id==='tony-stark');let panel=null,texture=null;
  if(edit){try{texture=await new THREE.TextureLoader().loadAsync(edit.poster)}catch{}}
  if(texture){texture.colorSpace=THREE.SRGBColorSpace;texture.repeat.x=(9/16)/(edit.width/edit.height);texture.offset.x=(1-texture.repeat.x)/2;const geo=new THREE.PlaneGeometry(1.02,1.8),mat=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});resources.push(texture,geo,mat);panel=new THREE.Mesh(geo,mat);panel.position.set(-2.1,.65,-.1);panel.rotation.set(.05,.22,.2);scene.add(panel)}
  if(!eligible()||!visible||current!==generation){resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();loading=false;return}
  if(panel){const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.src='/media/iron-man-hero.mp4';videos.push(video);video.addEventListener('playing',()=>{if(!visible||!eligible()||current!==generation)return;const videoTexture=new THREE.VideoTexture(video);videoTexture.colorSpace=THREE.SRGBColorSpace;resources.push(videoTexture);panel.material.map=videoTexture;panel.material.needsUpdate=true},{once:true})}
  let raf=0,last=0,paused=false,mouseX=0,mouseY=0,scroll=0;
  const resize=()=>{if(!eligible()){dispose();return}const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()};
  const observer=new ResizeObserver(resize);observer.observe(stage);
  const pointer=event=>{const r=visual.getBoundingClientRect();mouseX=(event.clientX-r.left-r.width/2)/r.width;mouseY=(event.clientY-r.top-r.height/2)/r.height};
  const onScroll=()=>{scroll=Math.min(1,Math.max(0,-visual.closest('.hero').getBoundingClientRect().top/innerHeight))};
  const draw=time=>{
   if(paused)return;raf=requestAnimationFrame(draw);if(time-last<1000/36)return;last=time;
   star.rotation.y+=(mouseX*.45-.3-star.rotation.y)*.035;star.rotation.x+=(-mouseY*.25+.25-star.rotation.x)*.035;star.rotation.z=time*.00013+scroll*.5;star.position.y=1.75+Math.sin(time*.0007)*.09;
   orbit.rotation.y=.65+Math.sin(time*.0003)*.25+mouseX*.2;orbit.rotation.x=.65+scroll*.4;orbit.position.y=-1.4+Math.sin(time*.0006+2)*.1;
   if(panel){panel.rotation.y=.22+mouseX*.12;panel.position.y=.65+Math.sin(time*.00045)*.08}
   renderer.render(scene,camera);
  };
  const pause=()=>{paused=true;cancelAnimationFrame(raf);videos.forEach(v=>v.pause())};
  const resume=()=>{if(!eligible()||!visible||document.hidden||document.querySelector('dialog').open)return;paused=false;cancelAnimationFrame(raf);videos.forEach(v=>v.play().catch(()=>{}));raf=requestAnimationFrame(draw)};
  const pageVisibility=()=>document.hidden?pause():resume();
  function dispose(){pause();observer.disconnect();window.removeEventListener('pointermove',pointer);window.removeEventListener('scroll',onScroll);document.removeEventListener('visibilitychange',pageVisibility);window.removeEventListener('portfolio:player-open',pause);window.removeEventListener('portfolio:player-close',resume);videos.forEach(v=>{v.removeAttribute('src');v.load()});resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();visual.classList.remove('has-webgl');cleanup=null}
  window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',pageVisibility);window.addEventListener('portfolio:player-open',pause);window.addEventListener('portfolio:player-close',resume);
  cleanup=dispose;resize();visual.classList.add('has-webgl');loading=false;resume();
 }
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)create();else{generation++;cleanup?.()}},{threshold:.03});observer.observe(visual);
 const resize=()=>{if(!eligible()){generation++;cleanup?.()}else if(visible)create()};window.addEventListener('resize',resize,{passive:true});
 return()=>{destroyed=true;generation++;observer.disconnect();window.removeEventListener('resize',resize);cleanup?.()};
}
