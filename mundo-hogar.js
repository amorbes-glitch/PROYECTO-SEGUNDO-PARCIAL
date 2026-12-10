import { createWorldShell, box, cylinder, sphere, label } from './world-common.js';

const activities=[
  {id:'desayuno',name:'Prepara el desayuno',art:'🥣',instructions:'Elige los alimentos para un desayuno saludable.',prompt:'¿Qué combinación es saludable?',options:['Pan + fruta + leche','Caramelos + refresco','Pastel + chocolate'],answer:'Pan + fruta + leche',hint:'Busca fruta y un alimento de energía.',type:'choice'},
  {id:'organiza-cocina',name:'Organiza la cocina',art:'🍽️',instructions:'Arrastra el objeto al lugar que corresponde.',prompt:'Coloca el plato en el lavaplatos.',dragItems:['🍽️ Plato','🧸 Peluche','👕 Camisa'],dropAnswer:'🍽️ Plato',hint:'Los platos se lavan después de comer.',type:'drag'},
  {id:'viste-personaje',name:'Viste al personaje',art:'👕',instructions:'Elige la ropa adecuada para un día frío.',prompt:'¿Qué prenda debes elegir?',options:['Abrigo','Traje de baño','Pantalón corto'],answer:'Abrigo',hint:'Cuando hace frío necesitamos calor.',type:'choice'},
  {id:'donde-pertenece',name:'¿Dónde pertenece?',art:'🧺',instructions:'Clasifica el objeto según su habitación.',prompt:'¿Dónde pertenece el cepillo de dientes?',options:['Cocina','Dormitorio','Sala'],answer:'Dormitorio',hint:'Lo usamos al levantarnos y acostarnos.',type:'choice'},
  {id:'tienda',name:'Mi pequeña tienda',art:'🛒',instructions:'Selecciona una compra sencilla.',prompt:'Tienes 3 monedas. ¿Qué puedes comprar?',options:['Manzana por 2 monedas','Pelota por 5 monedas','Libro por 6 monedas'],answer:'Manzana por 2 monedas',hint:'Compara el precio con tus monedas.',type:'choice'},
  {id:'alimentacion',name:'Alimentación saludable',art:'🥕',instructions:'Forma un plato equilibrado.',prompt:'¿Qué alimento aporta vitaminas?',options:['Zanahoria','Caramelo','Galleta'],answer:'Zanahoria',hint:'Los vegetales de colores aportan vitaminas.',type:'choice'}
];

function buildScene(scene,world,THREE,helpers){
  const {box,cylinder,sphere,label}=helpers;
  box(world,[12,.32,9],'#efd3b5',[0,-.1,0]);
  box(world,[5.6,3.8,.22],'#f6e1c7',[0,1.9,-4.1]);
  box(world,[.22,3.8,8.2],'#f1d2b4',[-5.7,1.9,0]);
  const kitchen=new THREE.Group();world.add(kitchen);kitchen.position.set(-3.4,.2,-2.8);
  box(kitchen,[2.8,.18,2.2],'#d9aa78',[0,.12,0]);box(kitchen,[1.15,1.45,.62],'#8cacae',[.72,.83,-.55]);
  box(kitchen,[1.1,.9,.55],'#efcba7',[-.72,.55,-.55]);box(kitchen,[.52,.18,.42],'#4e5961',[.72,1.08,-.18]);
  cylinder(kitchen,.16,.16,.35,'#efc759',[.72,.55,.2],18);
  box(kitchen,[1.5,.16,.7],'#b7774d',[0,.35,.78]);
  const bedroom=new THREE.Group();world.add(bedroom);bedroom.position.set(3.3,.2,-2.6);
  box(bedroom,[3.2,.18,2.3],'#d6b694',[0,.12,0]);box(bedroom,[2.1,.55,1.2],'#f3debc',[0,.54,.2]);box(bedroom,[1.8,.18,1.05],'#91c8c5',[0,.88,.2]);
  box(bedroom,[.8,1.8,.55],'#9d6a49',[1.18,1,.1]);
  const dining=new THREE.Group();world.add(dining);dining.position.set(-3,.2,2.6);
  box(dining,[3.2,.18,2.2],'#d8b58f',[0,.12,0]);box(dining,[1.7,.16,.85],'#bd8156',[0,.38,.2]);
  [-.65,.65].forEach(x=>{box(dining,[.42,.68,.42],'#8e6248',[x,.53,.2]);box(dining,[.58,.12,.58],'#e6c28c',[x,.93,.2])});
  const living=new THREE.Group();world.add(living);living.position.set(3,.2,2.8);
  box(living,[3.2,.18,2.2],'#d7b58e',[0,.12,0]);box(living,[2.1,.65,.75],'#72bec2',[0,.55,.15]);
  box(living,[.22,1.15,.22],'#80543a',[1.25,.75,-.65]);box(living,[1.15,.9,.12],'#2d4b53',[1.25,1.28,-.65]);
  const phone=sphere(world,.16,'#ef806e',[4.1,.62,2.45],[1,.45,1]);phone.userData.interactive='teléfono';
  const doll=sphere(world,.24,'#f3c74c',[3.2,.65,2.2],[1,.85,1]);doll.userData.interactive='muñeco';
  const bowl=sphere(world,.28,'#74c4c7',[0,.55,-2.2],[1,.4,1]);bowl.userData.interactive='plato';
  const sign=label(world,'MI CASA','#ef806e',2.2);sign.position.set(0,3.7,-4);sign.userData.interactive='cartel';
  const animated=[{object:bowl,base:.55,speed:.7,phase:1,amount:.035},{object:doll,base:.65,speed:.9,phase:2,amount:.045},{object:phone,base:.62,speed:.6,phase:3,amount:.035},{object:sign,base:3.7,speed:.3,phase:0,amount:.08}];
  return animated;
}

export function createWorld(container,api){
  return createWorldShell(container,{
    id:'hogar',icon:'🏠',kicker:'MUNDO 2',title:'Casa del juego simbólico',subtitle:'Una casa infantil para cocinar, organizar, vestir y representar situaciones cotidianas.',
    welcome:'Bienvenido a la casa. Explora la cocina, el dormitorio, el comedor y la sala.',
    activities,buildScene,
    objectHints:{teléfono:'El teléfono sirve para conversar y representar situaciones.',muñeco:'Este muñeco puede acompañar muchos juegos.',plato:'Los platos se usan para preparar y compartir alimentos.',cartel:'Este cartel indica el lugar de juego.'}
  },api);
}
