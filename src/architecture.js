import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { floors, palettes, roomPoint } from './residence-data.js';

const positions = [
  [[19,10,24],[0,1.7,0]],
  [[10,4,16],[-1,1.65,0]],
  [[-13,6,13],[0,2.4,0]],
];
const clamp = THREE.MathUtils.clamp;

function texture(kind) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  let seed=674;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  ctx.fillStyle='#d6d6d6';
  ctx.fillRect(0,0,128,128);
  for(let i=0;i<2000;i++){
    ctx.fillStyle=random()>.4?'#0000000e':'#ffffff46';
    const vertical=kind==='timber';
    const ripple=kind==='water';
    ctx.fillRect(random()*128,random()*128,vertical?1+random()*2:ripple?13+random()*33:3+random()*10,vertical?12+random()*42:ripple?.3+random()*1.1:1+random()*3);
  }
  if(kind==='sandstone'){
    for(let y=0;y<128;y+=24){
      ctx.fillStyle='#00000032';ctx.fillRect(0,y,128,1);
      for(let x=(y%48?0:24);x<128;x+=65) ctx.fillRect(x,y,1,24);
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.repeat.set(kind==='sandstone'?1.8:1.25,1.2);
  return map;
}

function build(scene) {
  const materials=new Set();
  const geometries=new Set();
  const textures=[texture('sandstone'),texture('timber'),texture('water')];
  const mat=(color,opts={})=>{
    const result=new THREE.MeshStandardMaterial({color,roughness:.78,...opts});
    materials.add(result);
    return result;
  };
  const surfaces={
    stone:mat(0xb89b75,{map:textures[0],bumpMap:textures[0],bumpScale:.037}),
    slab:mat(0xc4b49e,{map:textures[0]}),
    roof:mat(0x353634,{metalness:.23,roughness:.43}),
    frame:mat(0x63503a,{metalness:.56,roughness:.43}),
    glass:mat(0x8fa2a1,{roughness:.18,metalness:.12,transparent:true,opacity:.15,depthWrite:false}),
    floor:mat(palettes.floor[0][2],{map:textures[1]}),
    wall:mat(palettes.wall[0][2]),
    cabinet:mat(palettes.cabinet[0][2],{map:textures[1]}),
    island:mat(palettes.island[0][2],{map:textures[0]}),
    linen:mat(0xc1b293),dark:mat(0x443b2e),earth:mat(0x797b5e),path:mat(0xb6ae95),
    water:mat(0x557c79,{roughness:.23,metalness:.4,bumpMap:textures[2],bumpScale:.11}),
    foliage:mat(0x52634a,{flatShading:true}),foliageLight:mat(0x68765a,{flatShading:true}),
    trunk:mat(0x756550),grass:mat(0x847c52,{roughness:1,side:THREE.DoubleSide}),light:mat(0xe8ca8d,{emissive:0xeab466,emissiveIntensity:.25}),
  };
  const unit=new THREE.BoxGeometry(1,1,1);
  geometries.add(unit);
  const mesh=(geometry,material,group,x,y,z)=>{
    geometries.add(geometry);
    const item=new THREE.Mesh(geometry,material);
    item.position.set(x,y,z);
    item.castShadow=true;
    item.receiveShadow=true;
    group.add(item);
    return item;
  };
  const box=(w,h,d,x,y,z,material,group=scene)=>{
    const item=mesh(unit,material,group,x,y,z);
    item.scale.set(w,h,d);
    return item;
  };
  const building=floors.map(()=>new THREE.Group());
  building.forEach((group,i)=>{group.position.y=floors[i].elevation;scene.add(group);});
  const roofs=[];
  function glazing(group,start,end,z){
    box(end-start,2.73,.045,(start+end)/2,1.48,z,surfaces.glass,group);
    for(let x=start;x<=end+.02;x+=1.2) box(.055,2.83,.07,x,1.48,z,surfaces.frame,group);
    for (const y of [.14,2.84]) box(end-start,.055,.07,(start+end)/2,y,z,surfaces.frame,group);
  }
  for (const [i,group] of building.entries()) {
    const width=i?8:12;
    const centre=i?-2:0;
    box(width+.35,.22,6.36,centre,0,0,surfaces.slab,group);
    box(width,.07,6,centre,.13,0,surfaces.floor,group);
    roofs.push([box(width+1,.22,7.25,centre,2.98,.15,surfaces.roof,group),
      box(width,.22,6,centre,2.81,0,surfaces.floor,group)]);
    const [left,right]=i?[-6,2]:[-6,6];
    glazing(group,left,right,3.02);
    box(.26,2.76,6,left+.12,1.47,0,surfaces.stone,group);
    box(.24,2.76,5.95,right-.12,1.47,0,surfaces.stone,group);
    box(width,2.76,.24,centre,1.47,-2.95,surfaces.stone,group);
    box(i?4:5,2.76,.14,left+(i?2:2.5),1.47,-1,surfaces.wall,group);
    box(.12,2.72,i?3.65:1.85,-1,1.47,i?1.17:-1.95,surfaces.wall,group);
    for(let x=left+.35;x<right;x+=1.92) box(.46,.045,.12,x,2.68,1.8,surfaces.light,group);
  }
  const lower=building[0],upper=building[1];
  box(4.25,.19,4.4,4,0,1,surfaces.slab,upper);
  box(4,.07,4,4,.13,1,surfaces.path,upper);
  for (let x=2;x<=6;x+=.8) box(.043,1,.045,x,.64,3.01,surfaces.frame,upper);
  box(4,.065,.062,4,1.14,3.01,surfaces.frame,upper);
  box(4,.92,.04,4,.64,3.01,surfaces.glass,upper);
  box(2.85,.46,.78,-3.5,.38,1.25,surfaces.linen,lower);
  box(2.85,.46,.16,-3.5,.78,1.58,surfaces.linen,lower);
  box(1.1,.28,.63,-3.45,.29,0,surfaces.dark,lower);
  box(2.9,.8,.55,3.78,.54,-.61,surfaces.cabinet,lower);
  box(2.4,.82,.7,3.68,.54,1.06,surfaces.cabinet,lower);
  box(2.5,.08,.81,3.68,.99,1.06,surfaces.island,lower);
  box(2.3,.41,1.88,-3.5,.38,.9,surfaces.linen,upper);
  box(2.3,.55,.18,-3.5,.63,-.04,surfaces.dark,upper);
  box(1.55,.06,.61,.4,.81,1.3,surfaces.cabinet,upper);
  for(let i=0;i<11;i++) box(.68,.10,.35,-.4+i*.37,.18+i*.25,-2.08,surfaces.floor,lower);
  box(27.5,.38,22.5,0,-.53,1,surfaces.earth);
  box(27.65,.18,22.65,0,-.8,1,surfaces.stone);
  box(27.7,.08,22.7,0,-.93,1,surfaces.roof);
  box(12.5,.73,.32,-.2,.05,-4.1,surfaces.stone);
  box(8.6,.53,.32,-8.1,-.02,-1.2,surfaces.stone).rotation.y=Math.PI*.5;
  for(let i=0;i<9;i++)box(.08,.68,.29,-5.7+i*.27,1.8,3.26,surfaces.frame,lower);
  box(1.62,.12,.84,-4.63,1.5,3.28,surfaces.stone,lower);
  for(const x of [-6.8,6.8])box(1.5,.28,1.05,x,-.2,3.2,surfaces.stone);
  box(15,.24,10,0,-.19,3,surfaces.path);
  box(10,.11,3,1,-.065,5.24,surfaces.slab);
  const pool=box(9.52,.045,2.58,1,-.007,5.24,surfaces.water);
  pool.castShadow=false;
  for (let i=0;i<7;i++) box(.56,.1,1.54,-8+i*.78,-.24,2.8,surfaces.path);
  const leaves=new THREE.IcosahedronGeometry(1,2);
  const stem=new THREE.CylinderGeometry(.07,.15,1,7);
  const foliage=[];
  for(const [j,[x,z,height]] of [[-9,2,5.4],[-10,-3,6],[7,-4,5],[9,4,5.1],[-5,-6,4.6],[10,-1.5,4]].entries()){
    const trunk=mesh(stem,surfaces.trunk,scene,x,height*.44-.3,z);
    trunk.scale.y=height*.88;
    trunk.rotation.z=(j%2?.09:-.13);
    for(let twig=0;twig<3;twig++){
      const branch=mesh(stem,surfaces.trunk,scene,x+Math.sin(twig*2.1+j)*.34,height*.72,z+Math.cos(twig*2.1+j)*.34);
      branch.scale.set(.53,height*.42,.53);
      branch.rotation.z=.38*Math.cos(twig*2.1+j);
      branch.rotation.x=.44*Math.sin(twig*2.1+j);
    }
    for(let k=0;k<7;k++){
      const angle=k*2.4+j;
      const leaf=mesh(leaves,k%2?surfaces.foliage:surfaces.foliageLight,scene,x+Math.sin(angle)*1.05,height-.67+Math.sin(k*2)*.53,z+Math.cos(angle)*1.15);
      leaf.scale.set(.65+(k%3)*.32,.53+(k%2)*.12,.81+(k%4)*.13);
      leaf.rotation.y=angle;
      foliage.push(leaf);
    }
  }
  for (let i=0;i<29;i++){
    const sign=i%3===0?-1:1;
    const item=mesh(leaves,i%2?surfaces.foliage:surfaces.foliageLight,scene,sign*(6.9+i%4*.42),-.11,(i*1.37)%13-6);
    item.scale.set(.27,.19+(i%3)*.17,.38);
  }
  const grass=new THREE.PlaneGeometry(.072,1);
  grass.translate(0,.5,0);
  geometries.add(grass);
  const blades=new THREE.InstancedMesh(grass,surfaces.grass,176);
  const blade=new THREE.Object3D();
  for(let i=0;i<176;i++){
    const side=i%3===0?-1:1;
    blade.position.set(side*(6.5+(i%13)*.16),-.27,((i*1.63)%9.7)-2.1);
    blade.rotation.set((i%4)*.13,(i*2.45)%(Math.PI*2),-.27+(i%7)*.083);
    blade.scale.set(1,.16+(i%6)*.075,1);
    blade.updateMatrix();
    blades.setMatrixAt(i,blade.matrix);
  }
  scene.add(blades);
  return {materials,geometries,textures,surfaces,building,roofs,foliage};
}

export function mountResidence(container,{interactive=false,home=false}={}) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:false,powerPreference:home?'low-power':'default'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,home?1.25:1.6));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  renderer.domElement.setAttribute('aria-hidden','true');
  container.append(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.16,115);
  const model=build(scene);
  const hemi=new THREE.HemisphereLight(0xfff2d6,0x777866,2.6);
  const sun=new THREE.DirectionalLight(0xffdb9e,3.1);
  sun.position.set(-9,12,8);
  sun.castShadow=true;
  sun.shadow.mapSize.set(home?1024:1536,home?1024:1536);
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,far:45});
  sun.shadow.normalBias=.045;
  scene.add(hemi,sun,sun.target);
  const inside=new THREE.PointLight(0xffbd75,25,18,2);
  inside.position.set(1,2,1);
  scene.add(inside);
  const target=new THREE.Vector3(...positions[0][1]);
  const desired=new THREE.Vector3(...positions[0][0]);
  camera.position.copy(desired);
  const controls=interactive?new OrbitControls(camera,renderer.domElement):null;
  if(controls){
    controls.target.copy(target);
    controls.minDistance=4;
    controls.maxDistance=48;
    controls.maxPolarAngle=Math.PI*.49;
    controls.enableDamping=!motion.matches;
    controls.enablePan=false;
    controls.enableZoom=false;
    controls.update();
  }
  let frame=0, enabled=true, destroyed=false, floor=-1, exploded=false, cameraMoving=false, lastActive=0;
  let pointerX=0,pointerY=0;
  const watch=()=>{if(enabled&&!destroyed&&!frame)frame=requestAnimationFrame(render);};
  const dirty=()=>{renderer.shadowMap.needsUpdate=true;watch();};
  function render(now){
    frame=0;
    if(!enabled||destroyed)return;
    if(cameraMoving){
      const f=motion.matches?1:.12;
      camera.position.lerp(desired,f);
      if(controls) controls.target.lerp(target,f);
      cameraMoving=camera.position.distanceToSquared(desired)>.002 || Boolean(controls&&controls.target.distanceToSquared(target)>.002);
    }
    if(home) camera.lookAt(target.x+pointerX*.42,target.y+pointerY*.24,target.z);
    else if(!controls) camera.lookAt(target);
    const controlMotion=controls?.update();
    if (!motion.matches && home && now-lastActive<250){
      model.foliage.slice(0,8).forEach((leaf,i)=>{leaf.rotation.z=Math.sin(now/800+i)*.024;});
      model.textures[2].offset.x=(now/29000)%1;
    }
    renderer.render(scene,camera);
    if(cameraMoving||controlMotion)watch();
  }
  function setProgress(value){
    const timing=clamp(value,0,1)*2;
    const i=Math.min(1,Math.floor(timing));
    const fraction=timing-i;
    desired.set(...positions[i][0]).lerp(new THREE.Vector3(...positions[i+1][0]),fraction);
    target.set(...positions[i][1]).lerp(new THREE.Vector3(...positions[i+1][1]),fraction);
    cameraMoving=true;
    lastActive=performance.now();
    watch();
  }
  function track(event){
    if(motion.matches||!home)return;
    const rect=container.getBoundingClientRect();
    pointerX=(event.clientX-rect.x)/rect.width-.5;
    pointerY=(event.clientY-rect.y)/rect.height-.5;
    lastActive=performance.now();
    watch();
  }
  function mode(night=false){
    scene.background=new THREE.Color(night?0x292f3e:0xc3bca7);
    scene.fog=new THREE.FogExp2(night?0x292f3e:0xc3bca7,.013);
    hemi.color.set(night?0x9daec6:0xfff2d6);
    hemi.intensity=night?.82:2.65;
    sun.color.set(night?0x9eb7e1:0xffd59a);
    sun.intensity=night?.75:3.1;
    inside.intensity=night?64:19;
    model.surfaces.light.emissiveIntensity=night?2.6:.25;
    dirty();
  }
  function layout(){
    model.building.forEach((group,i)=>{
      group.visible=floor<0||floor===i;
      group.position.y=floors[i].elevation+(exploded&&i===1?2.15:0);
      model.roofs[i].forEach(piece=>{piece.visible=floor<0&&!exploded;});
    });
    dirty();
  }
  function focusRoom(room,index){
    const point=roomPoint(room,index);
    target.set(...point);
    if(exploded&&index===1)target.y+=2.15;
    desired.set(target.x+5,target.y+7,target.z+7);
    cameraMoving=true;
    watch();
  }
  function view(index){
    desired.set(...positions[index][0]);
    target.set(...positions[index][1]);
    cameraMoving=true;
    watch();
  }
  function zoom(factor){
    const pivot=controls?.target||target;
    const ray=camera.position.clone().sub(pivot);
    desired.copy(ray.setLength(clamp(ray.length()*factor,4.1,46))).add(pivot);
    target.copy(pivot);
    cameraMoving=true;
    watch();
  }
  function finish(surface,key){
    const choice=palettes[surface]?.find(option=>option[0]===key);
    if(choice){model.surfaces[surface].color.setHex(choice[2]);watch();}
  }
  const observer=new ResizeObserver(()=>{
    const w=container.clientWidth,h=container.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;
    if(home && w>750)camera.setViewOffset(w,h,-w*.17,0,w,h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    dirty();
  });
  const io=new IntersectionObserver(([entry])=>{enabled=entry.isIntersecting;if(enabled)watch();});
  io.observe(container);
  observer.observe(container);
  controls?.addEventListener('change',watch);
  const pointerArea=home?container.parentElement:container;
  pointerArea.addEventListener('pointermove',track);
  const lost=event=>{event.preventDefault();destroy();container.dispatchEvent(new Event('estate-webgl-lost',{bubbles:true}));};
  renderer.domElement.addEventListener('webglcontextlost',lost);
  mode();
  renderer.setSize(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight),false);
  renderer.render(scene,camera);
  function destroy(){
    if(destroyed)return;
    destroyed=true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    io.disconnect();
    controls?.dispose();
    pointerArea.removeEventListener('pointermove',track);
    renderer.domElement.removeEventListener('webglcontextlost',lost);
    model.materials.forEach(m=>m.dispose());
    model.geometries.forEach(g=>g.dispose());
    model.textures.forEach(t=>t.dispose());
    sun.shadow.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }
  return {setProgress,view,zoom,mode,finish,focusRoom,selectFloor(i){floor=i;layout();},explode(value){exploded=value;layout();},destroy};
}
