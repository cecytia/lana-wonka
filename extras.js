/* Lana Wonka · extras: accesibilidad + asistente virtual (sin dependencias) */
(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)};
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* ---------- Accesibilidad ---------- */
var prefs={};try{prefs=JSON.parse(store('lw_a11y')||'{}')}catch(e){prefs={}}
function applyPrefs(){
  var h=document.documentElement;
  h.classList.toggle('a11y-big',prefs.size===1);h.classList.toggle('a11y-bigger',prefs.size===2);
  ['contrast','links','font','motion'].forEach(function(k){h.classList.toggle('a11y-'+k,!!prefs[k])});
  store('lw_a11y',JSON.stringify(prefs));
}
applyPrefs();
var skip=document.createElement('a');skip.href='#contenido';skip.className='skip-link';skip.textContent='Saltar al contenido principal';document.body.insertBefore(skip,document.body.firstChild);
function fab(id,cls,label,html){var b=document.createElement('button');b.id=id;b.type='button';b.className='lw-fab';b.setAttribute('aria-label',label);b.innerHTML=html;document.body.appendChild(b);return b}
var chatFab=fab('lwChatFab','','Abrir asistente virtual de Lana Wonka','<span aria-hidden="true">💬</span> Asistente');
var a11yFab=fab('lwA11yFab','','Abrir opciones de accesibilidad','<span aria-hidden="true">♿</span> Accesibilidad');
chatFab.setAttribute('aria-expanded','false');a11yFab.setAttribute('aria-expanded','false');
var ap=document.createElement('div');ap.id='lwA11yPanel';ap.className='lw-panel';ap.setAttribute('role','dialog');ap.setAttribute('aria-labelledby','lwA11yT');
ap.innerHTML='<h2 id="lwA11yT">Accesibilidad</h2>'+
'<div class="row"><button class="opt" id="szm" type="button" aria-label="Reducir tamaño del texto">A−</button><button class="opt" id="szp" type="button" aria-label="Aumentar tamaño del texto">A+</button></div>'+
'<button class="opt" data-k="contrast" aria-pressed="false" type="button">Alto contraste</button>'+
'<button class="opt" data-k="font" aria-pressed="false" type="button">Tipografía legible</button>'+
'<button class="opt" data-k="links" aria-pressed="false" type="button">Resaltar enlaces</button>'+
'<button class="opt" data-k="motion" aria-pressed="false" type="button">Reducir animaciones</button>'+
'<button class="opt" id="rst" type="button">Restablecer</button>';
document.body.appendChild(ap);
function syncA11y(){ap.querySelectorAll('[data-k]').forEach(function(b){b.setAttribute('aria-pressed',prefs[b.dataset.k]?'true':'false')})}
ap.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.k)prefs[b.dataset.k]=!prefs[b.dataset.k];
  if(b.id==='szp')prefs.size=Math.min(2,(prefs.size||0)+1);
  if(b.id==='szm')prefs.size=Math.max(0,(prefs.size||0)-1);
  if(b.id==='rst')prefs={};
  applyPrefs();syncA11y()});syncA11y();
/* ---------- Asistente virtual ---------- */
var cp=document.createElement('div');cp.id='lwChatPanel';cp.className='lw-panel';cp.setAttribute('role','dialog');cp.setAttribute('aria-labelledby','lwChatT');
cp.innerHTML='<div class="lw-chat-head"><span aria-hidden="true" style="font-size:24px">🍦</span><div><strong id="lwChatT">Asistente de Lana Wonka</strong><small>Respuestas automáticas · atención humana por WhatsApp</small></div><button type="button" id="lwChatX" aria-label="Cerrar asistente">×</button></div>'+
'<div id="lwLog" role="log" aria-live="polite" aria-label="Conversación con el asistente"></div>'+
'<div class="quick" id="lwQuick" aria-label="Respuestas rápidas"></div>'+
'<form class="lw-chat-form" id="lwForm"><label class="sr-only" for="lwIn">Escribe tu mensaje</label><input id="lwIn" autocomplete="off" placeholder="Escribe tu duda…" maxlength="200"><button type="submit">Enviar</button></form>';
document.body.appendChild(cp);
var WA='https://api.whatsapp.com/send?phone=525630926271&text=';
var KB=[
 {k:['horario','hora','abren','abierto','cierran','dias','dia'],a:'Atendemos de martes a sábado, de 11:00 a 19:00 h. Domingo y lunes descansamos.'},
 {k:['donde','ubicacion','direccion','ubicados','llegar','mapa','metrobus'],a:'Estamos en Av. Té, Bramadero, Ramos Millán, Iztacalco, CDMX (cerca de la estación Metrobús Iztacalco).'},
 {k:['precio','cuesta','costo','tarifa','cuanto','rubber','gelish','acrilico'],a:'Algunos precios base: Rubber $250 (un tono). El nail art, pestañas y alisados se cotizan según el diseño. Mira la sección Precios o usa el probador para cotizar tu diseño.'},
 {k:['anticipo','apartar','deposito','pago','transferencia'],a:'Para apartar tu cita pedimos un anticipo de $100, que se descuenta del total. Se paga por transferencia.'},
 {k:['cancelar','reembolso','politica','tolerancia','tarde','retraso','reprogramar'],a:'Tenemos 15 minutos de tolerancia. El anticipo no es reembolsable si cancelas con menos de 48 horas; con más tiempo puedes reprogramar.'},
 {k:['servicio','ofrecen','hacen','unas','pestanas','cejas','facial','maquillaje','trenza','peinado','alisado','depilacion','keratina'],a:'Ofrecemos uñas (nuestro servicio estrella), pestañas (clásica, efecto rímel, 3D y 4D), cejas, depilación, maquillaje, faciales, alisados de keratina, trenzas y peinados.'},
 {k:['probador','ar','realidad','camara','disenar'],a:'Puedes probar colores y piedras en tus uñas con la cámara en el <a href="ar-probador.html">Probador AR</a>, o diseñar en la sección <a href="#estudio-nailart">Nail Art</a>.'},
 {k:['3d','tres d','modelo','helado','qr'],a:'Mira nuestro helado en 3D y colócalo en tu espacio con realidad aumentada en <a href="ar-3d.html">Helado 3D</a>.'},
 {k:['artivive','poster','cartel','animado'],a:'Escanea nuestro póster con la app Artivive o abre la versión WebAR sin instalar nada: <a href="https://player.artivive.com/artworks/6b120290da91f80be6d8696a" target="_blank" rel="noopener">abrir WebAR</a>. Más info en <a href="artivive.html">Artivive</a>.'},
 {k:['accesibilidad','lector','contraste','letra','texto grande'],a:'Usa el botón ♿ Accesibilidad para agrandar el texto, activar alto contraste, tipografía legible o reducir animaciones.'},
 {k:['cita','agendar','reservar','reserva','turno','lugar','disponible'],a:'¡Con gusto! Para agendar, escríbenos por WhatsApp con tu servicio y fecha preferida.',wa:'Hola Lana Wonka, quisiera agendar una cita'},
 {k:['persona','humano','asesora','frida','whatsapp','hablar','llamar','telefono'],a:'Claro, te atiende una persona por WhatsApp: +52 56 3092 6271.',wa:'Hola Lana Wonka, necesito ayuda'},
 {k:['hola','buenas','buenos','hey','saludos'],a:'¡Hola! 💖 Soy el asistente de Lana Wonka. Pregúntame por horarios, precios, ubicación o cómo agendar.'},
 {k:['gracias','adios','bye'],a:'¡Gracias a ti! Más bonita, más tú ✨'}
];
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ')}
function answer(q){var n=' '+norm(q)+' ',best=null,sc=0;
  KB.forEach(function(e){var s=0;e.k.forEach(function(w){if(n.indexOf(w.length<=3?' '+w+' ':w)>-1)s++});if(s>sc){sc=s;best=e}});
  return best}
var log=$('#lwLog'),quick=$('#lwQuick'),inp=$('#lwIn');
function add(t,who,html){var d=document.createElement('div');d.className='msg '+who;if(html)d.innerHTML=t;else d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function reply(e){var wa=e&&e.wa;var t=e?e.a:'No estoy seguro de haber entendido 🙈. Prueba con horarios, precios, ubicación o agendar; o habla con una persona.';
  if(!e)wa='Hola Lana Wonka, tengo una duda';
  setTimeout(function(){add(t+(wa?'\n<a href="'+WA+encodeURIComponent(wa)+'" target="_blank" rel="noopener">Abrir WhatsApp</a>':''),'bot',true)},350)}
['Horarios','Ubicación','Precios','Servicios','Agendar cita','Probador AR','Hablar con una persona'].forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=function(){add(t,'me');reply(answer(t))};quick.appendChild(b)});
$('#lwForm').addEventListener('submit',function(ev){ev.preventDefault();var v=inp.value.trim();if(!v)return;add(v,'me');inp.value='';reply(answer(v))});
var greeted=false;
function toggle(panel,btn,other,otherBtn,force){var open=force===undefined?!panel.classList.contains('open'):force;
  if(open&&other){other.classList.remove('open');otherBtn.setAttribute('aria-expanded','false')}
  panel.classList.toggle('open',open);btn.setAttribute('aria-expanded',open);return open}
function openChat(f){var o=toggle(cp,chatFab,ap,a11yFab,f);if(o){if(!greeted){greeted=true;add('¡Hola! Soy el asistente virtual de Lana Wonka 🍦 Respondo dudas frecuentes; para cualquier otra cosa te paso con una persona.','bot')}inp.focus()}else chatFab.focus()}
chatFab.onclick=function(){openChat()};$('#lwChatX').onclick=function(){openChat(false)};
a11yFab.onclick=function(){var o=toggle(ap,a11yFab,cp,chatFab);if(o){var f=ap.querySelector('button');f&&f.focus()}};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(cp.classList.contains('open')){openChat(false)}if(ap.classList.contains('open')){toggle(ap,a11yFab,null,null,false);a11yFab.focus()}}});
document.querySelectorAll('.icon-btn').forEach(function(b){b.setAttribute('aria-label','Abrir asistente virtual');b.addEventListener('click',function(){openChat(true)})});
})();
