/* Lana Wonka · Bienvenida: animaciones, audio opcional y visor 3D con carga diferida.
   - Respeta prefers-reduced-motion y el botón "Reducir animaciones" (WCAG 2.3.3 / 2.2.2).
   - Ningún sonido se reproduce solo: los efectos empiezan desactivados (WCAG 1.4.2).
   - El visor 3D (model-viewer) solo se descarga cuando la sección es visible (W3C WSG). */
(function(){
'use strict';
var doc=document.documentElement;doc.classList.add('lw-js');
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function sinMovimiento(){return doc.classList.contains('a11y-motion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}

/* 1. Eslogan palabra por palabra (el texto completo queda para lectores de pantalla) */
var slogan=document.querySelector('.lw-slogan');
if(slogan&&!slogan.dataset.ok){slogan.dataset.ok=1;var txt=slogan.textContent.trim();slogan.setAttribute('aria-label',txt);
  slogan.innerHTML=txt.split(' ').map(function(w,i){return '<span class="w" aria-hidden="true" style="animation-delay:'+(0.25+i*0.18)+'s">'+w+'</span>'}).join(' ')}

/* 2. Aparición al hacer scroll */
var rev=document.querySelectorAll('.lw-reveal');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('lw-in');io.unobserve(e.target)}})},{threshold:.15});rev.forEach(function(r){io.observe(r)})}
else rev.forEach(function(r){r.classList.add('lw-in')});

/* 3. Audio: efectos de sonido generados con Web Audio API (sin archivos que descargar) */
var ctx=null,sonido=store('lw_sound')==='1';
var bt=document.getElementById('lwSoundBtn');
function pintarBoton(){if(!bt)return;bt.setAttribute('aria-pressed',sonido?'true':'false');bt.querySelector('.t').textContent=sonido?'Efectos de sonido: activados':'Efectos de sonido: desactivados';bt.querySelector('.i').textContent=sonido?'🔊':'🔈'}
function chime(){if(!sonido)return;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  var t=ctx.currentTime;[784,1047,1319].forEach(function(f,i){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.12,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.6);
  o.connect(g).connect(ctx.destination);o.start(t+i*.09);o.stop(t+i*.09+.65)})}catch(e){}}
if(bt){pintarBoton();bt.addEventListener('click',function(){sonido=!sonido;store('lw_sound',sonido?'1':'0');pintarBoton();chime()})}

/* 4. Lluvia de chispas (sprinkles) */
var cols=['#ffb7c5','#e0708c','#f2c46d','#8ecae6','#ffffff','#b5179e'];
function lluvia(x,y){chime();if(sinMovimiento())return;
  for(var i=0;i<26;i++){var s=document.createElement('span');s.className='lw-sprinkle';s.setAttribute('aria-hidden','true');
    var a=Math.random()*Math.PI*2,d=60+Math.random()*140;
    s.style.left=x+'px';s.style.top=y+'px';s.style.background=cols[i%cols.length];
    s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',(Math.sin(a)*d+90)+'px');s.style.setProperty('--rot',(Math.random()*720-360)+'deg');
    document.body.appendChild(s);setTimeout(function(n){n.remove()}.bind(null,s),1400)}}
document.querySelectorAll('[data-sprinkles]').forEach(function(el){el.addEventListener('click',function(e){var r=el.getBoundingClientRect();lluvia(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2)})});

/* 5. Video: no se reproduce solo; avisa con sonido de marca al terminar */
var v=document.getElementById('lwWelcomeVideo');
if(v){v.addEventListener('ended',function(){var r=v.getBoundingClientRect();lluvia(r.left+r.width/2,r.top+r.height/3)})}

/* 6. Visor 3D: carga diferida de model-viewer */
var box=document.getElementById('lwHelado3D');
if(box){var cargado=false;
  function fallo(){box.innerHTML='<div class="lw-3d-fallback"><img src="img/logo.webp" alt="" width="140" height="140" loading="lazy"><p>No pudimos cargar el visor 3D en este dispositivo.</p><a class="lw-btn ghost" href="ar-3d.html">Abrir el helado 3D</a></div>'}
  /* Sin servidor (archivo abierto con doble clic) el navegador bloquea el .glb:
     se dibuja el mismo helado con three.js, que no necesita descargar archivos. */
  function heladoLocal(){var mv=box.querySelector('model-viewer');if(mv)mv.remove();
    var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';s.onerror=fallo;
    s.onload=function(){try{var T=window.THREE,r=new T.WebGLRenderer({antialias:true,alpha:true});
      r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.domElement.setAttribute('role','img');
      r.domElement.setAttribute('aria-label','Modelo 3D del helado de Lana Wonka: cono de barquillo con helado rosa, gotas, chispas de colores y una cereza');
      r.domElement.style.cssText='width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y';box.insertBefore(r.domElement,box.firstChild);
      var sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,100);cam.position.set(0,.6,11);
      sc.add(new T.AmbientLight(0xffffff,.75));var l=new T.DirectionalLight(0xffffff,.8);l.position.set(4,6,5);sc.add(l);var l2=new T.DirectionalLight(0xffc8d4,.4);l2.position.set(-5,2,-4);sc.add(l2);
      function m(c,ro){return new T.MeshStandardMaterial({color:c,roughness:ro})}
      var g=new T.Group();sc.add(g);
      var cone=new T.Mesh(new T.ConeGeometry(1.3,3.2,40),m(0xd9a05b,.8));cone.rotation.x=Math.PI;cone.position.y=-1.4;g.add(cone);
      var rim=new T.Mesh(new T.TorusGeometry(1.3,.09,12,48),m(0xc48a45,.8));rim.rotation.x=Math.PI/2;rim.position.y=.2;g.add(rim);
      var sp=new T.Mesh(new T.SphereGeometry(1.55,48,32),m(0xf7a8b8,.45));sp.position.y=.9;g.add(sp);
      for(var i=0;i<7;i++){var a=i/7*Math.PI*2,h=.5+((i*37)%10)/14,d=new T.Mesh(new T.CylinderGeometry(.17,.17,h,16),m(0xf7a8b8,.45));d.position.set(Math.cos(a)*1.36,.35-h/2,Math.sin(a)*1.36);g.add(d);var e=new T.Mesh(new T.SphereGeometry(.17,16,12),m(0xf7a8b8,.45));e.position.set(d.position.x,.35-h,d.position.z);g.add(e)}
      var cs=[0xffffff,0xee8fa2,0xffd166,0x8ecae6,0xb5179e];
      for(i=0;i<30;i++){var th=Math.random()*Math.PI*2,ph=Math.random()*1.2,q=new T.Mesh(new T.BoxGeometry(.1,.1,.28),m(cs[i%5],.5));q.position.set(Math.sin(ph)*Math.cos(th)*1.57,.9+Math.cos(ph)*1.57,Math.sin(ph)*Math.sin(th)*1.57);q.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);g.add(q)}
      var ce=new T.Mesh(new T.SphereGeometry(.4,32,24),m(0xc2183a,.3));ce.position.y=2.55;g.add(ce);
      function aj(){var w=box.clientWidth,hh=box.clientHeight;r.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix()}aj();window.addEventListener('resize',aj);
      var cv=r.domElement,px=null,py=null,mov=0,libre=0;
      cv.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY;mov=0;cv.setPointerCapture(e.pointerId)});
      cv.addEventListener('pointermove',function(e){if(px===null)return;mov+=Math.abs(e.clientX-px)+Math.abs(e.clientY-py);g.rotation.y+=(e.clientX-px)*.01;g.rotation.x=Math.max(-.8,Math.min(.8,g.rotation.x+(e.clientY-py)*.01));px=e.clientX;py=e.clientY});
      cv.addEventListener('pointerup',function(e){if(mov<6)lluvia(e.clientX,e.clientY);px=null;libre=performance.now()});
      cv.addEventListener('wheel',function(e){e.preventDefault();cam.position.z=Math.max(6,Math.min(16,cam.position.z+e.deltaY*.01))},{passive:false});
      cv.tabIndex=0;cv.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')g.rotation.y-=.2;if(e.key==='ArrowRight')g.rotation.y+=.2;if(e.key==='Enter'||e.key===' '){e.preventDefault();var b=cv.getBoundingClientRect();lluvia(b.left+b.width/2,b.top+b.height/2)}});
      (function loop(t){if(px===null&&!sinMovimiento()&&t-libre>1500)g.rotation.y+=.008;r.render(sc,cam);requestAnimationFrame(loop)})(0);
    }catch(err){fallo()}};document.head.appendChild(s)}
  function cargar(){if(cargado)return;cargado=true;
    if(location.protocol==='file:'){heladoLocal();return}
    var mv=box.querySelector('model-viewer');if(!mv)return;
    if(sinMovimiento())mv.removeAttribute('auto-rotate');
    var s=document.createElement('script');s.type='module';s.src='https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
    s.onerror=fallo;document.head.appendChild(s);
    mv.addEventListener('error',fallo);
    mv.addEventListener('click',function(e){lluvia(e.clientX,e.clientY)})}
  if('IntersectionObserver' in window){var o3=new IntersectionObserver(function(es){if(es[0].isIntersecting){cargar();o3.disconnect()}},{rootMargin:'200px'});o3.observe(box)}else cargar()}
})();
