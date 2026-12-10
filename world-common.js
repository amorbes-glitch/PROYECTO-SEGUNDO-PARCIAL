import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function box(parent,size,color,pos,rot=[0,0,0]){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color,roughness:.72,metalness:.03}));
  mesh.position.set(...pos);mesh.rotation.set(...rot);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function cylinder(parent,r1,r2,h,color,pos,segments=24){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),new THREE.MeshStandardMaterial({color,roughness:.72,metalness:.03}));
  mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function sphere(parent,r,color,pos,scale=[1,1,1]){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),new THREE.MeshStandardMaterial({color,roughness:.68,metalness:.02}));
  mesh.position.set(...pos);mesh.scale.set(...scale);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function label(parent,text,color='#ffffff',size=1.3){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.roundRect(8,8,496,112,28);ctx.fill();
  ctx.fillStyle='#193044';ctx.font='800 42px Nunito, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(size,.34),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
  panel.castShadow=true;parent.add(panel);return panel;
}

export function createWorldScene(container, buildScene, onSelect){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#b9e5e7');scene.fog=new THREE.Fog('#b9e5e7',18,42);
  const camera=new THREE.PerspectiveCamera(42,container.clientWidth/container.clientHeight,.1,80);
  camera.position.set(12,10,14);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(container.clientWidth,container.clientHeight);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#ffffff','#587f70',2.1));
  const light=new THREE.DirectionalLight('#fff1d4',3.1);light.position.set(-8,14,10);light.castShadow=true;light.shadow.mapSize.set(1024,1024);scene.add(light);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=8;controls.maxDistance=23;
  controls.minPolarAngle=.72;controls.maxPolarAngle=1.18;controls.target.set(0,.8,0);
  const world=new THREE.Group();scene.add(world);
  let animated=buildScene(scene,world,THREE,{box,cylinder,sphere,label});
  const starPositions=[[-5,5,-4],[5,6,-5],[0,7,-7],[-4,6,-8],[4,7,-9]];
  starPositions.forEach((p,i)=>{
    const shape=new THREE.Shape();
    for(let j=0;j<10;j++){
      const radius=j%2===0?.48:.21;
      const angle=-Math.PI/2+j*Math.PI/5;
      const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
      if(j===0)shape.moveTo(x,y);else shape.lineTo(x,y);
    }
    shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:true,bevelSegments:2,bevelSize:.06,bevelThickness:.06});
    geometry.center();
    const star=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:i%2?'#ffcf54':'#ff9276',roughness:.42,metalness:.16}));
    star.position.set(...p);star.castShadow=true;scene.add(star);
    animated.push({object:star,base:p[1],speed:.32+i*.04,phase:i,amount:.22,kind:'star'});
  });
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
    ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(world.children,true)[0];
    if(hit?.object.userData.interactive)onSelect?.(hit.object.userData.interactive,hit.object);
  });
  renderer.domElement.addEventListener('pointercancel',()=>{press=null});
  let clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);const t=clock.getElapsedTime();
    animated?.forEach(item=>{
      item.object.position.y=item.base+Math.sin(t*item.speed+item.phase)*item.amount;
      item.object.rotation.z+=item.spin||0;
      if(item.kind==='star'){item.object.rotation.y+=.006;item.object.rotation.x+=.002;}
    });
    controls.update();renderer.render(scene,camera);
  }
  animate();
  const resize=new ResizeObserver(()=>{
    if(!container.clientWidth||!container.clientHeight)return;
    camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();renderer.setSize(container.clientWidth,container.clientHeight);
  });resize.observe(container);
  return {
    dispose(){resize.disconnect();renderer.dispose();scene.clear();renderer.domElement.remove();}
  };
}

function activityHtml(activity,index){
  const options=activity.options||[];
  const dragHtml=activity.type==='drag'?`<div class="world-drag-board">
    <div class="world-drag-items">${(activity.dragItems||[]).map(x=>`<button draggable="true" data-drag="${x}">${x}</button>`).join('')}</div>
    <div class="world-dropzone" data-drop="${activity.dropAnswer||''}">Suelta aquí</div>
  </div>`:'';
  return `<article class="world-activity" data-index="${index}">
    <div class="world-activity__art">${activity.art||'✨'}</div>
    <p class="eyebrow">${activity.type==='sequence'?'ORDENA':'ACTIVIDAD'} ${index+1}</p>
    <h2>${activity.name}</h2>
    <p>${activity.instructions}</p>
    ${activity.story?`<blockquote>${activity.story}</blockquote>`:''}
    <div class="world-prompt">${activity.prompt}</div>
    ${dragHtml}
    <div class="world-options ${activity.type==='sequence'?'sequence-options':''} ${activity.type==='drag'?'hidden':''}">
      ${options.map((x,i)=>`<button data-answer="${i}" data-value="${x}">${x}</button>`).join('')}
    </div>
    <div class="world-feedback" aria-live="polite"></div>
    <div class="world-activity__actions">
      <button class="btn world-repeat">🔊 Escuchar instrucción</button>
      <button class="btn world-reset">↻ Reiniciar</button>
    </div>
  </article>`;
}

export function createWorldShell(container,config,api){
  const completed=api.completed(config.id)||[];
  container.innerHTML=`<div class="world-shell world-${config.id}">
    <header class="world-header">
      <div>
        <button class="btn world-back">← Aula Montessori</button>
        <button class="btn world-island">⌂ Isla principal</button>
      </div>
      <div class="world-title"><span>${config.icon}</span><div><p>${config.kicker}</p><h1>${config.title}</h1></div></div>
      <div class="world-stars">⭐ <b>${api.stars()}</b><small>Estrellas</small></div>
    </header>
    <div class="world-layout">
      <div class="world-stage">
        <div id="worldScene" class="world-scene"></div>
        <div class="world-intro"><p>${config.subtitle}</p><button class="btn btn--primary world-start">Comenzar a explorar</button></div>
        <div class="world-object-tip">Toca los objetos brillantes para descubrirlos</div>
      </div>
      <aside class="world-activities">
        <div class="world-progress"><span>Actividades</span><b>${completed.length}/${config.activities.length}</b><i><em style="width:${completed.length/config.activities.length*100}%"></em></i></div>
        <h2>Elige una aventura</h2>
        <div class="world-activity-list">${config.activities.map((a,i)=>`<button data-activity="${i}" class="${completed.includes(a.id)?'done':''}"><span>${a.art||'✨'}</span><b>${a.name}</b><small>${completed.includes(a.id)?'Completada':'Disponible'}</small></button>`).join('')}</div>
      </aside>
    </div>
    <div class="world-modal hidden">
      <button class="world-modal-close" aria-label="Cerrar actividad">×</button>
      <div class="world-modal-content"></div>
    </div>
  </div>`;
  const sceneHost=container.querySelector('#worldScene');
  const scene=createWorldScene(sceneHost,config.buildScene,(name,obj)=>{
    api.guide(config.objectHints[name]||'Este objeto tiene algo nuevo por descubrir.');
    obj.scale.setScalar(1.12);setTimeout(()=>obj.scale.setScalar(1),380);
  });
  const modal=container.querySelector('.world-modal');
  const content=container.querySelector('.world-modal-content');
  const close=()=>modal.classList.add('hidden');
  container.querySelector('.world-back').onclick=api.onBack;
  container.querySelector('.world-island').onclick=api.onIsland;
  container.querySelector('.world-start').onclick=()=>{container.querySelector('.world-intro').classList.add('hidden');api.guide(config.welcome);};
  container.querySelector('.world-modal-close').onclick=close;
  container.querySelectorAll('[data-activity]').forEach(button=>{
    button.onclick=()=>openActivity(Number(button.dataset.activity));
  });
  function openActivity(index){
    const activity=config.activities[index];modal.classList.remove('hidden');
    content.innerHTML=activityHtml(activity,index);
    api.guide(activity.instructions);
    const feedback=content.querySelector('.world-feedback');
    const optionButtons=[...content.querySelectorAll('.world-options button')];
    let selected=[];
    let dragged=null;
    const reset=()=>{selected=[];optionButtons.forEach(b=>b.classList.remove('selected','correct','wrong'));feedback.textContent='';};
    content.querySelector('.world-reset').onclick=reset;
    content.querySelector('.world-repeat').onclick=()=>api.speak(activity.instructions);
    if(activity.type==='drag'){
      const dropzone=content.querySelector('.world-dropzone');
      content.querySelectorAll('[data-drag]').forEach(item=>{
        item.onclick=()=>{dragged=item.dataset.drag;content.querySelectorAll('[data-drag]').forEach(x=>x.classList.remove('selected'));item.classList.add('selected');feedback.textContent='Ahora toca el lugar donde debe ir.';};
        item.addEventListener('dragstart',e=>{dragged=item.dataset.drag;e.dataTransfer.setData('text/plain',dragged);});
      });
      dropzone.ondragover=e=>e.preventDefault();
      dropzone.ondrop=e=>{e.preventDefault();checkDrop(dragged||e.dataTransfer.getData('text/plain'));};
      dropzone.onclick=()=>checkDrop(dragged);
      function checkDrop(value){
        const ok=value===activity.dropAnswer;
        dropzone.classList.add(ok?'correct':'wrong');
        feedback.textContent=ok?'¡Muy bien! Lo colocaste en su lugar.':activity.hint;
        if(ok)success();else setTimeout(()=>dropzone.classList.remove('wrong'),900);
      }
    }
    optionButtons.forEach(button=>button.onclick=()=>{
      const value=button.dataset.value;
      if(activity.type==='sequence'){
        if(button.classList.contains('selected'))return;
        button.classList.add('selected');selected.push(value);
        if(selected.length===activity.sequence.length){
          const ok=selected.every((v,i)=>v===activity.sequence[i]);
          optionButtons.forEach(b=>b.classList.add(ok?'correct':'wrong'));
          if(ok)success();else{feedback.textContent=activity.hint;setTimeout(reset,1100);}
        }
      }else{
        const ok=value===activity.answer;
        button.classList.add(ok?'correct':'wrong');
        feedback.textContent=ok?'¡Muy bien!':activity.hint;
        if(ok)success();
      }
    });
    function success(){
      feedback.textContent='¡Excelente! Has descubierto una nueva idea.';
      api.complete(config.id,activity.id,activity.name);
      container.querySelector('.world-stars b').textContent=api.stars();
      const count=api.completed(config.id).length;
      container.querySelector('.world-progress b').textContent=`${count}/${config.activities.length}`;
      container.querySelector('.world-progress em').style.width=`${count/config.activities.length*100}%`;
      const doneButton=container.querySelector(`[data-activity="${index}"]`);
      doneButton.classList.add('done');doneButton.querySelector('small').textContent='Completada';
      setTimeout(()=>{modal.classList.add('hidden');api.celebrate();},650);
    }
  }
  api.guide(config.welcome,false);
  return {dispose(){scene.dispose();container.innerHTML='';}};
}
