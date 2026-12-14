/* Lana Wonka · Recorrido virtual 360° con visor propio (Pannellum 2.5.6).
   - Zonas del salón, visita guiada, puntos interactivos y mini mapa.
   - Sin movimiento automático: la visita guiada solo empieza con el botón (WCAG 2.2.2).
   - Abierto con doble clic (file://) usa una copia local de la imagen para evitar el bloqueo del navegador. */
(function(){
'use strict';
var box=document.getElementById('lwTourBox');if(!box)return;
var $=function(s){return document.querySelector(s)};
function reduced(){return document.documentElement.classList.contains('a11y-motion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
var ZONES=[
 {id:'entrada',ic:'🚪',n:'Entrada',yaw:150,pitch:-4,hfov:95,t:'Bienvenida a Lana Wonka. Al entrar te recibe nuestro salón rosa, con luz natural y detalles de dulcería.',a:['contacto.html','Cómo llegar y horarios']},
 {id:'espera',ic:'📺',n:'Sala de espera y menú',yaw:95,pitch:4,hfov:80,t:'Mientras esperas puedes ver nuestro menú de servicios en la pared. Precios claros, sin sorpresas.',a:['precios.html','Ver precios']},
 {id:'unas',ic:'💅',n:'Estación de uñas',yaw:30,pitch:-20,hfov:72,t:'Nuestro servicio estrella: gelish, rubber, acrílico y nail art en sillas de corazón muy cómodas.',a:['probador-nail-art.html','Diseña tu uña en el probador']},
 {id:'neon',ic:'✨',n:'Arco de neón',yaw:2,pitch:0,hfov:55,t:'El arco iluminado con nuestros productos premium. El rincón favorito para la foto de tus uñas.',a:['#galeria','Ver trabajos reales']},
 {id:'tocador',ic:'🪞',n:'Tocador: cabello y maquillaje',yaw:-42,pitch:-4,hfov:60,t:'Espejo con luz para peinados, alisados de keratina y maquillaje.',a:['servicios.html','Servicios de cabello y maquillaje']},
 {id:'pestanas',ic:'👁️',n:'Pestañas y faciales',yaw:-68,pitch:-16,hfov:75,t:'Cama acolchada para pestañas 1x1, 3D y 4D, cejas y faciales. Relájate mientras trabajamos.',a:['servicios.html','Ver opciones de pestañas']},
 {id:'esmaltes',ic:'🎨',n:'Carrito de esmaltes',yaw:-132,pitch:-20,hfov:70,t:'Decenas de tonos, lámpara UV/LED y todo listo para tu diseño.',a:['probador-nail-art.html','Prueba colores']},
 {id:'vitrina',ic:'🛍️',n:'Vitrina de productos',yaw:-168,pitch:-8,hfov:70,t:'Productos de cuidado y accesorios que usamos en el salón.',a:['contacto.html','Pregunta por ellos']}
];
var viewer=null,cur=-1,tourOn=false,tourT=0,started=false;
var card=$('#lwTourCard'),hint=$('#lwTourHint'),guideBtn=$('#lwTourGuide'),live=$('#lwTourLive');
function say(m){if(live){live.textContent='';setTimeout(function(){live.textContent=m},50)}}
/* Tarjeta de zona */
function showCard(i,step){var z=ZONES[i];if(!card)return;card.hidden=false;
  card.innerHTML=(step?'<span class="step">Visita guiada · '+(i+1)+' de '+ZONES.length+'</span>':'')+'<h3>'+z.ic+' '+z.n+'</h3><p>'+z.t+'</p><a href="'+z.a[0]+'">'+z.a[1]+' →</a>'}
function markZone(i){cur=i;document.querySelectorAll('[data-zone]').forEach(function(b){b.setAttribute('aria-current',+b.dataset.zone===i?'true':'false')})}
function goZone(i,step){if(!viewer)return start(function(){goZone(i,step)});
  var z=ZONES[i],ms=reduced()?0:1600;markZone(i);showCard(i,step);
  viewer.lookAt(z.pitch,z.yaw,z.hfov,ms);say(z.n+'. '+z.t)}
/* Visita guiada */
function stopTour(msg){if(!tourOn)return;tourOn=false;clearTimeout(tourT);if(guideBtn){guideBtn.setAttribute('aria-pressed','false');guideBtn.querySelector('.t').textContent='Visita guiada';guideBtn.querySelector('[aria-hidden]').textContent='▶'}if(msg)say('Visita guiada en pausa')}
function nextStep(i){if(!tourOn)return;goZone(i,true);tourT=setTimeout(function(){if(i+1<ZONES.length)nextStep(i+1);else{stopTour();say('Fin de la visita guiada. ¡Te esperamos en Lana Wonka!')}},reduced()?6000:5200)}
function toggleTour(){if(tourOn){stopTour(true);return}
  var go=function(){tourOn=true;guideBtn.setAttribute('aria-pressed','true');guideBtn.querySelector('.t').textContent='Pausar visita';guideBtn.querySelector('[aria-hidden]').textContent='⏸';nextStep(cur>=0&&cur<ZONES.length-1?cur+1:0)};
  if(!viewer)start(go);else go()}
/* Puntos interactivos */
function hsTip(div,z){div.classList.add('lw-hs');div.innerHTML='<span aria-hidden="true">'+z.ic+'</span><span class="tip">'+z.n+'</span>'}
/* Mini mapa: el cono muestra hacia dónde estás mirando */
var cone=$('#lwMapCone');
function mapLoop(){if(viewer&&cone){cone.setAttribute('transform','rotate('+viewer.getYaw().toFixed(1)+' 100 100)')}requestAnimationFrame(mapLoop)}
/* Carga diferida del visor */
var CSS='https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6/pannellum.css',JS='https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6/pannellum.js';
function load(src,css){return new Promise(function(ok,ko){var e=document.createElement(css?'link':'script');if(css){e.rel='stylesheet';e.href=src}else e.src=src;e.onload=ok;e.onerror=ko;document.head.appendChild(e)})}
function panoSrc(){if(location.protocol!=='file:')return Promise.resolve('img/salon-360.webp');
  return load('assets/salon-360-local.js').then(function(){var b64=window.LW_PANO_B64,bin=atob(b64),u=new Uint8Array(bin.length);for(var k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);return URL.createObjectURL(new Blob([u],{type:'image/webp'}))})}
var waiting=[];
function fail(){var s=$('#lwTourStart');if(s){s.innerHTML='<p>No pudimos abrir el recorrido 360° en este dispositivo.</p><p>Puedes leer la descripción de cada zona aquí abajo.</p>';s.hidden=false}}
function start(cb){if(cb)waiting.push(cb);if(started)return;started=true;
  var st=$('#lwTourStart');if(st)st.innerHTML='<p>Cargando el salón…</p>';
  Promise.all([load(CSS,true),load(JS),panoSrc()]).then(function(r){
    if(!window.pannellum){fail();return}
    viewer=pannellum.viewer('lwPano',{type:'equirectangular',panorama:r[2],autoLoad:true,showControls:false,showZoomCtrl:false,showFullscreenCtrl:false,
      yaw:150,pitch:-4,hfov:95,minHfov:45,maxHfov:110,friction:.18,keyboardZoom:true,mouseZoom:true,draggable:true,compass:false,
      strings:{loadButtonLabel:'Toca para cargar el recorrido',loadingLabel:'Cargando…',bylineLabel:'por %s',noPanoramaError:'No se encontró la imagen panorámica.',fileAccessError:'No se pudo abrir el archivo %s.',malformedURLError:'La dirección de la imagen no es válida.',iOS8WebGLError:'Tu dispositivo no puede mostrar el 360°.',genericWebGLError:'Tu navegador no puede mostrar el 360°.',textureSizeError:'La imagen es demasiado grande para este dispositivo.',unknownError:'Ocurrió un error.',twoTouchActivate:'Usa dos dedos para mover el recorrido.',twoTouchXActivate:'Usa dos dedos para mover el recorrido.',twoTouchYActivate:'Usa dos dedos para mover el recorrido.',ctrlZoomActivate:'Usa Ctrl + rueda para acercar.'},
      hotSpots:ZONES.map(function(z,i){return{pitch:z.pitch+(z.id==='espera'?4:z.id==='entrada'?2:6),yaw:z.yaw,createTooltipFunc:hsTip,createTooltipArgs:z,clickHandlerFunc:function(){stopTour();goZone(i)}}})});
    viewer.on('load',function(){var s=$('#lwTourStart');if(s)s.hidden=true;var p=document.querySelector('#lwPano .pnlm-container')||$('#lwPano');
      var c=$('#lwPano');c.setAttribute('tabindex','0');markZone(0);showCard(0);
      waiting.splice(0).forEach(function(f){f()});mapLoop()});
    viewer.on('error',fail);
    ['mousedown','touchstart'].forEach(function(ev){viewer.on(ev,function(){if(hint)hint.classList.add('off');stopTour(true)})});
  }).catch(fail)}
/* Botones */
if(guideBtn)guideBtn.addEventListener('click',toggleTour);
var sb=$('#lwTourStartBtn');if(sb)sb.addEventListener('click',function(){start(function(){var p=$('#lwPano');p&&p.focus()})});
document.querySelectorAll('[data-zone]').forEach(function(b){b.addEventListener('click',function(){stopTour();goZone(+b.dataset.zone)})});
var zi=$('#lwZoomIn'),zo=$('#lwZoomOut'),fs=$('#lwFull');
if(zi)zi.addEventListener('click',function(){viewer&&viewer.setHfov(viewer.getHfov()-15)});
if(zo)zo.addEventListener('click',function(){viewer&&viewer.setHfov(viewer.getHfov()+15)});
function isFs(){return document.fullscreenElement===box||document.webkitFullscreenElement===box}
if(fs)fs.addEventListener('click',function(){try{if(isFs())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else(box.requestFullscreen||box.webkitRequestFullscreen).call(box)}catch(e){}});
['fullscreenchange','webkitfullscreenchange'].forEach(function(ev){document.addEventListener(ev,function(){if(fs){fs.setAttribute('aria-pressed',isFs());fs.setAttribute('aria-label',isFs()?'Salir de pantalla completa':'Pantalla completa')}setTimeout(function(){viewer&&viewer.resize()},120)})});
/* Teclas extra: 1–8 van a cada zona cuando el visor tiene el foco */
box.addEventListener('keydown',function(e){if(e.key>='1'&&e.key<='8'&&!e.ctrlKey){stopTour();goZone(+e.key-1);e.preventDefault()}});
/* Cargar cuando la sección se acerque a la pantalla */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){start();io.disconnect()}},{rootMargin:'300px'});io.observe(box)}else start();
})();
