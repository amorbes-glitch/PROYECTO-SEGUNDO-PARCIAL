import { createWorldShell, box, cylinder, sphere, label } from './world-common.js';

const activities=[
  {id:'cuenta',name:'Cuenta y descubre',art:'🍎',instructions:'Cuenta las frutas y elige la cantidad.',prompt:'¿Cuántas manzanas hay?',options:['2','3','4'],answer:'3',hint:'Cuenta una por una.',type:'choice'},
  {id:'construye-numero',name:'Construye números',art:'🔢',instructions:'Elige el número que se puede formar con 3 bloques.',prompt:'¿Qué número representa tres bloques?',options:['2','3','5'],answer:'3',hint:'Cada bloque vale uno.',type:'choice'},
  {id:'clasifica',name:'Clasifica las figuras',art:'🔷',instructions:'Reconoce la figura de tres lados.',prompt:'¿Cuál es el triángulo?',options:['● Círculo','▲ Triángulo','■ Cuadrado'],answer:'▲ Triángulo',hint:'El triángulo tiene tres lados.',type:'choice'},
  {id:'torres',name:'Torres mágicas',art:'🧱',instructions:'Arrastra el bloque más pequeño a la base.',prompt:'Coloca el bloque pequeño en la base.',dragItems:['🟦 Grande','🟨 Pequeño','🟩 Mediano'],dropAnswer:'🟨 Pequeño',hint:'Empieza por el bloque más pequeño.',type:'drag'},
  {id:'patron',name:'Completa el patrón',art:'🟡',instructions:'Observa la secuencia de colores.',prompt:'Rojo, azul, rojo, ¿qué sigue?',options:['Rojo','Azul','Verde'],answer:'Azul',hint:'Los colores se repiten.',type:'choice'},
  {id:'faltan',name:'¿Cuántos faltan?',art:'➕',instructions:'Completa la cantidad indicada.',prompt:'Para tener 5, si tienes 3 faltan…',options:['1','2','3'],answer:'2',hint:'Cuenta desde 3 hasta 5.',type:'choice'},
  {id:'formas',name:'Construye formas',art:'🧩',instructions:'Une piezas para formar un cuadrado.',prompt:'¿Cuántos lados tiene un cuadrado?',options:['3','4','5'],answer:'4',hint:'Cuenta sus cuatro lados.',type:'choice'},
  {id:'sumas',name:'Pequeñas sumas',art:'➕',instructions:'Suma los objetos visibles.',prompt:'2 frutas + 1 fruta =',options:['2','3','4'],answer:'3',hint:'Añade una fruta al grupo.',type:'choice'}
];

function buildScene(scene,world,THREE,helpers){
  const {box,cylinder,sphere,label}=helpers;
  box(world,[12,.32,9],'#a8d9df',[0,-.1,0]);
  const path=cylinder(world,2.4,2.4,.08,'#f2d59a',[0,.11,0],48);
  const numbers=[1,2,3,4,5];
  numbers.forEach((n,i)=>{
    const num=label(world,String(n),['#f4c84b','#ef806e','#61bec5','#91a6dd','#81c786'][i],1.15);
    num.position.set(-3+i*1.5,1.15,-2.2);num.rotation.x=-.12;num.userData.interactive=`número ${n}`;
  });
  const table=new THREE.Group();world.add(table);table.position.set(0,.2,1.4);
  box(table,[4.2,.18,2.2],'#bc8055',[0,.32,0]);box(table,[.18,1.1,.18],'#80543a',[-1.7,.05,0]);box(table,[.18,1.1,.18],'#80543a',[1.7,.05,0]);
  ['#ef806e','#f4c84b','#61bec5','#91a6dd'].forEach((c,i)=>box(table,[.55,.55,.55],c,[-.78+i*.52,.72,.2]));
  const abacus=new THREE.Group();world.add(abacus);abacus.position.set(3.5,.2,-1.4);
  box(abacus,[2.2,.16,.12],'#a86f49',[0,1.8,0]);box(abacus,[2.2,.16,.12],'#a86f49',[0,.85,0]);
  [-.75,.75].forEach(x=>box(abacus,[.12,1.7,.12],'#80543a',[x,1.32,0]));
  for(let i=0;i<5;i++)sphere(abacus,.16,['#ef806e','#f4c84b','#61bec5'][i%3],[-.55+i*.28,1.25,.1],[1,.8,1]);
  const tower=new THREE.Group();world.add(tower);tower.position.set(-3.8,.2,2.1);
  [1,2,3,4].forEach((n,i)=>box(tower,[.45+n*.18,.42,.45+n*.18],['#ef806e','#f4c84b','#61bec5','#91a6dd'][i],[0,.25+i*.42,0]));
  const shape=cylinder(world,.42,.42,.28,'#f4c84b',[3.8,.55,2.4],3);shape.userData.interactive='triángulo';
  const block=box(world,[.7,.7,.7],'#ef806e',[4.2,.55,2.4]);block.userData.interactive='bloque';
  const sign=label(world,'MATEMÁTICAS','#61bec5',2.5);sign.position.set(0,3.7,-3.7);sign.userData.interactive='cartel';
  const animated=[{object:sign,base:3.7,speed:.25,phase:0,amount:.08},{object:shape,base:.55,speed:.7,phase:1,amount:.04},{object:block,base:.55,speed:.8,phase:2,amount:.04}];
  return animated;
}

export function createWorld(container,api){
  return createWorldShell(container,{
    id:'matematicas',icon:'🔢',kicker:'MUNDO 3',title:'Parque matemático',subtitle:'Números, bloques, formas y patrones para pensar con las manos.',
    welcome:'Bienvenido al parque matemático. Toca las piezas y elige una actividad.',
    activities,buildScene,
    objectHints:{'número 1':'Este número representa una sola unidad.','número 2':'Dos unidades forman el número 2.','número 3':'Tres unidades forman el número 3.','triángulo':'El triángulo tiene tres lados.','bloque':'Puedes mover y apilar este bloque.','cartel':'Aquí comienzan las aventuras matemáticas.'}
  },api);
}
