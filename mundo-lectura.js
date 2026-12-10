import { createWorldShell, box, cylinder, sphere, label } from './world-common.js';

const activities=[
  {id:'cuentacuentos',name:'Cuentacuentos mágico',art:'📖',instructions:'Escucha la historia y descubre qué personaje aparece.',prompt:'¿Quién vino a visitar el bosque?',options:['El conejo','La luna','El dragón'],answer:'El conejo',hint:'Escucha el nombre del amigo que salta.',story:'En un bosque de estrellas, el conejo encontró una lámpara que brillaba como el sol. Al tocarla, apareció una mariposa...',type:'choice'},
  {id:'ordena-historia',name:'Ordena la historia',art:'🖼️',instructions:'Toca las escenas en el orden en que sucedieron.',prompt:'Ordena: semillas, brote, flor.',options:['🌱 Semilla','🌿 Brote','🌸 Flor'],sequence:['🌱 Semilla','🌿 Brote','🌸 Flor'],hint:'Empieza por la semilla.',type:'sequence'},
  {id:'personaje',name:'¿Quién es el personaje?',art:'🦊',instructions:'La pista describe a un personaje. Elige el correcto.',prompt:'Tiene orejas grandes y le gustan las zanahorias.',options:['🦊 Zorro','🐰 Conejo','🐻 Oso'],answer:'🐰 Conejo',hint:'Piensa en el animal que come zanahorias.',type:'choice'},
  {id:'letra',name:'Encuentra la letra',art:'🔤',instructions:'Busca la letra que empieza la palabra SOL.',prompt:'¿Cuál es la letra S?',options:['M','S','P'],answer:'S',hint:'La letra S hace el sonido de sol.',type:'choice'},
  {id:'une-palabra',name:'Une imagen y palabra',art:'🍎',instructions:'Relaciona la imagen con su palabra.',prompt:'¿Qué palabra corresponde a la manzana?',options:['Manzana','Casa','Luna'],answer:'Manzana',hint:'Observa el fruto rojo.',type:'choice'},
  {id:'completa-cuento',name:'Completa el cuento',art:'✨',instructions:'Elige qué ocurrió al final.',prompt:'El conejo abrió la lámpara y…',options:['Salió una estrella','Se hizo una nube','Se volvió piedra'],answer:'Salió una estrella',hint:'El cuento habla de algo brillante.',type:'choice'}
];

function buildScene(scene,world,THREE,helpers){
  const {box,cylinder,sphere,label}=helpers;
  const floor=box(world,[11,.35,9],'#ead8aa',[0,-.05,0]);
  const rug=cylinder(world,2.6,2.6,.08,'#efb786',[0,.16,.2],48);
  const shelves=[[-4.3,-2.7],[4.3,-2.7]];
  shelves.forEach(x=>{
    box(world,[2.1,3.1,.28],'#98623f',[x[0],1.55,x[1]]);
    [0,.72,1.44,2.16].forEach(y=>box(world,[1.8,.12,.5],'#bd8158',[x[0],y,x[1]+.25]));
    ['#ef806e','#60bec5','#f4ca54','#91c980','#bea0dc'].forEach((c,i)=>box(world,[.22,.58,.28],c,[x[0]-.72+i*.36,.42,x[1]+.42]));
  });
  const stage=new THREE.Group();stage.position.set(0,.2,-3.2);world.add(stage);
  box(stage,[4.4,.18,2.2],'#c58a5a',[0,.18,0]);box(stage,[4.1,2.7,.18],'#8f5b43',[0,1.52,-.86]);
  box(stage,[1.2,1.45,.16],'#efb089',[-1.15,1.25,-.72]);box(stage,[1.2,1.45,.16],'#74beca',[1.15,1.25,-.72]);
  const tree=new THREE.Group();world.add(tree);tree.position.set(-4.2,.2,2.6);
  cylinder(tree,.22,.32,3.1,'#80543a',[0,1.55,0],14);
  sphere(tree,.95,'#65b96d',[0,3.25,0],[1,.78,1]);sphere(tree,.72,'#72c37a',[.65,3.35,.1],[1,.9,1]);
  const window=box(world,[2.2,1.8,.16],'#f6e7c7',[4.3,2.1,3.08]);box(world,[1.85,1.45,.18],'#71c7d9',[4.3,2.1,3.17]);
  const cloud=sphere(world,.42,'#ffffff',[4.3,2.65,3.3],[1.4,.7,.7]);
  const puppet=sphere(world,.28,'#ef9a55',[2.5,.65,-.2],[1,.9,1]);puppet.userData.interactive='títere';
  const book=sphere(world,.26,'#ef806e',[0,.68,.25],[1,.55,1]);book.userData.interactive='libro';
  const letter=label(world,'A', '#ffd05b',1.3);letter.position.set(2.7,3.2,-2.4);letter.userData.interactive='letra';
  const cushion=sphere(world,.55,'#bba0dc',[0,.42,1.35],[1,.45,1]);cushion.userData.interactive='cojín';
  const animated=[{object:cloud,base:2.65,speed:.18,phase:0,amount:.12},{object:letter,base:3.2,speed:.7,phase:1,amount:.12},{object:puppet,base:.65,speed:.9,phase:2,amount:.04}];
  return animated;
}

export function createWorld(container,api){
  return createWorldShell(container,{
    id:'lectura',icon:'📚',kicker:'MUNDO 1',title:'Biblioteca de cuentos',subtitle:'Una biblioteca mágica llena de historias, letras y personajes.',
    welcome:'Bienvenido a la biblioteca. Elige un libro o una actividad para comenzar.',
    activities,
    buildScene,
    objectHints:{libro:'Este libro guarda una historia para descubrir.',títere:'El títere quiere contarte una aventura.',letra:'Esta letra tiene un sonido especial.',cojín:'Este cojín es perfecto para escuchar cuentos.'}
  },api);
}
