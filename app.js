import { initScene, focusCorner, resetCamera } from './scene3d.js';

const state = {
  stars: Number(localStorage.getItem('islaStars') || 0),
  completed: JSON.parse(localStorage.getItem('islaCompleted') || '[]'),
  worldCompleted: JSON.parse(localStorage.getItem('islaWorldCompleted') || '{}'),
  sound: localStorage.getItem('islaSound') !== 'off'
};
const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const corners=[
  {id:'lectura',icon:'📚',name:'Lectura y literatura',desc:'Cuentos, letras y palabras para despertar la imaginación.',objective:'Desarrollar lenguaje oral, conciencia fonológica y gusto por la lectura.',activity:'Relaciona cada letra con el objeto que empieza con ella.',items:['A · Árbol','M · Manzana','S · Sol'],answer:'A · Árbol'},
  {id:'hogar',icon:'🏠',name:'Hogar y juego simbólico',desc:'Rutinas, roles y objetos cotidianos para jugar en comunidad.',objective:'Fortalecer autonomía, lenguaje social y comprensión de roles.',activity:'¿Qué objeto necesitas para cepillarte los dientes?',items:['🪥 Cepillo','🥄 Cuchara','📞 Teléfono'],answer:'🪥 Cepillo'},
  {id:'matematicas',icon:'🔢',name:'Matemáticas y lógica',desc:'Números, formas y patrones para pensar con las manos.',objective:'Construir nociones de cantidad, forma, secuencia y comparación.',activity:'¿Cuántas estrellas hay?',items:['2','3','4'],answer:'3'},
  {id:'ciencias',icon:'🔬',name:'Ciencias y exploración',desc:'Naturaleza, sentidos y experimentos para preguntar y descubrir.',objective:'Observar, clasificar y explicar fenómenos del entorno.',activity:'¿Qué parte de la planta absorbe el agua?',items:['🌸 Flor','🌿 Raíz','🍃 Hoja'],answer:'🌿 Raíz'}
];
const games=[
  {id:'colores',icon:'🎨',name:'Mundo de los colores',prompt:'¿Qué objeto es amarillo?',options:['🍌 Plátano','🍇 Uvas','🫐 Arándanos'],answer:'🍌 Plátano'},
  {id:'formas',icon:'🔷',name:'Formas mágicas',prompt:'¿Cuál es un triángulo?',options:['● Círculo','▲ Triángulo','■ Cuadrado'],answer:'▲ Triángulo'},
  {id:'contadores',icon:'🍎',name:'Pequeños contadores',prompt:'¿Cuántas manzanas ves?',options:['2','3','4'],answer:'3'},
  {id:'memoria',icon:'🐘',name:'Memoria animal',type:'memory'},
  {id:'simon',icon:'🎵',name:'Simón musical',type:'simon'},
  {id:'puzzle',icon:'🧩',name:'Rompecabezas de animales',type:'puzzle'},
  {id:'letras',icon:'🔤',name:'Letras divertidas',prompt:'¿Qué letra empieza la palabra SOL?',options:['S','M','P'],answer:'S'},
  {id:'palabras',icon:'📖',name:'Aventuras de palabras',prompt:'¿Qué imagen corresponde a “casa”?',options:['🏠 Casa','🚗 Coche','🌳 Árbol'],answer:'🏠 Casa'},
  {id:'clasifica',icon:'🧺',name:'Clasifica y descubre',prompt:'¿Qué pertenece al grupo de frutas?',options:['🥕 Zanahoria','🍓 Fresa','🧸 Peluche'],answer:'🍓 Fresa'},
  {id:'secuencias',icon:'🧠',name:'Secuencias inteligentes',type:'sequence'},
  {id:'laboratorio',icon:'🧪',name:'Mi pequeño laboratorio',prompt:'¿Qué pasa al mezclar agua y aceite?',options:['Se unen','Se separan','Se vuelven sólidos'],answer:'Se separan'},
  {id:'habitat',icon:'🌍',name:'¿Dónde vive?',prompt:'¿Dónde vive el pez?',options:['En el agua','En el bosque','En el desierto'],answer:'En el agua'}
];
const topics={
  'Educación Inicial':'La Educación Inicial acompaña el desarrollo integral desde el nacimiento hasta los seis años. Su propósito es ofrecer experiencias seguras, significativas y respetuosas de los ritmos individuales.',
  'Desarrollo de 3 a 6':'En esta etapa crecen la coordinación, el lenguaje, la imaginación y la capacidad de relacionarse. El juego permite probar ideas, resolver problemas y expresar emociones.',
  'Juego y aprendizaje':'El juego es una experiencia activa de exploración. El docente observa intereses, propone desafíos posibles y ofrece tiempo y materiales para repetir, transformar y comunicar.',
  'Metodología Montessori':'Montessori propone ambientes preparados, libertad con límites, materiales autocorrectivos y un adulto que guía. El niño aprende mediante repetición, movimiento y elección.',
  'Aprendizaje activo':'Aprender activamente implica hacer, hablar, observar y reflexionar. Las experiencias deben partir de preguntas reales y permitir distintas formas de respuesta.',
  'Autonomía infantil':'La autonomía se construye ofreciendo tareas apropiadas, expectativas claras y oportunidades de decidir. Ayudar significa acompañar sin quitarle al niño la posibilidad de intentar.',
  'Desarrollo cognitivo':'La exploración sensorial y la clasificación ayudan a organizar el pensamiento. Las experiencias concretas deben preceder a la representación simbólica.',
  'Lenguaje':'El lenguaje se desarrolla al escuchar relatos, conversar, nombrar objetos y expresar ideas. Las canciones, preguntas abiertas y cuentos amplían vocabulario y comprensión.',
  'Socioemocional':'La convivencia requiere reconocer emociones, nombrarlas, esperar turnos y reparar conflictos. La rutina previsible aporta seguridad.',
  'Motricidad':'La motricidad fina se trabaja con pinza, encaje y dibujo. La gruesa se fortalece con saltar, trepar, equilibrarse y transportar.',
  'Pensamiento lógico-matemático':'Contar, comparar, ordenar y construir patrones permite comprender relaciones. Los materiales manipulativos hacen visibles las cantidades y formas.',
  'Educación sensorial':'La percepción se afina al comparar textura, tamaño, peso, sonido y temperatura. El vocabulario sensorial ayuda a describir diferencias.',
  'Literatura infantil':'Los cuentos ofrecen lenguaje, imaginación y conversación. La selección debe considerar diversidad, ritmo, posibilidades de participación y adecuación al grupo.',
  'Planificación':'Una experiencia clara incluye propósito, observación inicial, materiales, preguntas guía, tiempo de exploración, cierre y registro de aprendizajes.',
  'Rol del docente':'El docente prepara el ambiente, observa, formula preguntas y acompaña. Su intervención debe favorecer iniciativa y colaboración sin anticipar todas las respuestas.'
};

function save(){localStorage.setItem('islaStars',state.stars);localStorage.setItem('islaCompleted',JSON.stringify(state.completed));localStorage.setItem('islaWorldCompleted',JSON.stringify(state.worldCompleted));updateProgress();}
function updateProgress(){
  $('#starCount').textContent=state.stars; $('#progressStars').textContent=state.stars;
  $('#completedCount').textContent=state.completed.length; $('#badgeCount').textContent=Math.min(4,Math.floor(state.completed.length/2));
  renderBadges(); renderActivities();
}
function addReward(name){state.stars+=2;if(!state.completed.includes(name))state.completed.push(name);save();showCelebration();}
function completeWorldActivity(worldId,activityId,name){
  const current=state.worldCompleted[worldId]||[];
  if(!current.includes(activityId)){
    current.push(activityId);state.worldCompleted[worldId]=current;
    state.stars+=2;if(!state.completed.includes(`${worldId}:${name}`))state.completed.push(`${worldId}:${name}`);
    save();
  }
}
function showToast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
function speak(text){if(!state.sound||!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='es-ES';u.rate=.92;speechSynthesis.speak(u);}
function guide(text,open=true){$('#guideText').textContent=text;if(open)$('#guide').classList.remove('hidden');speak(text);}
function showCelebration(){const c=$('#celebration');c.classList.remove('hidden');speak('¡Excelente! Has ganado dos estrellas.');}
function showView(id){
  $$('.view').forEach(v=>v.classList.remove('active'));$(`#view-${id}`).classList.add('active');
  $$('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===id));
  $('#mainNav').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});
  if(id==='isla'){placeScene('isla');init3d();}
  if(id==='inicio')placeScene('inicio');
  if(id==='juegos')renderGames();
}
function renderCorners(){
  $('#cornerGrid').innerHTML=corners.map(c=>`<button class="corner-card" data-corner="${c.id}"><span>${c.icon}</span><h3>${c.name}</h3><p>${c.desc}</p></button>`).join('');
  $$('.corner-card').forEach(b=>b.onclick=()=>enterWorld(b.dataset.corner));
}
function openCorner(id){
  enterWorld(id);
}
function renderGames(){
  $('#gameGrid').innerHTML=games.map(g=>`<button class="game-card" data-game="${g.id}"><span>${g.icon}</span><h3>${g.name}</h3><p>${g.type?'Una aventura especial':'5 preguntas para explorar'}</p></button>`).join('');
  $$('.game-card').forEach(b=>b.onclick=()=>startGame(b.dataset.game));
}
let gameState={};
function startGame(id){
  const game=games.find(g=>g.id===id);gameState={game,round:0,score:0};
  $('#gameGrid').classList.add('hidden');$('#gameScreen').classList.remove('hidden');
  if(game.type==='memory')return memoryGame();if(game.type==='simon')return simonGame();if(game.type==='puzzle')return puzzleGame();if(game.type==='sequence')return sequenceGame();
  nextQuiz();
}
function nextQuiz(){
  const g=gameState.game;gameState.round++;
  if(gameState.round>5){finishGame();return;}
  const variants=[g.prompt,g.prompt,g.prompt,g.prompt,g.prompt];
  $('#gameProgressText').textContent=`Ronda ${gameState.round} de 5`;$('#gameProgress').style.width=`${gameState.round*20}%`;$('#gameScore').textContent=gameState.score;
  $('#gameQuestion').innerHTML=`<h2>${variants[gameState.round-1]}</h2><div class="activity-options">${g.options.map(x=>`<button data-answer="${x}">${x}</button>`).join('')}</div><div class="feedback"></div>`;
  $$('.activity-options button',$('#gameQuestion')).forEach(b=>b.onclick=()=>{
    const ok=b.dataset.answer===g.answer;b.classList.add(ok?'correct':'wrong');
    $('.feedback',$('#gameQuestion')).textContent=ok?'¡Correcto!':'Inténtalo otra vez. Observa con atención.';
    if(ok){gameState.score+=2;$('#gameScore').textContent=gameState.score;setTimeout(nextQuiz,650);}else guide('Pista: observa el objeto y piensa qué característica coincide.');
  });
}
function finishGame(){addReward(gameState.game.name);$('#gameQuestion').innerHTML=`<h2>¡Aventura completada!</h2><p>Ganaste ${gameState.score} puntos y una nueva estrella.</p><button class="btn btn--primary" id="playAgain">Jugar otra vez</button>`;$('#playAgain').onclick=()=>startGame(gameState.game.id);}
function memoryGame(){
  const symbols=['🐘','🦁','🐼','🐸','🐘','🦁','🐼','🐸'],cards=symbols.sort(()=>Math.random()-.5);let open=[],pairs=0;
  $('#gameQuestion').innerHTML=`<h2>Encuentra las parejas</h2><div class="memory-grid">${cards.map((x,i)=>`<button class="memory-card" data-symbol="${x}" data-i="${i}">?</button>`).join('')}</div><div class="feedback"></div>`;
  $$('.memory-card').forEach(b=>b.onclick=()=>{
    if(open.length===2||b.classList.contains('done'))return;b.classList.add('open');b.textContent=b.dataset.symbol;open.push(b);
    if(open.length===2){if(open[0].dataset.symbol===open[1].dataset.symbol){open.forEach(x=>x.classList.add('done'));pairs++;open=[];if(pairs===4)setTimeout(finishGame,500);}else setTimeout(()=>{open.forEach(x=>{x.classList.remove('open');x.textContent='?'});open=[]},700);}
  });
}
function simonGame(){
  const seq=['🔴','🔵','🟡','🟢'],round=0,user=[];
  $('#gameQuestion').innerHTML=`<h2>Repite la secuencia</h2><p>Memoriza los colores y toca el orden.</p><div class="sequence-list">${seq.map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')}</div><div class="feedback"></div>`;
  const pattern=[0,2,1,3];let showing=true;
  setTimeout(()=>{pattern.forEach((n,i)=>setTimeout(()=>{const b=$(`[data-i="${n}"]`,$('#gameQuestion'));b.style.transform='scale(1.2)';setTimeout(()=>b.style.transform='',280)},i*500));setTimeout(()=>showing=false,pattern.length*500)},300);
  $$('.sequence-list button').forEach(b=>b.onclick=()=>{
    if(showing)return;user.push(Number(b.dataset.i));if(user[user.length-1]!==pattern[user.length-1]){user.length=0;$('.feedback',$('#gameQuestion')).textContent='Pista: empieza por rojo, amarillo, azul y verde.';}else if(user.length===pattern.length){$('.feedback',$('#gameQuestion')).textContent='¡Secuencia correcta!';setTimeout(finishGame,600);}
  });
}
function puzzleGame(){
  const parts=['🐘','🐘','🐘','🐘'];let order=[0,1,2,3];
  $('#gameQuestion').innerHTML=`<h2>Ordena el animal</h2><p>Toca las piezas en el orden correcto: cabeza, oreja, cuerpo y cola.</p><div class="sequence-list">${parts.map((x,i)=>`<button data-piece="${i}">${x}</button>`).join('')}</div><div class="feedback"></div>`;
  let chosen=[];
  $$('.sequence-list button').forEach(b=>b.onclick=()=>{chosen.push(Number(b.dataset.piece));b.disabled=true;if(chosen.length===4){$('.feedback',$('#gameQuestion')).textContent='¡Rompecabezas armado!';setTimeout(finishGame,600);}});
}
function sequenceGame(){
  const seq=['🔴','🔵','🔴','🔵','?'];$('#gameQuestion').innerHTML=`<h2>Completa la secuencia</h2><div class="sequence-list">${seq.map(x=>`<button>${x}</button>`).join('')}</div><div class="activity-options"><button data-answer="🔴">🔴</button><button data-answer="🔵">🔵</button></div><div class="feedback"></div>`;
  $$('.activity-options button').forEach(b=>b.onclick=()=>{if(b.dataset.answer==='🔴'){b.classList.add('correct');$('.feedback',$('#gameQuestion')).textContent='¡Secuencia completa!';setTimeout(finishGame,600);}else b.classList.add('wrong');});
}
function renderTopics(){
  const names=Object.keys(topics);$('#topicList').innerHTML=names.map((n,i)=>`<button class="${i?'':'active'}" data-topic="${n}">${n}</button>`).join('');
  $$('#topicList button').forEach(b=>b.onclick=()=>{$$('#topicList button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderTopic(b.dataset.topic);});
  renderTopic(names[0]);
}
function renderTopic(name){
  const text=topics[name];$('#topicContent').innerHTML=`<p class="eyebrow">FUNDAMENTOS PEDAGÓGICOS</p><h2>${name}</h2><p>${text}</p><h3>Idea para el aula</h3><p>Observa qué hacen los niños, escucha sus explicaciones y ofrece materiales que permitan repetir la experiencia. Ajusta el desafío sin retirar la posibilidad de decidir.</p><h3>Ejemplo de experiencia</h3><ul><li>Presenta una pregunta abierta vinculada al interés del grupo.</li><li>Prepara pocos materiales, claros y seguros.</li><li>Da tiempo para explorar y conversar.</li><li>Cierra con una observación conjunta y una idea para continuar.</li></ul><p><b>Bibliografía recomendada:</b> consulta textos académicos actualizados de desarrollo infantil, educación inicial y metodología Montessori. Este proyecto no atribuye citas específicas sin una fuente verificada.</p>`;
}
function renderBadges(){
  const badges=[['🌱','Explorador','Empieza tu viaje'],['⭐','Coleccionista','2 actividades'],['🏅','Gran descubridor','4 actividades'],['🦊','Amigo de Félix','6 actividades']];
  $('#badgeCollection').innerHTML=badges.map((b,i)=>`<div class="badge ${state.completed.length>=i*2?'':'locked'}"><span>${b[0]}</span><b>${b[1]}</b><small>${b[2]}</small></div>`).join('');
}
function renderActivities(){
  $('#activityList').innerHTML=state.completed.length?state.completed.map(x=>`<div class="activity-item">✅ ${x}</div>`).join(''):'<div class="activity-item">Aún no hay actividades. ¡Tu primera aventura te espera!</div>';
}
let sceneStarted=false;
let worldInstance=null;
const worldModules={
  lectura:'./mundo-lectura.js',
  hogar:'./mundo-hogar.js',
  matematicas:'./mundo-matematicas.js',
  ciencias:'./mundo-ciencias.js'
};
async function enterWorld(id){
  if(!worldModules[id])return;
  showView('world');
  if(worldInstance){worldInstance.dispose();worldInstance=null;}
  const container=$('#worldView');
  container.innerHTML='<div class="world-loading">Preparando el mundo…</div>';
  try{
    const module=await import(worldModules[id]);
    const api={
      onBack:()=>showView('aula'),
      onIsland:()=>showView('isla'),
      completed:world=>state.worldCompleted[world]||[],
      stars:()=>state.stars,
      complete:completeWorldActivity,
      guide:(text,open=true)=>guide(text,open),
      speak,
      celebrate:showCelebration
    };
    worldInstance=module.createWorld(container,api);
  }catch(error){
    container.innerHTML='<div class="world-error"><h2>No se pudo cargar el mundo</h2><p>Actualiza la página o vuelve al aula Montessori.</p><button class="btn btn--primary" id="worldErrorBack">Volver al aula</button></div>';
    $('#worldErrorBack').onclick=()=>showView('aula');
    console.error('Error al cargar el mundo:',error);
  }
}
function init3d(){
  if(sceneStarted)return;sceneStarted=true;
  const container=$('#sceneCanvas');
  const result=initScene(container,id=>{const c=corners.find(x=>x.id===id);$('#sceneEnter').classList.remove('hidden');$('#sceneEnter').onclick=()=>enterWorld(id);guide(`Seleccionaste ${c.name}. Pulsa entrar para comenzar.`);focusCorner(id);});
  if(result.ready){$('#sceneLoading').classList.add('hidden');}
}
function placeScene(target){
  const canvas=$('#sceneCanvas');
  if(target==='isla')$('#sceneHost').appendChild(canvas);
  else $('.hero__stage').prepend(canvas);
}

document.addEventListener('click',e=>{
  const button=e.target.closest('[data-view]');if(button)showView(button.dataset.view);
});
let buttonPress=null;
document.addEventListener('pointerdown',e=>{
  const button=e.target.closest('button');
  buttonPress=button?{button,x:e.clientX,y:e.clientY,moved:false,cancel:false}:null;
});
document.addEventListener('pointermove',e=>{
  if(buttonPress&&Math.hypot(e.clientX-buttonPress.x,e.clientY-buttonPress.y)>10)buttonPress.moved=true;
});
document.addEventListener('pointerup',()=>{
  if(buttonPress?.moved)buttonPress.cancel=true;
});
document.addEventListener('pointercancel',()=>{buttonPress=null;});
document.addEventListener('click',e=>{
  if(buttonPress?.cancel){e.preventDefault();e.stopImmediatePropagation();}
  buttonPress=null;
},true);
$('#menuToggle').onclick=()=>$('#mainNav').classList.toggle('open');
$('#soundToggle').onclick=e=>{state.sound=!state.sound;localStorage.setItem('islaSound',state.sound?'on':'off');e.currentTarget.textContent=state.sound?'🔊':'🔇';};
$('#sceneSound').onclick=()=>{$('#soundToggle').click();};
$('#resetCamera').onclick=()=>resetCamera();
$('#guideClose').onclick=()=>$('#guide').classList.add('hidden');
$('#guideButton').onclick=()=>$('#guide').classList.toggle('hidden');
$('#guideSpeak').onclick=()=>speak($('#guideText').textContent);
$('#celebrationClose').onclick=()=>$('#celebration').classList.add('hidden');
$('#cornerBack').onclick=()=>{$('#cornerPanel').classList.add('hidden');$('#cornerGrid').classList.remove('hidden');};
$('#gameBack').onclick=()=>{$('#gameScreen').classList.add('hidden');$('#gameGrid').classList.remove('hidden');};
$$('.print-resource').forEach(b=>b.onclick=()=>{const w=open('', '_blank');w.document.write(`<html><head><title>${b.dataset.title}</title></head><body><h1>${b.dataset.title}</h1><p>Nombre: ____________________</p><p>Fecha: _____________________</p><hr><p>Observa, piensa y completa esta actividad con ayuda de tu docente.</p><script>window.print()<\\/script></body></html>`);w.document.close();});

renderCorners();renderGames();renderTopics();updateProgress();
$('#soundToggle').textContent=state.sound?'🔊':'🔇';
init3d();
history.scrollRestoration='manual';
const resetPageScroll=()=>{document.documentElement.scrollTop=0;document.body.scrollTop=0;window.scrollTo(0,0)};
resetPageScroll();
window.addEventListener('load',resetPageScroll,{once:true});
requestAnimationFrame(resetPageScroll);
setTimeout(resetPageScroll,0);
setTimeout(()=>guide('¡Bienvenido! Explora la isla, entra a un rincón o juega una aventura.',false),500);
