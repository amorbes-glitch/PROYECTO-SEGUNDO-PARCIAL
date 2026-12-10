import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let renderer, scene, camera, controls, island, water, roofGroup, ready=false;
let cameraGoal=null, targetGoal=null, focusId=null;
const targets={}, animated=[];

function mat(color, rough=.76, metal=.03){
  return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
}
function mesh(geometry, material, position=[0,0,0]){
  const value=new THREE.Mesh(geometry,material);
  value.position.set(...position);value.castShadow=true;value.receiveShadow=true;
  return value;
}
function box(parent,size,color,pos,rot=[0,0,0]){
  const value=mesh(new THREE.BoxGeometry(...size),mat(color),pos);
  value.rotation.set(...rot);parent.add(value);return value;
}
function cylinder(parent,r1,r2,h,color,pos,segments=24){
  const value=mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat(color),pos);
  parent.add(value);return value;
}
function sphere(parent,r,color,pos,scale=[1,1,1]){
  const value=mesh(new THREE.SphereGeometry(r,20,14),mat(color),pos);
  value.scale.set(...scale);parent.add(value);return value;
}
function createStar(parent,x,y,z,scale=.55,color='#ffd44d'){
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){
    const radius=i%2===0?scale:scale*.43;
    const angle=-Math.PI/2+i*Math.PI/5;
    const px=Math.cos(angle)*radius,py=Math.sin(angle)*radius;
    if(i===0)shape.moveTo(px,py);else shape.lineTo(px,py);
  }
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.08,bevelThickness:.08});
  geometry.center();
  const star=mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.4,metalness:.18}),[x,y,z]);
  star.rotation.x=-.18;parent.add(star);return star;
}
function labelTexture(text,color){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=color;ctx.roundRect(8,8,496,112,28);ctx.fill();
  ctx.fillStyle='#fffdf7';ctx.font='800 46px Nunito, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,256,65);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
function createSign(parent,text,color,width=2.1){
  const post=box(parent,[.12,1.1,.12],'#79543b',[0,.55,0]);
  const panel=mesh(new THREE.BoxGeometry(width,.72,.14),new THREE.MeshStandardMaterial({map:labelTexture(text,color),roughness:.62}),[0,1.18,0]);
  parent.add(panel);return post;
}
function mark(parent,id){
  parent.userData.corner=id;
  parent.traverse(o=>{if(o.isMesh)o.userData.corner=id});
}
function createTree(x,z,scale=.85){
  const tree=new THREE.Group();
  cylinder(tree,.18*scale,.25*scale,1.5*scale,'#79543b',[0,.75*scale,0],14);
  sphere(tree,.68*scale,'#479a58',[0,1.65*scale,0],[1,.88,1]);
  sphere(tree,.55*scale,'#62b86d',[.48*scale,1.72*scale,.08*scale],[1,.9,1]);
  sphere(tree,.52*scale,'#70c178',[-.43*scale,1.78*scale,.08*scale],[1,.9,1]);
  tree.position.set(x,.16,z);tree.scale.setScalar(scale);
  island.add(tree);animated.push({object:tree,base:tree.position.y,speed:.28,phase:x});
}
function createFlower(x,z,color){
  const flower=new THREE.Group();
  cylinder(flower,.025,.035,.42,'#3f9752',[0,.21,0],8);
  for(let i=0;i<6;i++){
    const petal=mesh(new THREE.SphereGeometry(.115,10,8),mat(color),[Math.cos(i*Math.PI/3)*.14,.45,Math.sin(i*Math.PI/3)*.14]);
    petal.scale.set(1,.52,1);flower.add(petal);
  }
  sphere(flower,.085,'#ffd658',[0,.45,0]);
  flower.position.set(x,.18,z);island.add(flower);
  animated.push({object:flower,base:flower.position.y,speed:.55,phase:z});
}
function createFox(){
  const fox=new THREE.Group();
  const orange=mat('#e67b41'),cream=mat('#fff0d4'),dark=mat('#292a2b');
  sphere(fox,.42,orange,[0,.73,0],[1,.85,1]);
  sphere(fox,.26,cream,[0,.68,.34],[1,.62,.55]);
  const earL=mesh(new THREE.ConeGeometry(.18,.48,3),orange,[-.25,1.08,.02]);earL.rotation.z=.16;fox.add(earL);
  const earR=mesh(new THREE.ConeGeometry(.18,.48,3),orange,[.25,1.08,.02]);earR.rotation.z=-.16;fox.add(earR);
  sphere(fox,.045,dark,[-.13,.79,.25]);sphere(fox,.045,dark,[.13,.79,.25]);
  sphere(fox,.07,dark,[0,.68,.43],[1,.65,1]);
  cylinder(fox,.23,.34,.62,orange,[0,.28,0],18);
  const tail=mesh(new THREE.ConeGeometry(.25,.84,18),orange,[.48,.28,-.35]);tail.rotation.z=-.65;tail.rotation.x=.5;fox.add(tail);
  fox.position.set(.7,.42,-5.15);fox.rotation.y=.45;
  island.add(fox);animated.push({object:fox,base:fox.position.y,speed:.8,phase:2});
}
function createCloud(x,y,z,scale=1){
  const cloud=new THREE.Group();
  [[0,0,0,.55],[.58,.08,0,.43],[-.56,.05,.02,.45],[.12,.28,.02,.48]].forEach(p=>sphere(cloud,p[3],'#ffffff',[p[0]*scale,p[1]*scale,p[2]*scale]));
  cloud.position.set(x,y,z);cloud.scale.setScalar(scale);scene.add(cloud);
  animated.push({object:cloud,base:y,speed:.16,phase:x});
}
function createCurvedPath(points,width=.28){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],.43,p[1])));
  const path=mesh(new THREE.TubeGeometry(curve,52,width,10,false),mat('#e7c98a'));
  island.add(path);
}
function createWindow(parent,x,y,z,width=.75){
  box(parent,[width,.68,.12],'#f5e5bd',[x,y,z]);
  box(parent,[width-.16,.52,.14],'#70c8d3',[x,y,z+.03]);
  box(parent,[.06,.55,.16],'#f7f1db',[x,y,z+.08]);
  box(parent,[width-.12,.06,.16],'#f7f1db',[x,y,z+.08]);
}
function createDoor(parent,x,y,z,color='#a56f46'){
  box(parent,[.82,1.22,.16],'#f7e5c2',[x,y,z]);
  box(parent,[.65,1.05,.18],color,[x,y-.04,z+.04]);
  sphere(parent,.055,'#ffd259',[x+.22,y-.02,z+.15]);
}

function createReading(room){
  box(room,[3.25,.12,2.55],'#f1d79c',[0,.09,0]);
  box(room,[2.55,1.25,.15],'#9b6545',[0,.78,-1.12]);
  [0,.42,.84].forEach(y=>box(room,[2.28,.12,.42],'#b77d55',[0,y,-.93]));
  ['#ef7f71','#50bec3','#ffd35a','#82c787','#b996dc'].forEach((c,i)=>box(room,[.23,.48,.28],c,[-.82+i*.41,.68,-.72]));
  box(room,[1.25,.18,.72],'#c58a5a',[0,.35,.52]);
  sphere(room,.27,'#ef9f88',[.42,.55,.54],[1,.55,1]);
  sphere(room,.27,'#80c9c5',[-.42,.55,.54],[1,.55,1]);
  cylinder(room,.72,.72,.055,'#f3d66d',[0,.18,.52],32);
}
function createHome(room){
  box(room,[3.25,.12,2.55],'#eab29a',[0,.09,0]);
  box(room,[1.65,.82,.62],'#c78658',[.66,.48,-.72]);
  box(room,[.58,.15,.48],'#344f5a',[.66,.93,-.72]);
  sphere(room,.13,'#efc957',[.66,1.04,-.72]);
  box(room,[1.15,.16,.72],'#bd8156',[-.72,.33,.52]);
  [-1.05,-.38].forEach(x=>{box(room,[.42,.62,.42],'#8c5e43',[x,.54,.52]);box(room,[.55,.13,.55],'#f0d3a4',[x,.88,.52])});
  sphere(room,.22,'#f2c650',[.84,.55,.48],[1,.8,1]);
  sphere(room,.22,'#74c18d',[-.7,.55,.48],[1,.8,1]);
}
function createMath(room){
  box(room,[3.25,.12,2.55],'#99d4e3',[0,.09,0]);
  box(room,[2.2,.16,.72],'#b77b53',[0,.31,.52]);
  ['#f4c84b','#ef806e','#59bec1','#93a6dc'].forEach((c,i)=>box(room,[.48,.48,.48],c,[-.76+i*.51,.68,.52]));
  cylinder(room,.22,.22,.65,'#f0a057',[.88,.55,-.52],18);
  cylinder(room,.16,.16,.72,'#62b9c8',[-.88,.55,-.52],18);
  [-.38,.38].forEach((x,i)=>box(room,[.13,.55,.13],i?'#ef806e':'#f3c74c',[x,.55,-.52]));
  for(let i=0;i<4;i++){
    const shape=mesh(new THREE.CylinderGeometry(.22,.22,.22,3),mat(['#ef806e','#59bec1','#f3c74c','#94a3db'][i]),[-.75+i*.5,.22,-.82]);
    room.add(shape);
  }
}
function createScience(room){
  box(room,[3.25,.12,2.55],'#addac1',[0,.09,0]);
  box(room,[1.25,.82,.5],'#b77b53',[0,.52,.55]);
  cylinder(room,.28,.34,.62,'#80c9cf',[.86,.55,.55],18);
  cylinder(room,.17,.22,.56,'#f2cd63',[-.86,.55,.55],16);
  [-.58,.58].forEach(x=>{
    cylinder(room,.055,.08,.7,'#4a9c55',[x,.56,-.55],10);
    sphere(room,.22,'#69bf72',[x,.98,-.55],[1,.72,1]);
  });
  const lens=mesh(new THREE.TorusGeometry(.28,.07,12,24),mat('#efb543'),[0,.55,-.6]);lens.rotation.x=Math.PI/2;room.add(lens);
  const microscope=box(room,[.62,.12,.42],'#efefea',[0,.34,.55]);microscope.rotation.z=.18;
  sphere(room,.22,'#68b36a',[.9,.24,-.15],[1,.48,1]);
  sphere(room,.12,'#68b36a',[1.12,.24,-.15],[1,.75,1]);
  [-.15,.15].forEach(x=>sphere(room,.055,'#4d8f58',[.9+x,.18,-.15]));
}

function createRoom(id,x,z,color,label){
  const room=new THREE.Group();
  room.position.set(x,.35,z);
  box(room,[3.45,.12,2.78],color,[0,.03,0]);
  box(room,[3.45,2.15,.18],'#f7e7c9',[0,1.08,-1.28]);
  box(room,[.18,2.15,2.78],'#f0ddbd',[-1.68,1.08,0]);
  box(room,[.18,2.15,2.78],'#f0ddbd',[1.68,1.08,0]);
  box(room,[3.45,.35,.18],'#f7e5c2',[0,.28,1.29]);
  createDoor(room,0,.83,1.38,'#a56f46');
  createWindow(room,-1.08,1.25,1.38,.68);
  createWindow(room,1.08,1.25,1.38,.68);
  if(id==='lectura')createReading(room);
  if(id==='hogar')createHome(room);
  if(id==='matematicas')createMath(room);
  if(id==='ciencias')createScience(room);
  const sign=box(room,[2.05,.58,.12],color,[0,2.12,1.38]);
  const signTexture=labelTexture(label,color);
  const signFace=mesh(new THREE.PlaneGeometry(1.85,.46),new THREE.MeshBasicMaterial({map:signTexture,transparent:true}),[0,2.12,1.46]);
  room.add(signFace);
  island.add(room);targets[id]=room;mark(room,id);
  return room;
}
function createBuilding(){
  const building=new THREE.Group();
  building.position.y=.31;
  box(building,[8.35,.22,6.05],'#e6cfaa',[0,.12,0]);
  box(building,[8.65,.28,6.35],'#f6e4c5',[0,.28,0]);
  const hall=box(building,[1.05,2.2,5.7],'#f7e4c3',[0,1.35,0]);
  const roomData=[
    ['lectura',-2.38,-1.45,'#edc65f','LECTURA'],
    ['hogar',2.38,-1.45,'#e98d76','HOGAR'],
    ['matematicas',-2.38,1.45,'#62bdd2','MATEMÁTICAS'],
    ['ciencias',2.38,1.45,'#63bc86','CIENCIAS']
  ];
  roomData.forEach(d=>createRoom(...d));
  const signPositions=[[-3.2,'LECTURA','#edc65f','lectura'],[-1.05,'HOGAR','#e98d76','hogar'],[1.05,'MATEMÁTICAS','#62bdd2','matematicas'],[3.2,'CIENCIAS','#63bc86','ciencias']];
  signPositions.forEach(([x,text,color,id])=>{
    const sign=box(building,[1.75,.58,.16],color,[x,2.65,3.34]);mark(sign,id);
    const face=mesh(new THREE.PlaneGeometry(1.55,.42),new THREE.MeshBasicMaterial({map:labelTexture(text,color),transparent:true}),[x,2.65,3.43]);
    building.add(face);mark(face,id);
  });
  box(building,[8.9,.28,.25],'#bb7a4f',[0,2.45,3.03]);
  box(building,[8.9,.12,.38],'#dba76c',[0,2.25,3.1]);
  island.add(building);

  roofGroup=new THREE.Group();
  const roof=mesh(new THREE.BoxGeometry(9.15,.38,6.75),mat('#d77c61'),[0,2.78,0]);
  roof.rotation.z=.025;roofGroup.add(roof);
  const ridge=mesh(new THREE.BoxGeometry(9.45,.16,.22),mat('#be674f'),[0,3.04,0]);roofGroup.add(ridge);
  roofGroup.position.y=.31;island.add(roofGroup);
}
function createOutdoorZone(id,x,z,color,label,icon){
  const zone=new THREE.Group();
  cylinder(zone,1.55,1.68,.18,color,[0,.13,0],32);
  const sign=new THREE.Group();createSign(sign,label,color,2.2);sign.position.set(0,.15,-1.15);sign.rotation.y=0;zone.add(sign);
  if(id==='garden'){
    [-.8,.8].forEach(v=>{cylinder(zone,.06,.09,.7,'#479b55',[v,.55,.25],10);sphere(zone,.34,'#63bd70',[v,1,.25],[1,.72,1])});
    cylinder(zone,.24,.29,.45,'#78bfd0',[0,.38,.65],18);
  }else if(id==='reading'){
    box(zone,[1.15,.16,.72],'#c18b5d',[0,.31,.2]);
    sphere(zone,.25,'#f2bc94',[.35,.55,.22],[1,.55,1]);sphere(zone,.25,'#82cbc9',[-.35,.55,.22],[1,.55,1]);
  }else if(id==='play'){
    box(zone,[1.25,.14,.55],'#e7b07f',[0,.28,.2]);
    sphere(zone,.25,'#efc85c',[.38,.55,.2],[1,.8,1]);sphere(zone,.25,'#75c49b',[-.38,.55,.2],[1,.8,1]);
  }else{
    box(zone,[1.2,.15,.65],'#b77e55',[0,.31,.2]);
    ['#ef806e','#f3c74c','#63bdc5'].forEach((c,i)=>box(zone,[.32,.32,.32],c,[-.42+i*.42,.57,.2]));
  }
  zone.position.set(x,.38,z);island.add(zone);
  const marker=mesh(new THREE.SphereGeometry(.13,16,12),mat('#ffd255'),[0,1.75,-1.15]);zone.add(marker);
}
function buildIsland(){
  island=new THREE.Group();scene.add(island);
  const rock=mesh(new THREE.CylinderGeometry(9.1,8.1,1.35,64),mat('#9c7452'),[0,-.7,0]);island.add(rock);
  const soil=mesh(new THREE.CylinderGeometry(9.0,9.0,.48,64),mat('#756543'),[0,-.1,0]);island.add(soil);
  const grass=mesh(new THREE.CylinderGeometry(9.12,9.12,.34,64),mat('#66b86a'),[0,.2,0]);island.add(grass);
  const beach=mesh(new THREE.TorusGeometry(8.62,.42,14,64),mat('#e7ce98'),[0,.3,0]);beach.rotation.x=Math.PI/2;island.add(beach);
  [[-2.9,-2.8],[-1.4,-3.5],[1.5,-3.5],[3,-2.8],[-3,2.8],[3,2.8]].forEach((p,i)=>{
    const hill=mesh(new THREE.SphereGeometry(i%2?1.15:.95,24,14),mat(i%2?'#78c871':'#74bf6b'),[p[0],.38,p[1]]);
    hill.scale.set(1,.32,1);island.add(hill);
  });
  createBuilding();
  createCurvedPath([[0,.45],[1.2,-.2],[3.8,-2.8],[5.5,-3.2]]);
  createCurvedPath([[0,.45],[-1.2,-.2],[-3.8,-2.8],[-5.5,-3.2]]);
  createCurvedPath([[0,.45],[1.2,.3],[3.8,2.7],[5.5,3.1]]);
  createCurvedPath([[0,.45],[-1.2,.3],[-3.8,2.7],[-5.5,3.1]]);
  createOutdoorZone('garden',5.55,3.15,'#75c78a','JARDÍN');
  createOutdoorZone('reading',-5.55,3.15,'#e8bf66','LECTURA');
  createOutdoorZone('play',-5.55,-3.15,'#e99a80','JUEGO');
  createOutdoorZone('math',5.55,-3.15,'#64bcd1','CONSTRUCCIÓN');
  [[-7.2,-1.1],[-7.3,1.4],[-6.9,5.1],[-2.8,-6.6],[2.8,-6.6],[6.9,5.1],[7.2,-1.1],[7.3,1.4]].forEach((p,i)=>createTree(p[0],p[1],.72+(i%3)*.08));
  [[-4.4,-5.2],[-2.4,-5.7],[2.4,-5.7],[4.4,-5.2],[-7.2,3.8],[7.2,3.8],[-4.6,5.7],[4.6,5.7]].forEach((p,i)=>createFlower(p[0],p[1],i%2?'#f18daa':'#bfa0e5'));
  const bench=new THREE.Group();
  box(bench,[1.25,.16,.42],'#a86f49',[0,.48,0]);box(bench,[.16,.48,.16],'#79543b',[-.48,.25,0]);box(bench,[.16,.48,.16],'#79543b',[.48,.25,0]);
  bench.position.set(0,.42,-5.25);island.add(bench);
  createFox();
}
function buildWorld(){
  water=mesh(new THREE.PlaneGeometry(75,75),new THREE.MeshPhysicalMaterial({color:'#39aecb',transparent:true,opacity:.78,roughness:.14,metalness:.05}),[0,-1.15,0]);
  water.rotation.x=-Math.PI/2;water.receiveShadow=true;scene.add(water);
  const sun=mesh(new THREE.SphereGeometry(.66,24,18),mat('#ffd665'),[-8,8,-9]);scene.add(sun);
  createCloud(-7,6,-8,1.15);createCloud(7,7,-9,.95);createCloud(1,8,-11,.75);
  [[-7,5,-4,.6],[7,6,-5,.48],[0,8,-7,.72],[-5,7,-8,.42],[5,8,-9,.52]].forEach((p,i)=>{
    const star=createStar(scene,p[0],p[1],p[2],p[3],i%2?'#ffcf54':'#ff9276');
    animated.push({object:star,base:p[1],speed:.35+i*.05,phase:i,amount:.28,kind:'star'});
  });
}

export function initScene(container,onSelect){
  scene=new THREE.Scene();scene.background=new THREE.Color('#74c8d7');scene.fog=new THREE.Fog('#74c8d7',22,58);
  camera=new THREE.PerspectiveCamera(43,container.clientWidth/container.clientHeight,.1,90);
  camera.position.set(18,25,23);
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(container.clientWidth,container.clientHeight);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#efffff','#557d64',2.05));
  const light=new THREE.DirectionalLight('#fff1d1',3.2);light.position.set(-9,15,11);light.castShadow=true;
  light.shadow.mapSize.set(2048,2048);light.shadow.camera.left=-15;light.shadow.camera.right=15;light.shadow.camera.top=15;light.shadow.camera.bottom=-15;scene.add(light);
  controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.dampingFactor=.065;
  controls.minDistance=13;controls.maxDistance=42;
  controls.minPolarAngle=.82;controls.maxPolarAngle=1.12;
  controls.minAzimuthAngle=-Infinity;controls.maxAzimuthAngle=Infinity;
  controls.target.set(0,.55,0);
  buildWorld();buildIsland();
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let press=null;
  renderer.domElement.addEventListener('pointerdown',e=>{
    press={x:e.clientX,y:e.clientY,moved:false};
  });
  renderer.domElement.addEventListener('pointermove',e=>{
    if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)press.moved=true;
  });
  renderer.domElement.addEventListener('pointerup',e=>{
    if(!press||press.moved)return;
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
    ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(island.children,true).find(h=>h.object.userData.corner);
    if(hit?.object.userData.corner)onSelect(hit.object.userData.corner);
  });
  renderer.domElement.addEventListener('pointercancel',()=>{press=null});
  controls.addEventListener('start',()=>{cameraGoal=null;targetGoal=null});
  let clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);const t=clock.getElapsedTime();
    animated.forEach(a=>{
      if(a.object===water)return;
      a.object.position.y=a.base+Math.sin(t*a.speed+a.phase)*(a.amount||.025);
      a.object.rotation.z=Math.sin(t*a.speed*.7+a.phase)*.018;
      if(a.kind==='star'){a.object.rotation.y+=.006;a.object.rotation.x+=.002;}
    });
    if(water){water.position.y=-1.15+Math.sin(t*.5)*.025;water.material.opacity=.76+Math.sin(t*.32)*.04;}
    if(cameraGoal&&targetGoal){
      camera.position.lerp(cameraGoal,.075);controls.target.lerp(targetGoal,.075);
      if(camera.position.distanceTo(cameraGoal)<.08){camera.position.copy(cameraGoal);controls.target.copy(targetGoal);cameraGoal=targetGoal=null;}
    }
    controls.update();renderer.render(scene,camera);
  }
  animate();ready=true;
  new ResizeObserver(()=>{
    if(!container.clientWidth||!container.clientHeight)return;
    camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth,container.clientHeight);
  }).observe(container);
  return {ready};
}
export function focusCorner(id){
  if(!ready||!targets[id])return;
  focusId=id;
  if(roofGroup)roofGroup.visible=false;
  const p=targets[id].position;
  targetGoal=new THREE.Vector3(p.x,.85,p.z);
  const direction=new THREE.Vector3(4.2,4.8,6.2);
  cameraGoal=new THREE.Vector3(p.x+direction.x,p.y+direction.y,p.z+direction.z);
}
export function resetCamera(){
  if(!ready)return;
  focusId=null;if(roofGroup)roofGroup.visible=true;
  targetGoal=new THREE.Vector3(0,.55,0);
  cameraGoal=new THREE.Vector3(18,25,23);
}
export function disposeScene(){renderer?.dispose();scene?.clear();}
