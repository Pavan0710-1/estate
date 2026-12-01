import * as THREE from 'three';

export function mountTour(container, buttons) {
  const scenes = [[7,7,9],[-7,6,5],[6,5,-7],[0,10,0.1]];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e8e4d9');
  const camera = new THREE.PerspectiveCamera(38,1,.1,100);
  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.shadowMap.enabled = true;
  renderer.domElement.setAttribute('aria-hidden','true');
  container.append(renderer.domElement);
  const ambient = new THREE.HemisphereLight('#fffcf7','#6f704f',2.5);
  const sun = new THREE.DirectionalLight('#fff1dc',2.5);
  sun.position.set(-4,9,5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});
  scene.add(ambient,sun);
  const materials = new Map();
  function box(w,h,d,x,y,z,color) {
    if (!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.85}));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    scene.add(mesh);
    return mesh;
  }
  const stone = '#b6a48c', floor = '#d0af89', olive = '#777b56';
  box(200,.3,200,0,-.35,0,'#dcd6c8');
  box(8,.24,6,0,0,0,floor);
  box(8,1.4,.15,0,.75,-3,stone);
  box(.15,1.4,6,-4,.75,0,stone);
  box(3,1.4,.15,-2.5,.75,.2,stone);
  box(.15,1.4,2.7,-1,.75,1.65,stone);
  box(.15,1.4,2.1,1,.75,-1.9,stone);
  box(2,1.4,.15,3,.75,.25,stone);
  box(1.8,.24,1.65,-2.6,.25,1.5,'#e9dfcc');
  box(1.8,.35,.25,-2.6,.38,2.25,stone);
  box(1.8,.38,.65,2.4,.31,-1.9,olive);
  box(1.8,.36,.2,2.4,.55,-2.2,olive);
  box(.92,.3,.48,2.4,.28,-.92,'#9b7555');
  box(2.4,.6,.55,-2.5,.42,-2.55,'#b3ada0');
  box(1.5,.5,.72,-2.5,.37,-1.15,'#f2e9d9');
  box(2.8,.2,1.7,2.3,0,3.65,'#88916b');
  box(1.7,.23,.83,2.3,.03,3.65,'#8faea7');
  const target = new THREE.Vector3(...scenes[0]);
  camera.position.copy(target);
  function view(index) {
    target.set(...scenes[index]);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  }
  const onClick = (event) => view(buttons.indexOf(event.currentTarget));
  buttons.forEach(b=>b.addEventListener('click',onClick));
  const observer = new ResizeObserver(() => {
    const {clientWidth:w,clientHeight:h} = container;
    if (!w || !h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
  });
  observer.observe(container);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  renderer.setAnimationLoop(() => {
    if (motion.matches) camera.position.copy(target);
    else camera.position.lerp(target,.12);
    camera.lookAt(0,.15,0);
    renderer.render(scene,camera);
  });
  return () => {
    observer.disconnect();
    buttons.forEach(b=>b.removeEventListener('click',onClick));
    renderer.setAnimationLoop(null);
    scene.traverse(obj=>obj.geometry?.dispose());
    materials.forEach(m=>m.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
