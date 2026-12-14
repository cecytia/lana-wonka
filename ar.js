const VB="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
const $=s=>document.querySelector(s);const video=$('#cam'),cv=$('#ov'),ctx=cv.getContext('2d'),msg=$('#msg');
const cols=[['Rosa pastel','#ffb7c5'],['Fucsia','#e0708c'],['Blanco lechoso','#fff7f4'],['Negro glossy','#222222'],['Lila','#e0aaff'],['Menta','#c8e6c9'],['Dorado','#ffd700'],['Rojo cereza','#c0213f']];
let color=cols[0][1],fx='solido',hl=null,running=false,stream=null;
const sws=$('#sws');cols.forEach(([n,c],i)=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.setAttribute('aria-label','Color '+n);b.setAttribute('aria-pressed',i==0);b.onclick=()=>{color=c;sws.querySelectorAll('.sw').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')};sws.appendChild(b)});
document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{fx=b.dataset.fx;document.querySelectorAll('[data-fx]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
const TIP=[4,8,12,16,20],DIP=[3,7,11,15,19];
function nail(x,y,len,wid,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);
 ctx.beginPath();ctx.ellipse(0,0,len/2,wid/2,0,0,7);ctx.clip();
 ctx.fillStyle=color;ctx.globalAlpha=.88;ctx.fillRect(-len,-wid,len*2,wid*2);ctx.globalAlpha=1;
 if(fx==='french'){ctx.fillStyle='#fff';ctx.fillRect(len*.18,-wid,len,wid*2)}
 if(fx==='glitter'){for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#fff':'#ffe9a8';ctx.fillRect((Math.random()-.5)*len,(Math.random()-.5)*wid,2.2,2.2)}}
 const g=ctx.createLinearGradient(-len/2,-wid/2,len/2,wid/2);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(-len,-wid,len*2,wid*2);
 ctx.restore();
 if(fx==='gema'){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle='#fff';ctx.strokeStyle='#e0708c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-wid*.18);ctx.lineTo(wid*.14,0);ctx.lineTo(0,wid*.18);ctx.lineTo(-wid*.14,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
function draw(res){const w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);
 (res.landmarks||[]).forEach(lm=>{TIP.forEach((t,i)=>{const a=lm[DIP[i]],b=lm[t];
  const ax=(1-a.x)*w,ay=a.y*h,bx=(1-b.x)*w,by=b.y*h;const d=Math.hypot(bx-ax,by-ay);if(d<4)return;
  const cx=ax+(bx-ax)*.82,cy=ay+(by-ay)*.82;nail(cx,cy,d*1.05,d*.78,Math.atan2(by-ay,bx-ax))})})}
function loop(){if(!running)return;if(video.readyState>=2){if(cv.width!==video.videoWidth){cv.width=video.videoWidth;cv.height=video.videoHeight}
 try{draw(hl.detectForVideo(video,performance.now()))}catch(e){}}requestAnimationFrame(loop)}
$('#go').onclick=async()=>{const btn=$('#go');
 if(running){running=false;stream.getTracks().forEach(t=>t.stop());btn.textContent='Activar cámara';$('#snap').disabled=true;msg.style.display='flex';msg.textContent='Cámara apagada.';return}
 try{msg.style.display='flex';msg.textContent='Cargando el modelo de manos…';
  if(!hl){const {HandLandmarker,FilesetResolver}=await import(VB);const fs=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
   hl=await HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",delegate:"GPU"},runningMode:"VIDEO",numHands:2})}
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280}},audio:false});
  video.srcObject=stream;await video.play();running=true;msg.style.display='none';btn.textContent='Apagar cámara';$('#snap').disabled=false;loop()}
 catch(e){msg.style.display='flex';msg.textContent=(e&&e.name==='NotAllowedError')?'Necesitamos permiso de cámara para el probador. Puedes usar el estudio sin cámara en la página principal.':'No pudimos iniciar la cámara o el modelo en este dispositivo. Prueba el estudio sin cámara en la página principal.'}};
$('#snap').onclick=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.save();x.translate(c.width,0);x.scale(-1,1);x.drawImage(video,0,0);x.restore();x.drawImage(cv,0,0);const a=document.createElement('a');a.download='mis-unas-lana-wonka.png';a.href=c.toDataURL('image/png');a.click()};
