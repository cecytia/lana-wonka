/* =====================================================================
   Lana Wonka · Estudio Nail Art (probador de uñas)
   - Un solo dedo como base (vista de estudio), 6 formas, 4 largos y 6 tonos de piel.
   - Diseños con textura (French, ombré, mármol, animal print...) y
     acabados (gel, mate, perlado, chrome, ojo de gato, holo, glitter, jelly).
   - Decoraciones que se colocan, arrastran y borran (mouse, tacto o teclado).
   - Deshacer/rehacer, guardar diseños, descargar/compartir imagen,
     resumen accesible y cotización por WhatsApp.
   Sin dependencias. Accesible (WCAG 2.2 AA) y ligero (sin imágenes).
   ===================================================================== */
(function () {
'use strict';
var cv = document.getElementById('nstCanvas');
if (!cv || !cv.getContext || !window.DOMMatrix) { var fb = document.getElementById('nstNoCanvas'); if (fb) fb.hidden = false; return; }
var ctx = cv.getContext('2d');
var W = 600, H = 620, PI = Math.PI;
var hit = document.createElement('canvas').getContext('2d');
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return true; } catch (e) { return null; } }
function reduced() { return document.documentElement.classList.contains('a11y-motion') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

/* ---------------------------- Datos ---------------------------- */
var COLORS = [
 ['Rosa Fresa','#FFB7C5'],['Rosa Suave','#F7D6DC'],['Fucsia Lana','#E0708C'],['Frambuesa','#8E2F4C'],
 ['Blanco Crema','#FFF9F5'],['Blanco Lechoso','#FFFFFF'],['Nude Rosado','#F2C4B8'],['Beige Barquillo','#F2E2CE'],
 ['Caramelo','#C68B59'],['Chocolate','#5A3A31'],['Rojo Cereza','#C2183A'],['Coral','#FF7F6E'],
 ['Durazno','#FFC8A2'],['Vainilla','#FFE8A3'],['Verde Menta','#C8E6C9'],['Pistache','#A8C686'],
 ['Azul Cielo','#BDE0FE'],['Azul Bebé','#8EC5F2'],['Lila Pastel','#E0AAFF'],['Lavanda','#CDB4DB'],
 ['Morado Uva','#7B4FA0'],['Gris Perla','#D9D4D7'],['Negro Glossy','#222222'],['Dorado','#D4AF37'],['Plata','#C0C0C8'],['Rosa Chicle','#F7A8C4'],['Rosa Nude','#F4C3BB'],['Vino','#5A2A32'],['Gris Topo','#9A8F97']
];
var SKINS = [
 ['Muy claro',['#fdeadf','#f4d2bd','#dcae92']],['Claro',['#f6d6bd','#ecbf9f','#cf9874']],
 ['Medio',['#e8bb94','#d6a074','#b27a52']],['Moreno claro',['#cf9c72','#b97f55','#94603b']],
 ['Moreno',['#a8754f','#8f5d3b','#6c4127']],['Oscuro',['#7d5338','#634029','#452a19']]
];
var FINGERS = [ { n: 'tu uña', x: 0, y: 0, a: -4, l: 222, w: 58 } ];
var Z = 2.15, BASE_Y = 652; /* escala y posición del dedo en el lienzo */
var SHAPES = { almendra: 'Almendra', cuadrada: 'Cuadrada', squoval: 'Squoval', redonda: 'Redonda', coffin: 'Coffin / Ballerina', stiletto: 'Stiletto' };
var LENGTHS = ['Corta', 'Media', 'Larga', 'Extra larga'];
var EXT = [0.12, 0.4, 0.78, 1.18];
var PATTERNS = { solido: 'Sólido', french: 'French', ombre: 'Ombré / Baby boomer', aura: 'Aura', lunula: 'Media luna', marmol: 'Mármol', polka: 'Lunares', rayas: 'Rayas', cuadros: 'Cuadros vichy', leopardo: 'Animal print', corazones: 'Corazones', flores: 'Florecitas' };
var FINISHES = { brillante: 'Brillante (gel)', mate: 'Mate', perlado: 'Perlado', chrome: 'Chrome espejo', ojo: 'Ojo de gato', holo: 'Holográfico', glitter: 'Glitter', jelly: 'Jelly translúcido' };
var DECOS_PL = { diamante: 'diamantes', perla: 'perlas', corazon: 'corazones de cristal', estrella: 'estrellas doradas', aro: 'aros metálicos', mono: 'moños', flor: 'flores 3D', gota: 'gotas de cristal', dulce: 'dulces Wonka' };
var LEN_ADJ = ['cortas', 'medianas', 'largas', 'extra largas'];
var DECOS = { diamante: 'Diamante', perla: 'Perla', corazon: 'Corazón de cristal', estrella: 'Estrella dorada', aro: 'Aro metálico', mono: 'Moño', flor: 'Flor 3D', gota: 'Gota de cristal', dulce: 'Dulce Wonka' };
var SIZES = ['chica', 'mediana', 'grande'];
var SERVICES = { gelish: ['Gelish', 100], rubber: ['Rubber', 250], extension: ['Extensión de uñas', 300] };
var ANIM_FIN = { chrome: 1, ojo: 1, holo: 1, glitter: 1 };
var MAX_DECO = 14;

/* ---------------------------- Estado ---------------------------- */
function nail(c, c2, p, f) { return { color: c || '#FFB7C5', color2: c2 || '#FFF9F5', pattern: p || 'solido', finish: f || 'brillante', decor: [] }; }
function freshState() { return { shape: 'almendra', length: 2, skin: 1, nails: [nail()] }; }
var S = freshState();
var UI = { view: 'dedo', mode: 'colocar', scope: 'todas', sel: 0, deco: 'diamante', size: 1, service: 'rubber', selDeco: null };
var past = [], future = [];

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function valid(s) {
  return s && SHAPES[s.shape] && s.length >= 1 && s.length <= 4 && SKINS[s.skin] && Array.isArray(s.nails) && (s.nails.length === 5 && (s.nails = [s.nails[3]]), s.nails.length === 1) &&
    s.nails.every(function (n) { return n && /^#[0-9a-f]{6}$/i.test(n.color) && /^#[0-9a-f]{6}$/i.test(n.color2) && PATTERNS[n.pattern] && FINISHES[n.finish] && Array.isArray(n.decor); });
}
function commit() { past.push(JSON.stringify(S)); if (past.length > 80) past.shift(); future = []; syncHistory(); }
function undo() { if (!past.length) return; future.push(JSON.stringify(S)); S = JSON.parse(past.pop()); UI.selDeco = null; changed('Cambio deshecho'); }
function redo() { if (!future.length) return; past.push(JSON.stringify(S)); S = JSON.parse(future.pop()); UI.selDeco = null; changed('Cambio rehecho'); }
function targets() { return [0]; }
function scopeText() { return 'tu uña'; }

/* ---------------------------- Utilidades de color ---------------------------- */
function rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function hex(r) { return '#' + r.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
function rgba(h, a) { var x = rgb(h); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
function lum(h) { var x = rgb(h); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; }
function colorName(h) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][1].toLowerCase() === h.toLowerCase()) return COLORS[i][0].toLowerCase(); return 'color personalizado (' + h.toUpperCase() + ')'; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------------------- Geometría ---------------------------- */
function geo(i) {
  var f = FINGERS[i], nw = f.w * 0.74, bed = f.w * 0.9, ext = EXT[S.length - 1] * f.w;
  return { f: f, nw: nw, hw: nw / 2, bed: bed, ext: ext, H: bed + ext, cy: -f.l + f.w * 0.98 };
}
function nailPath(g) {
  var p = new Path2D(), hw = g.hw, nw = g.nw, Hh = g.H, r;
  p.moveTo(-hw, 0);
  p.quadraticCurveTo(0, nw * 0.24, hw, 0);
  switch (S.shape) {
    case 'cuadrada': r = nw * 0.07; p.lineTo(hw, -Hh + r); p.quadraticCurveTo(hw, -Hh, hw - r, -Hh); p.lineTo(-hw + r, -Hh); p.quadraticCurveTo(-hw, -Hh, -hw, -Hh + r); break;
    case 'squoval': r = nw * 0.3; p.lineTo(hw, -Hh + r); p.quadraticCurveTo(hw, -Hh, hw - r, -Hh); p.lineTo(-hw + r, -Hh); p.quadraticCurveTo(-hw, -Hh, -hw, -Hh + r); break;
    case 'redonda': p.lineTo(hw, -Hh + hw); p.arc(0, -Hh + hw, hw, 0, PI, true); break;
    case 'coffin': p.lineTo(hw, -Hh * 0.38); p.lineTo(hw * 0.5, -Hh + 1.5); p.quadraticCurveTo(hw * 0.48, -Hh, hw * 0.4, -Hh); p.lineTo(-hw * 0.4, -Hh); p.quadraticCurveTo(-hw * 0.48, -Hh, -hw * 0.5, -Hh + 1.5); break;
    case 'stiletto': p.lineTo(hw, -Hh * 0.42); p.quadraticCurveTo(hw * 0.72, -Hh * 0.86, 0, -Hh); p.quadraticCurveTo(-hw * 0.72, -Hh * 0.86, -hw, -Hh * 0.42); break;
    default: p.lineTo(hw, -Hh * 0.52); p.quadraticCurveTo(hw * 0.92, -Hh * 0.97, 0, -Hh); p.quadraticCurveTo(-hw * 0.92, -Hh * 0.97, -hw, -Hh * 0.52);
  }
  p.closePath();
  return p;
}
function fingerPath(f) {
  var p = new Path2D(), w = f.w;
  p.moveTo(-w / 2, 48); p.lineTo(-w / 2, -f.l + w / 2); p.arc(0, -f.l + w / 2, w / 2, PI, 0); p.lineTo(w / 2, 48); p.closePath();
  return p;
}
function fingerM(i) { var f = FINGERS[i]; return new DOMMatrix().translate(f.x, f.y).rotate(f.a); }
function nailM(i) { return fingerM(i).translate(0, geo(i).cy); }
function viewM() { return new DOMMatrix().translate(W / 2, BASE_Y).scale(Z); }
function zoom() { return Z; }

/* ---------------------------- Dibujo: fondo y mano ---------------------------- */
function drawBg(c) {
  /* Fondo de estudio: degradado rosa, luces bokeh, patrón barquillo y cojín de satín */
  var g = c.createRadialGradient(W * 0.5, H * 0.32, 30, W / 2, H / 2, W * 0.85);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#fff0f3'); g.addColorStop(1, '#f7cdd8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.strokeStyle = 'rgba(242,226,206,.45)'; c.lineWidth = 1;
  for (var k = -H; k < W; k += 34) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.stroke(); c.beginPath(); c.moveTo(k + H, 0); c.lineTo(k, H); c.stroke(); }
  c.restore();
  var R = rng(4242);
  for (var b = 0; b < 16; b++) {
    var x = R() * W, y = R() * H * 0.7, r = 10 + R() * 34, col = ['255,183,197', '255,255,255', '224,170,255', '255,232,163'][b % 4];
    var bg = c.createRadialGradient(x, y, 0, x, y, r); bg.addColorStop(0, 'rgba(' + col + ',.55)'); bg.addColorStop(0.7, 'rgba(' + col + ',.18)'); bg.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = bg; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill();
  }
  /* cojín de satín donde descansa el dedo */
  var cy = H - 70;
  c.save(); c.shadowColor = 'rgba(142,47,76,.18)'; c.shadowBlur = 30; c.shadowOffsetY = -6;
  var cg = c.createLinearGradient(0, cy - 60, 0, H); cg.addColorStop(0, '#fbd3dc'); cg.addColorStop(0.45, '#f7b8c7'); cg.addColorStop(1, '#ec9fb3');
  c.fillStyle = cg; c.beginPath(); c.moveTo(-20, H + 10); c.lineTo(-20, cy); c.bezierCurveTo(W * 0.25, cy - 70, W * 0.75, cy - 70, W + 20, cy); c.lineTo(W + 20, H + 10); c.closePath(); c.fill(); c.restore();
  c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2;
  [0.2, 0.55].forEach(function (k) { c.beginPath(); c.moveTo(-20, cy + 20 + k * 40); c.bezierCurveTo(W * 0.3, cy - 40 + k * 40, W * 0.7, cy - 20 + k * 50, W + 20, cy + 10 + k * 40); c.stroke(); });
  c.restore();
  /* sombra suave del dedo sobre el cojín */
  var sh = c.createRadialGradient(W / 2 + 14, cy - 18, 4, W / 2 + 14, cy - 18, 120); sh.addColorStop(0, 'rgba(120,40,60,.28)'); sh.addColorStop(1, 'rgba(120,40,60,0)');
  c.fillStyle = sh; c.beginPath(); c.ellipse(W / 2 + 14, cy - 18, 120, 34, 0, 0, 2 * PI); c.fill();
  /* firma de marca */
  c.save(); c.textAlign = 'right'; c.fillStyle = 'rgba(142,47,76,.45)'; c.font = 'italic 600 15px "Playfair Display", Georgia, serif'; c.fillText('Lana Wonka · Nail Studio', W - 18, 30); c.restore();
}
function drawFinger(c, i, sk) {
  var f = FINGERS[i], w = f.w, p = fingerPath(f);
  c.save(); c.translate(f.x, f.y); c.rotate(f.a * PI / 180);
  c.save(); c.shadowColor = 'rgba(110,60,40,.22)'; c.shadowBlur = 12; c.shadowOffsetY = 4; c.fillStyle = sk[1]; c.fill(p); c.restore();
  var g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, sk[2]); g.addColorStop(0.22, sk[1]); g.addColorStop(0.45, sk[0]); g.addColorStop(0.72, sk[1]); g.addColorStop(1, sk[2]);
  c.fillStyle = g; c.fill(p);
  var g2 = c.createLinearGradient(0, -f.l, 0, -f.l + w * 1.4); g2.addColorStop(0, rgba(sk[0], 0.55)); g2.addColorStop(1, rgba(sk[0], 0));
  c.fillStyle = g2; c.fill(p);
  c.strokeStyle = rgba(sk[2], 0.55); c.lineWidth = 1.4; c.lineCap = 'round';
  var cr = [0.4, 0.66];
  cr.forEach(function (k) { var y = -f.l * k; c.beginPath(); c.moveTo(-w * 0.22, y); c.quadraticCurveTo(0, y + w * 0.12, w * 0.22, y); c.stroke(); c.beginPath(); c.moveTo(-w * 0.12, y + 5); c.quadraticCurveTo(0, y + w * 0.1 + 5, w * 0.12, y + 5); c.stroke(); });
  var g3 = c.createRadialGradient(0, -f.l * 0.4, 2, 0, -f.l * 0.4, w * 0.4); g3.addColorStop(0, rgba(sk[2], 0.18)); g3.addColorStop(1, rgba(sk[2], 0));
  c.fillStyle = g3; c.fill(p);
  c.restore();
}
function drawHand(c) {
  var sk = SKINS[S.skin][1], f = FINGERS[0];
  drawFinger(c, 0, sk);
  /* textura de piel: poros y brillo suave */
  c.save(); c.translate(f.x, f.y); c.rotate(f.a * PI / 180); c.clip(fingerPath(f));
  var R = rng(77 + S.skin);
  for (var k = 0; k < 260; k++) { c.fillStyle = rgba(k % 3 ? sk[2] : '#ffffff', 0.09 + R() * 0.08); c.beginPath(); c.arc((R() - 0.5) * f.w, -R() * f.l, 0.35 + R() * 0.45, 0, 2 * PI); c.fill(); }
  var hl = c.createLinearGradient(-f.w / 2, 0, f.w / 2, 0); hl.addColorStop(0.18, 'rgba(255,255,255,0)'); hl.addColorStop(0.32, 'rgba(255,255,255,.22)'); hl.addColorStop(0.46, 'rgba(255,255,255,0)');
  c.fillStyle = hl; c.fillRect(-f.w / 2, -f.l, f.w, f.l + 50);
  c.restore();
}
function drawCuticle(c, g, sk) {
  /* cutícula y pliegues laterales para que la uña se vea integrada al dedo */
  var hw = g.hw, nw = g.nw;
  c.save(); c.lineCap = 'round';
  c.strokeStyle = rgba(mix(sk[1], '#e89a9a', 0.35), 0.9); c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-hw - 0.5, 0.5); c.quadraticCurveTo(0, nw * 0.26, hw + 0.5, 0.5); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(-hw * 0.8, -0.6); c.quadraticCurveTo(0, nw * 0.2, hw * 0.8, -0.6); c.stroke();
  c.strokeStyle = rgba(sk[2], 0.45); c.lineWidth = 1.4;
  [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(m * (hw + 1.2), 2); c.quadraticCurveTo(m * (hw + 2.2), -g.bed * 0.5, m * (hw + 0.6), -g.bed * 0.95); c.stroke(); });
  c.restore();
}

/* ---------------------------- Dibujo: diseños ---------------------------- */
function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.35); c.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.35, y - s * 0.95, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.35, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); c.closePath(); }
function star(c, x, y, R, r, n) { c.beginPath(); for (var k = 0; k < n * 2; k++) { var a = -PI / 2 + k * PI / n, d = k % 2 ? r : R; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); }
function paintPattern(c, n, g, R) {
  var hw = g.hw, nw = g.nw, Hh = g.H, x0 = -hw - 3, w0 = nw + 6, y0 = -Hh - 3, h0 = Hh + 6, k, x, y, s;
  var fill = function (col) { c.fillStyle = col; c.fillRect(x0, y0, w0, h0); };
  switch (n.pattern) {
    case 'french':
      fill(n.color2);
      var td = Math.max(g.ext, Hh * 0.2) + nw * 0.1;
      c.fillStyle = n.color; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w0, y0); c.lineTo(x0 + w0, -Hh + td); c.quadraticCurveTo(0, -Hh + td - nw * 0.5, x0, -Hh + td); c.closePath(); c.fill();
      break;
    case 'ombre':
      var og = c.createLinearGradient(0, 0, 0, -Hh); og.addColorStop(0, n.color2); og.addColorStop(0.25, n.color2); og.addColorStop(0.85, n.color); og.addColorStop(1, n.color);
      fill(og); break;
    case 'aura':
      var ag = c.createRadialGradient(0, -Hh * 0.45, 1, 0, -Hh * 0.45, Math.max(nw * 0.7, Hh * 0.5)); ag.addColorStop(0, n.color2); ag.addColorStop(0.35, n.color2); ag.addColorStop(1, n.color);
      fill(ag); break;
    case 'lunula':
      fill(n.color); c.fillStyle = n.color2; c.beginPath(); c.ellipse(0, 0, hw * 0.72, nw * 0.4, 0, PI, 2 * PI); c.fill(); break;
    case 'marmol':
      fill(n.color); c.lineCap = 'round';
      for (k = 0; k < 7; k++) {
        x = x0 + R() * w0; y = 0;
        c.strokeStyle = rgba(n.color2, 0.25 + R() * 0.45); c.lineWidth = 0.6 + R() * 2.2;
        c.beginPath(); c.moveTo(x, y);
        c.bezierCurveTo(x + (R() - 0.5) * nw, -Hh * 0.35, x + (R() - 0.5) * nw * 1.2, -Hh * 0.7, x + (R() - 0.5) * nw, -Hh - 4); c.stroke();
      }
      c.strokeStyle = 'rgba(201,164,76,.75)'; c.lineWidth = 0.8; c.beginPath(); x = x0 + R() * w0; c.moveTo(x, 2); c.bezierCurveTo(x + nw * 0.4, -Hh * 0.4, x - nw * 0.4, -Hh * 0.6, x + (R() - 0.5) * nw, -Hh - 4); c.stroke();
      break;
    case 'polka':
      fill(n.color); c.fillStyle = n.color2; s = nw * 0.075;
      for (y = -4, k = 0; y > -Hh - 10; y -= nw * 0.24, k++) for (x = -hw + (k % 2 ? nw * 0.14 : 0); x < hw + 6; x += nw * 0.28) { c.beginPath(); c.arc(x, y, s, 0, 2 * PI); c.fill(); }
      break;
    case 'rayas':
      fill(n.color); c.save(); c.rotate(-PI / 5); c.fillStyle = n.color2;
      for (x = -Hh * 1.5; x < Hh * 1.5; x += nw * 0.27) c.fillRect(x, -Hh * 2, nw * 0.09, Hh * 4);
      c.restore(); break;
    case 'cuadros':
      fill(n.color); c.fillStyle = rgba(n.color2, 0.5); s = nw * 0.16;
      for (x = -hw; x < hw + s; x += s * 2) c.fillRect(x, y0, s, h0);
      for (y = 0; y > -Hh - s; y -= s * 2) c.fillRect(x0, y - s, w0, s);
      break;
    case 'leopardo':
      fill(n.color);
      for (k = 0; k < Math.round(Hh * nw / 160); k++) {
        x = -hw + R() * nw; y = -R() * Hh; s = nw * (0.07 + R() * 0.06);
        c.fillStyle = rgba(mix(n.color, n.color2, 0.45), 0.55); c.beginPath(); c.ellipse(x, y, s, s * 0.8, R() * PI, 0, 2 * PI); c.fill();
        c.strokeStyle = n.color2; c.lineWidth = nw * 0.04; c.lineCap = 'round';
        for (var a = R() * 2 * PI, j = 0; j < 3; j++, a += 2.1) { c.beginPath(); c.ellipse(x, y, s * 1.15, s * 0.95, 0, a, a + 0.9 + R() * 0.6); c.stroke(); }
      }
      break;
    case 'corazones':
      fill(n.color); c.fillStyle = n.color2;
      for (k = 0; k < Math.round(Hh * nw / 260) + 2; k++) { c.save(); c.translate(-hw + R() * nw, -R() * Hh * 0.95); c.rotate((R() - 0.5) * 0.8); heart(c, 0, 0, nw * (0.09 + R() * 0.05)); c.fill(); c.restore(); }
      break;
    case 'flores':
      fill(n.color);
      for (k = 0; k < Math.round(Hh * nw / 300) + 2; k++) {
        x = -hw + R() * nw; y = -nw * 0.15 - R() * (Hh - nw * 0.2); s = nw * (0.055 + R() * 0.03);
        c.fillStyle = n.color2; for (j = 0; j < 5; j++) { var b = j * 2 * PI / 5 + R(); c.beginPath(); c.arc(x + Math.cos(b) * s, y + Math.sin(b) * s, s * 0.78, 0, 2 * PI); c.fill(); }
        c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x, y, s * 0.55, 0, 2 * PI); c.fill();
      }
      break;
    default: fill(n.color);
  }
}
function paintFinish(c, n, g, R, t) {
  var hw = g.hw, nw = g.nw, Hh = g.H, k, x0 = -hw - 3, w0 = nw + 6, y0 = -Hh - 3, h0 = Hh + 6, anim = !reduced(), gr;
  var all = function (style, op) { c.save(); if (op) c.globalCompositeOperation = op; c.fillStyle = style; c.fillRect(x0, y0, w0, h0); c.restore(); };
  switch (n.finish) {
    case 'mate':
      all('rgba(255,255,255,.08)');
      c.fillStyle = 'rgba(0,0,0,.05)'; for (k = 0; k < 160; k++) c.fillRect(-hw + R() * nw, -R() * Hh, 1, 1);
      break;
    case 'perlado':
      gr = c.createLinearGradient(-hw, -Hh, hw, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,.5)'); gr.addColorStop(0.6, 'rgba(255,225,240,.25)'); gr.addColorStop(1, 'rgba(200,225,255,.15)');
      all(gr); break;
    case 'chrome':
      var ph = anim ? Math.sin(t / 1600) * 0.08 : 0;
      gr = c.createLinearGradient(-hw, -Hh, hw, 0);
      gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(0.2 + ph, 'rgba(40,30,40,.35)'); gr.addColorStop(0.42 + ph, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6 + ph, 'rgba(60,40,60,.3)'); gr.addColorStop(0.82 + ph, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(40,30,40,.3)');
      all(gr, 'overlay');
      gr = c.createLinearGradient(-hw, 0, hw, 0); gr.addColorStop(0.3, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.35)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)');
      all(gr); break;
    case 'ojo':
      all('rgba(25,10,30,.55)', 'multiply');
      var pos = 0.5 + (anim ? Math.sin(t / 1300) * 0.16 : 0);
      gr = c.createLinearGradient(-hw * 1.2, -Hh, hw * 1.2, 0);
      gr.addColorStop(Math.max(0, pos - 0.22), 'rgba(255,255,255,0)'); gr.addColorStop(pos, rgba(mix(n.color, '#ffffff', 0.55), 0.95)); gr.addColorStop(Math.min(1, pos + 0.22), 'rgba(255,255,255,0)');
      all(gr, 'screen');
      c.fillStyle = 'rgba(255,255,255,.35)'; for (k = 0; k < 90; k++) c.fillRect(-hw + R() * nw, -R() * Hh, 0.8, 0.8);
      break;
    case 'holo':
      var sh = anim ? (t / 5000) % 1 : 0, cols = ['rgba(255,120,200,.42)', 'rgba(120,200,255,.42)', 'rgba(170,255,200,.42)', 'rgba(255,240,150,.42)', 'rgba(200,150,255,.42)'];
      gr = c.createLinearGradient(-hw - nw * sh, -Hh, hw + nw * (1 - sh), 0);
      for (k = 0; k <= 10; k++) gr.addColorStop(k / 10, cols[k % 5]);
      all(gr, 'screen');
      sparkles(c, g, R, t, 18, '#ffffff', anim);
      break;
    case 'glitter':
      var cnt = Math.round(nw * Hh / 14), pal = ['#ffffff', mix(n.color, '#ffffff', 0.55), '#f6d365', '#e8e8f0', mix(n.color, '#000000', 0.15), '#ffc2d1'];
      for (k = 0; k < cnt; k++) {
        var px = -hw + R() * nw, py = -R() * Hh, ps = 0.5 + R() * 1.6, phs = R() * 6.28;
        c.globalAlpha = anim ? 0.45 + 0.55 * Math.abs(Math.sin(t / 320 + phs)) : 0.85;
        c.fillStyle = pal[k % pal.length];
        c.save(); c.translate(px, py); c.rotate(phs); c.fillRect(-ps / 2, -ps / 2, ps, ps); c.restore();
      }
      c.globalAlpha = 1;
      sparkles(c, g, R, t, 6, '#ffffff', anim);
      break;
  }
}
function sparkles(c, g, R, t, n, col, anim) {
  for (var k = 0; k < n; k++) {
    var x = -g.hw * 0.8 + R() * g.nw * 0.8, y = -g.H * 0.1 - R() * g.H * 0.85, ph = R() * 6.28, a = anim ? Math.max(0, Math.sin(t / 420 + ph)) : 0.6, s = 1.5 + R() * 2.5;
    if (a < 0.05) continue;
    c.globalAlpha = a; c.fillStyle = col; star(c, x, y, s * a + 1, 0.5, 4); c.fill();
  }
  c.globalAlpha = 1;
}
function paintShading(c, n, g) {
  var hw = g.hw, nw = g.nw, Hh = g.H, gr;
  gr = c.createLinearGradient(-hw, 0, hw, 0);
  gr.addColorStop(0, 'rgba(60,20,30,.28)'); gr.addColorStop(0.2, 'rgba(60,20,30,0)'); gr.addColorStop(0.8, 'rgba(60,20,30,0)'); gr.addColorStop(1, 'rgba(60,20,30,.3)');
  c.fillStyle = gr; c.fillRect(-hw - 3, -Hh - 3, nw + 6, Hh + 6);
  gr = c.createLinearGradient(0, nw * 0.2, 0, -nw * 0.3); gr.addColorStop(0, 'rgba(90,40,40,.35)'); gr.addColorStop(1, 'rgba(90,40,40,0)');
  c.fillStyle = gr; c.fillRect(-hw - 3, -nw * 0.3, nw + 6, nw * 0.6);
  if (n.finish !== 'mate') {
    gr = c.createLinearGradient(-hw * 0.7, 0, -hw * 0.15, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (n.finish === 'jelly' ? 0.75 : 0.55) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(-hw * 0.42, -Hh * 0.5, hw * 0.2, Hh * 0.36, -0.05, 0, 2 * PI); c.fill();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-hw * 0.38, -Hh * 0.86, hw * 0.07, Hh * 0.04, 0, 0, 2 * PI); c.fill();
    gr = c.createLinearGradient(0, -Hh, 0, -Hh * 0.6); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(-hw - 3, -Hh - 3, nw + 6, Hh * 0.45);
  }
}

/* ---------------------------- Dibujo: decoraciones ---------------------------- */
function drawDeco(c, d, x, y, s, t) {
  var g, k, anim = !reduced();
  c.save(); c.translate(x, y); c.rotate((d.r || 0) * PI / 180);
  c.shadowColor = 'rgba(60,20,30,.4)'; c.shadowBlur = s * 0.22; c.shadowOffsetY = s * 0.09;
  switch (d.t) {
    case 'perla':
      g = c.createRadialGradient(-s * 0.15, -s * 0.18, s * 0.04, 0, 0, s * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f6eef0'); g.addColorStop(1, '#cdb8bf');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.45, 0, 2 * PI); c.fill(); c.shadowColor = 'transparent';
      g = c.createLinearGradient(-s * 0.4, s * 0.4, s * 0.4, -s * 0.4); g.addColorStop(0, 'rgba(255,183,197,.3)'); g.addColorStop(1, 'rgba(180,215,255,.25)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.45, 0, 2 * PI); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(-s * 0.15, -s * 0.17, s * 0.09, s * 0.06, -0.6, 0, 2 * PI); c.fill();
      break;
    case 'corazon':
      g = c.createLinearGradient(0, -s * 0.5, 0, s * 0.4); g.addColorStop(0, '#ffd3de'); g.addColorStop(0.5, '#ff8fab'); g.addColorStop(1, '#d8456d');
      c.fillStyle = g; heart(c, 0, 0, s * 0.62); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = s * 0.04; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-s * 0.18, -s * 0.2, s * 0.08, s * 0.05, -0.7, 0, 2 * PI); c.fill();
      break;
    case 'estrella':
      g = c.createRadialGradient(-s * 0.1, -s * 0.15, 1, 0, 0, s * 0.55); g.addColorStop(0, '#fff8d0'); g.addColorStop(0.5, '#f0c74a'); g.addColorStop(1, '#b8891f');
      c.fillStyle = g; star(c, 0, 0, s * 0.52, s * 0.23, 5); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = '#9a7015'; c.lineWidth = s * 0.03; c.stroke();
      break;
    case 'aro':
      g = c.createLinearGradient(-s * 0.4, -s * 0.4, s * 0.4, s * 0.4); g.addColorStop(0, '#fff3b8'); g.addColorStop(0.5, '#d4af37'); g.addColorStop(1, '#8f6d14');
      c.strokeStyle = g; c.lineWidth = s * 0.15; c.beginPath(); c.arc(0, 0, s * 0.34, 0, 2 * PI); c.stroke(); c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = s * 0.04; c.beginPath(); c.arc(0, 0, s * 0.36, PI * 1.05, PI * 1.45); c.stroke();
      break;
    case 'mono':
      c.fillStyle = '#ff9fb5';
      [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(m * s * 0.25, -s * 0.38, m * s * 0.62, -s * 0.28, m * s * 0.56, 0); c.bezierCurveTo(m * s * 0.62, s * 0.26, m * s * 0.25, s * 0.34, 0, 0); c.fill(); });
      c.shadowColor = 'transparent'; c.fillStyle = '#e0708c';
      [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(m * s * 0.05, s * 0.05); c.lineTo(m * s * 0.28, s * 0.5); c.lineTo(m * s * 0.12, s * 0.44); c.lineTo(m * s * 0.02, s * 0.12); c.fill(); });
      c.fillStyle = 'rgba(142,47,76,.35)'; [-1, 1].forEach(function (m) { c.beginPath(); c.ellipse(m * s * 0.3, 0, s * 0.1, s * 0.16, 0, 0, 2 * PI); c.fill(); });
      c.fillStyle = '#ffc2d1'; c.beginPath(); c.arc(0, 0, s * 0.11, 0, 2 * PI); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * 0.35, -s * 0.1, s * 0.07, s * 0.04, -0.5, 0, 2 * PI); c.fill();
      break;
    case 'flor':
      for (k = 0; k < 5; k++) {
        c.save(); c.rotate(k * 2 * PI / 5);
        g = c.createLinearGradient(0, 0, 0, -s * 0.5); g.addColorStop(0, '#ffc2d1'); g.addColorStop(1, '#ffffff');
        c.fillStyle = g; c.beginPath(); c.ellipse(0, -s * 0.24, s * 0.15, s * 0.25, 0, 0, 2 * PI); c.fill(); c.restore();
      }
      c.shadowColor = 'transparent';
      g = c.createRadialGradient(-s * 0.03, -s * 0.03, 1, 0, 0, s * 0.13); g.addColorStop(0, '#fff6c2'); g.addColorStop(1, '#e8b13a');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.12, 0, 2 * PI); c.fill();
      break;
    case 'gota':
      c.beginPath(); c.moveTo(0, -s * 0.55); c.bezierCurveTo(s * 0.4, -s * 0.08, s * 0.4, s * 0.45, 0, s * 0.45); c.bezierCurveTo(-s * 0.4, s * 0.45, -s * 0.4, -s * 0.08, 0, -s * 0.55); c.closePath();
      g = c.createLinearGradient(-s * 0.3, -s * 0.5, s * 0.3, s * 0.45); g.addColorStop(0, '#fff0f4'); g.addColorStop(0.5, '#ffa8bf'); g.addColorStop(1, '#e0708c');
      c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = s * 0.025;
      c.beginPath(); c.moveTo(0, -s * 0.5); c.lineTo(0, s * 0.42); c.moveTo(-s * 0.28, s * 0.12); c.lineTo(s * 0.28, s * 0.12); c.stroke();
      glint(c, -s * 0.12, -s * 0.12, s * 0.22, t, anim, x + y);
      break;
    case 'dulce':
      c.fillStyle = '#e0708c';
      [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(m * s * 0.26, 0); c.lineTo(m * s * 0.56, -s * 0.22); c.lineTo(m * s * 0.5, 0); c.lineTo(m * s * 0.56, s * 0.22); c.closePath(); c.fill(); });
      c.beginPath(); c.ellipse(0, 0, s * 0.32, s * 0.22, 0, 0, 2 * PI); g = c.createLinearGradient(0, -s * 0.22, 0, s * 0.22); g.addColorStop(0, '#ffd3de'); g.addColorStop(1, '#ff8fab'); c.fillStyle = g; c.fill();
      c.shadowColor = 'transparent'; c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)';
      for (k = -3; k <= 3; k++) { c.save(); c.translate(k * s * 0.13, 0); c.rotate(0.6); c.fillRect(-s * 0.025, -s * 0.4, s * 0.05, s * 0.8); c.restore(); }
      c.restore();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * 0.12, -s * 0.1, s * 0.08, s * 0.04, -0.3, 0, 2 * PI); c.fill();
      break;
    default: /* diamante */
      var R8 = s * 0.46, pts = [];
      for (k = 0; k < 8; k++) pts.push([Math.cos(-PI / 2 + k * PI / 4 + PI / 8) * R8, Math.sin(-PI / 2 + k * PI / 4 + PI / 8) * R8]);
      c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
      g = c.createRadialGradient(-s * 0.1, -s * 0.12, 1, 0, 0, R8); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#d8f3ff'); g.addColorStop(1, '#86cbe6');
      c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
      for (k = 0; k < 8; k++) { var p1 = pts[k], p2 = pts[(k + 1) % 8]; c.beginPath(); c.moveTo(0, 0); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.closePath(); c.fillStyle = k % 2 ? 'rgba(255,255,255,.28)' : 'rgba(60,130,170,.16)'; c.fill(); }
      c.beginPath(); for (k = 0; k < 8; k++) { var q = pts[k]; if (k) c.lineTo(q[0] * 0.5, q[1] * 0.5); else c.moveTo(q[0] * 0.5, q[1] * 0.5); } c.closePath();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = s * 0.025; c.stroke();
      c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.strokeStyle = 'rgba(80,150,190,.55)'; c.stroke();
      glint(c, -s * 0.16, -s * 0.16, s * 0.28, t, anim, x * 3 + y);
  }
  c.restore();
}
function glint(c, x, y, s, t, anim, seed) {
  var a = anim ? Math.max(0, Math.sin(t / 380 + seed)) : 0.7; if (a < 0.05) return;
  c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; star(c, x, y, s * (0.5 + a * 0.5), s * 0.08, 4); c.fill(); c.restore();
}
function decoSize(g, d) { return g.nw * [0.22, 0.3, 0.4][d.s == null ? 1 : d.s]; }

/* ---------------------------- Uña completa ---------------------------- */
function drawNail(c, i, t, opt) {
  var g = geo(i), n = S.nails[i], p = nailPath(g), sk = SKINS[S.skin][1];
  var seed = i * 7919 + S.length * 131 + Object.keys(SHAPES).indexOf(S.shape) * 17;
  c.save(); c.translate(g.f.x, g.f.y); c.rotate(g.f.a * PI / 180); c.translate(0, g.cy);
  c.save(); c.shadowColor = 'rgba(90,40,40,.3)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = mix(sk[1], '#f2a7a2', 0.4); c.fill(p); c.restore();
  c.save(); c.clip(p);
  c.fillStyle = mix(sk[1], '#f2a7a2', 0.45); c.fillRect(-g.hw - 3, -g.bed, g.nw + 6, g.bed + 4);
  c.fillStyle = '#fbf1ea'; c.fillRect(-g.hw - 3, -g.H - 3, g.nw + 6, g.H - g.bed + 3);
  if (n.finish === 'jelly') c.globalAlpha = 0.62;
  paintPattern(c, n, g, rng(seed + Object.keys(PATTERNS).indexOf(n.pattern) * 3));
  c.globalAlpha = 1;
  paintFinish(c, n, g, rng(seed + 99), t);
  paintShading(c, n, g);
  c.restore();
  c.lineWidth = 0.9; c.strokeStyle = 'rgba(90,40,50,.3)'; c.stroke(p);
  drawCuticle(c, g, sk);
  if (!opt.clean && UI.scope === 'una' && UI.sel === i) {
    c.save(); c.lineWidth = 2.4 / zoom(); c.setLineDash([6 / zoom(), 4 / zoom()]); c.strokeStyle = '#8e2f4c';
    c.translate(0, -g.H / 2); c.scale(1.12, 1.07); c.translate(0, g.H / 2); c.stroke(p); c.restore();
  }
  n.decor.forEach(function (d, k) {
    var s = decoSize(g, d), x = d.u * g.nw, y = -d.v * g.H;
    drawDeco(c, d, x, y, s, t);
    if (!opt.clean && UI.selDeco && UI.selDeco.n === i && UI.selDeco.k === k) {
      c.save(); c.lineWidth = 2 / zoom(); c.setLineDash([4 / zoom(), 3 / zoom()]); c.strokeStyle = '#8e2f4c';
      c.beginPath(); c.arc(x, y, s * 0.68, 0, 2 * PI); c.stroke(); c.restore();
    }
  });
  c.restore();
}

/* ---------------------------- Render ---------------------------- */
function render(t, o) {
  o = o || {};
  var c = o.ctx || ctx, sc = o.scale || (cv.width / W);
  var base = new DOMMatrix().scale(sc, sc);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(base); drawBg(c);
  c.setTransform(o.clean ? base : base.multiply(viewM()));
  drawHand(c);
  for (var i = 0; i < S.nails.length; i++) drawNail(c, i, t || 0, o);
  c.setTransform(1, 0, 0, 1, 0, 0);
}
var raf = 0, visible = true;
function needsAnim() {
  if (reduced() || document.hidden || !visible) return false;
  return S.nails.some(function (n) { return ANIM_FIN[n.finish] || n.decor.some(function (d) { return d.t === 'diamante' || d.t === 'gota'; }); });
}
function tick(t) { raf = 0; render(t); if (needsAnim()) raf = requestAnimationFrame(tick); }
function draw() { if (!raf) raf = requestAnimationFrame(tick); }
function resize() {
  var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!r.width) return;
  var w = Math.round(r.width * dpr), h = Math.round(r.width * H / W * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  render(performance.now());
}

/* ---------------------------- Interacción con el lienzo ---------------------------- */
function toWorld(e) {
  var r = cv.getBoundingClientRect();
  var p = new DOMPoint((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
  return viewM().inverse().transformPoint(p);
}
function pick(wp) {
  var order = [0];
  for (var a = 0; a < order.length; a++) {
    var i = order[a], g = geo(i), lp = nailM(i).inverse().transformPoint(wp), n = S.nails[i];
    for (var k = n.decor.length - 1; k >= 0; k--) {
      var d = n.decor[k], s = decoSize(g, d);
      if (Math.hypot(lp.x - d.u * g.nw, lp.y + d.v * g.H) < s * 0.62) return { type: 'deco', n: i, k: k, lp: lp };
    }
    if (hit.isPointInPath(nailPath(g), lp.x, lp.y)) return { type: 'nail', n: i, lp: lp };
  }
  for (a = 0; a < order.length; a++) {
    i = order[a]; var fp = fingerM(i).inverse().transformPoint(wp);
    if (hit.isPointInPath(fingerPath(FINGERS[i]), fp.x, fp.y)) return { type: 'finger', n: i };
  }
  return null;
}
function addDeco(i, u, v) {
  var list = [i];
  if (list.indexOf(i) < 0) list.push(i);
  var full = list.filter(function (j) { return S.nails[j].decor.length >= MAX_DECO; });
  if (full.length) { say('Esa uña ya tiene ' + MAX_DECO + ' decoraciones, el máximo. Borra alguna para agregar más.'); return; }
  commit();
  list.forEach(function (j) {
    var g = geo(j), vv = Math.min(v, 0.95);
    if (!hit.isPointInPath(nailPath(g), u * g.nw, -vv * g.H)) { u = 0; vv = 0.5; }
    S.nails[j].decor.push({ t: UI.deco, u: +u.toFixed(3), v: +vv.toFixed(3), s: UI.size, r: 0 });
  });
  UI.sel = i; UI.selDeco = { n: i, k: S.nails[i].decor.length - 1 };
  changed(DECOS[UI.deco] + ' ' + SIZES[UI.size] + ' colocado en ' + 'tu uña');
}
var drag = null;
cv.addEventListener('pointerdown', function (e) {
  if (e.button > 0) return;
  var h = pick(toWorld(e));
  if (!h) { if (UI.selDeco) { UI.selDeco = null; draw(); } return; }
  if (h.type === 'deco') {
    UI.sel = h.n; UI.selDeco = { n: h.n, k: h.k };
    drag = { n: h.n, k: h.k, moved: false, before: JSON.stringify(S) };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault(); syncNailBtns(); draw(); return;
  }
  if (h.type === 'finger' || UI.mode === 'mover') { selectNail(h.n); return; }
  var g = geo(h.n); UI.sel = h.n;
  addDeco(h.n, h.lp.x / g.nw, -h.lp.y / g.H);
});
cv.addEventListener('pointermove', function (e) {
  if (drag) {
    var g = geo(drag.n), lp = nailM(drag.n).inverse().transformPoint(toWorld(e));
    if (hit.isPointInPath(nailPath(g), lp.x, lp.y)) {
      var d = S.nails[drag.n].decor[drag.k]; d.u = +(lp.x / g.nw).toFixed(3); d.v = +(-lp.y / g.H).toFixed(3); drag.moved = true; draw();
    }
    return;
  }
  if (e.pointerType !== 'mouse') return;
  var h = pick(toWorld(e));
  cv.style.cursor = !h ? 'default' : h.type === 'deco' ? 'grab' : h.type === 'nail' && UI.mode === 'colocar' ? 'copy' : 'pointer';
});
function endDrag() {
  if (!drag) return;
  if (drag.moved) { past.push(drag.before); future = []; syncHistory(); changed('Decoración movida', true); }
  drag = null;
}
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('dblclick', function (e) { var h = pick(toWorld(e)); if (h && h.type === 'deco') { UI.selDeco = { n: h.n, k: h.k }; removeSelected(); } });
cv.addEventListener('contextmenu', function (e) { var h = pick(toWorld(e)); if (h && h.type === 'deco') { e.preventDefault(); UI.selDeco = { n: h.n, k: h.k }; removeSelected(); } });
cv.addEventListener('keydown', function (e) {
  var k = e.key, sd = UI.selDeco;
  if ((k === 'Enter' || k === ' ') && !e.ctrlKey) { e.preventDefault(); placeCenter(); return; }
  if ((k === 'Delete' || k === 'Backspace') && sd) { e.preventDefault(); removeSelected(); return; }
  if (k === 'Escape' && sd) { UI.selDeco = null; draw(); say('Decoración deseleccionada'); return; }
  var dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? 1 : k === 'ArrowDown' ? -1 : 0;
  if (!dx && !dy) return;
  e.preventDefault();
  if (sd) {
    var g = geo(sd.n), d = S.nails[sd.n].decor[sd.k], nu = d.u + dx * 0.04, nv = d.v + dy * 0.03;
    if (hit.isPointInPath(nailPath(g), nu * g.nw, -nv * g.H)) { if (!e.repeat) commit(); d.u = +nu.toFixed(3); d.v = +nv.toFixed(3); draw(); saveCurrent(); }
  }
});
function placeCenter() { var g = geo(UI.sel); addDeco(UI.sel, 0, Math.min(0.55, (g.bed * 0.6) / g.H + 0.15)); }
function removeSelected() {
  var sd = UI.selDeco; if (!sd || !S.nails[sd.n].decor[sd.k]) return;
  commit(); var d = S.nails[sd.n].decor.splice(sd.k, 1)[0]; UI.selDeco = null;
  changed(DECOS[d.t] + ' eliminado de tu uña');
}
function selectNail(i) { UI.sel = i; UI.selDeco = null; syncNailBtns(); draw(); say('Uña lista para decorar'); }

/* ---------------------------- Panel de controles ---------------------------- */
var live = $('#nstLive');
var sayT = 0;
function say(msg) { if (!live) return; clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(function () { live.textContent = msg; }, 60); }
function changed(msg, quiet) { syncAll(); draw(); saveCurrent(); if (msg && !quiet) say(msg); }

function chip(c) { return 'background:' + c; }
function buildSwatches(box, prop) {
  box.innerHTML = '';
  COLORS.forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nst-sw'; b.style.cssText = chip(c[1]);
    if (lum(c[1]) > 0.93) b.classList.add('light');
    b.setAttribute('aria-label', c[0]); b.title = c[0]; b.dataset.c = c[1];
    b.addEventListener('click', function () { setNail(prop, c[1], (prop === 'color' ? 'Color principal ' : 'Color secundario ') + c[0].toLowerCase()); });
    box.appendChild(b);
  });
}
function setNail(prop, val, label) {
  var t = targets(); if (t.every(function (i) { return S.nails[i][prop] === val; })) return;
  commit(); t.forEach(function (i) { S.nails[i][prop] = val; });
  changed(label + ' en ' + scopeText());
}
function setGlobal(prop, val, label) { if (S[prop] === val) return; commit(); S[prop] = val; UI.selDeco = null; changed(label); }

function bindGroup(sel, fn) { $$(sel).forEach(function (b) { b.addEventListener('click', function () { fn(b.dataset.v, b); }); }); }
bindGroup('[data-shape]', function (v, b) {
  var bump = (v === 'stiletto' || v === 'coffin') && S.length < 2;
  if (S.shape === v && !bump) return;
  commit(); S.shape = b.dataset.shape; if (bump) S.length = 2; UI.selDeco = null;
  changed('Forma ' + SHAPES[S.shape] + (bump ? '. Subimos el largo a medio porque esa forma necesita uña larga.' : ''));
});
var lenInput = $('#nstLength');
if (lenInput) {
  lenInput.addEventListener('change', function () { var v = +lenInput.value; if ((S.shape === 'stiletto' || S.shape === 'coffin') && v < 2) { v = 2; lenInput.value = 2; say('La forma ' + SHAPES[S.shape] + ' necesita al menos largo medio.'); } setGlobal('length', v, 'Uñas ' + LEN_ADJ[v - 1]); });
  lenInput.addEventListener('input', function () { var o = $('#nstLengthOut'); if (o) o.textContent = LENGTHS[+lenInput.value - 1]; lenInput.setAttribute('aria-valuetext', LENGTHS[+lenInput.value - 1]); });
}
bindGroup('[data-skin]', function (v, b) { setGlobal('skin', +b.dataset.skin, 'Tono de piel ' + SKINS[+b.dataset.skin][0].toLowerCase()); });
bindGroup('[data-pattern]', function (v, b) { setNail('pattern', b.dataset.pattern, 'Diseño ' + PATTERNS[b.dataset.pattern]); });
bindGroup('[data-finish]', function (v, b) { setNail('finish', b.dataset.finish, 'Acabado ' + FINISHES[b.dataset.finish]); });
bindGroup('[data-deco]', function (v, b) { UI.deco = b.dataset.deco; UI.mode = 'colocar'; syncAll(); say(DECOS[UI.deco] + ' elegido. Toca una uña para colocarlo.'); });
bindGroup('[data-size]', function (v, b) {
  UI.size = +b.dataset.size; var sd = UI.selDeco;
  if (sd && S.nails[sd.n].decor[sd.k] && S.nails[sd.n].decor[sd.k].s !== UI.size) { commit(); S.nails[sd.n].decor[sd.k].s = UI.size; changed('Tamaño ' + SIZES[UI.size] + ' aplicado a la decoración seleccionada'); }
  else { syncAll(); say('Tamaño ' + SIZES[UI.size]); }
});
bindGroup('[data-scope]', function (v, b) { UI.scope = b.dataset.scope; syncAll(); draw(); say('Los cambios se aplicarán a ' + scopeText()); });
bindGroup('[data-view]', function (v, b) { UI.view = b.dataset.view; syncAll(); draw(); say(UI.view === 'una' ? 'Vista de cerca de la uña ' + FINGERS[UI.sel].n.toLowerCase() : 'Vista de la mano completa'); });
bindGroup('[data-mode]', function (v, b) { UI.mode = b.dataset.mode; syncAll(); say(UI.mode === 'colocar' ? 'Modo colocar: toca una uña para poner la decoración' : 'Modo seleccionar: toca una uña para elegirla o arrastra una decoración'); });
bindGroup('[data-nail]', function (v, b) { selectNail(+b.dataset.nail); });
bindGroup('[data-service]', function (v, b) { UI.service = b.dataset.service; store('lw_nail_service', UI.service); syncAll(); });
['color', 'color2'].forEach(function (prop) {
  var inp = $('#nstCustom' + (prop === 'color' ? '1' : '2'));
  if (inp) inp.addEventListener('change', function () { setNail(prop, inp.value.toUpperCase(), (prop === 'color' ? 'Color principal' : 'Color secundario') + ' personalizado'); });
});
buildSwatches($('#nstSw1'), 'color'); buildSwatches($('#nstSw2'), 'color2');

function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
on('nstUndo', undo); on('nstRedo', redo);
on('nstPlace', placeCenter);
on('nstRemove', function () { if (UI.selDeco) removeSelected(); else say('Primero toca una decoración para seleccionarla.'); });
on('nstRotate', function () { var sd = UI.selDeco; if (!sd) { say('Primero toca una decoración para seleccionarla.'); return; } commit(); var d = S.nails[sd.n].decor[sd.k]; d.r = ((d.r || 0) + 30) % 360; changed('Decoración girada ' + d.r + ' grados'); });
on('nstClearNail', function () { if (!S.nails[UI.sel].decor.length) { say('Esa uña no tiene decoraciones.'); return; } commit(); S.nails[UI.sel].decor = []; UI.selDeco = null; changed('Decoraciones borradas de la uña ' + FINGERS[UI.sel].n.toLowerCase()); });
on('nstClearAll', function () { if (!S.nails.some(function (n) { return n.decor.length; })) { say('No hay decoraciones que borrar.'); return; } commit(); S.nails.forEach(function (n) { n.decor = []; }); UI.selDeco = null; changed('Se borraron todas las decoraciones'); });
on('nstCopyAll', function () { commit(); var src = S.nails[UI.sel]; S.nails = S.nails.map(function () { return clone(src); }); changed('El diseño de la uña ' + FINGERS[UI.sel].n.toLowerCase() + ' se copió a todas'); });
on('nstReset', function () { commit(); S = freshState(); UI.selDeco = null; changed('Diseño reiniciado. Puedes deshacer si fue un error.'); });
on('nstRandom', function () {
  var pairs = [['#FFB7C5', '#FFF9F5'], ['#E0AAFF', '#BDE0FE'], ['#C8E6C9', '#FFF9F5'], ['#8E2F4C', '#D4AF37'], ['#FFFFFF', '#F2C4B8'], ['#222222', '#E0708C'], ['#FFC8A2', '#FFB7C5'], ['#CDB4DB', '#FFFFFF'], ['#C2183A', '#FFF9F5'], ['#8EC5F2', '#FFFFFF']];
  var pk = Object.keys(PATTERNS), fk = Object.keys(FINISHES), sk = Object.keys(SHAPES), r = Math.random;
  var pr = pairs[Math.floor(r() * pairs.length)], base = nail(pr[0], pr[1], pk[Math.floor(r() * 5)], ['brillante', 'brillante', 'mate', 'perlado', 'chrome', 'glitter'][Math.floor(r() * 6)]);
  var accC = pr[1] === '#FFF9F5' || pr[1] === '#FFFFFF' ? pr[0] : pr[1];
  var acc = nail(accC, accC === pr[0] ? pr[1] : pr[0], pk[5 + Math.floor(r() * (pk.length - 5))], fk[Math.floor(r() * fk.length)]);
  acc.decor = [{ t: Object.keys(DECOS)[Math.floor(r() * 9)], u: 0, v: 0.42, s: 1, r: 0 }];
  commit(); S.shape = sk[Math.floor(r() * sk.length)]; S.length = 2 + Math.floor(r() * 2);
  S.nails = [r() < 0.5 ? acc : base]; UI.selDeco = null;
  changed('¡Diseño sorpresa listo!');
});

/* ---------------------------- Inspiraciones ---------------------------- */
function P(shape, len, base, accent, accIdx) { return { shape: shape, length: len, nails: [clone(accent && accent.decor.length ? accent : base)] }; }
function D(t, u, v, s) { return { t: t, u: u, v: v, s: s == null ? 1 : s, r: 0 }; }
var PRESETS = {
  french: P('almendra', 2, nail('#FFFFFF', '#F2C4B8', 'french', 'brillante'), (function () { var a = nail('#FFFFFF', '#F2C4B8', 'french', 'brillante'); a.decor = [D('corazon', 0, 0.45)]; return a; })(), [3]),
  fresa: P('squoval', 2, nail('#FFB7C5', '#FFFFFF', 'polka', 'brillante'), (function () { var a = nail('#FFB7C5', '#FFF9F5', 'solido', 'glitter'); a.decor = [D('perla', -0.18, 0.35, 0), D('perla', 0.18, 0.35, 0), D('perla', 0, 0.55, 0)]; return a; })(), [2]),
  chrome: P('coffin', 3, nail('#F7A8C4', '#FFFFFF', 'solido', 'chrome'), (function () { var a = nail('#F7A8C4', '#FFFFFF', 'solido', 'chrome'); a.decor = [D('diamante', 0, 0.3, 2), D('diamante', 0, 0.55, 0)]; return a; })(), [3]),
  boomer: P('almendra', 3, nail('#FFFFFF', '#F4C3BB', 'ombre', 'brillante')),
  leopardo: P('almendra', 3, nail('#F7D6DC', '#5A2A32', 'leopardo', 'brillante'), nail('#E0708C', '#FFFFFF', 'solido', 'glitter'), [1, 3]),
  ojo: P('almendra', 3, nail('#7B4FA0', '#FFFFFF', 'solido', 'ojo')),
  aura: P('redonda', 2, nail('#E0AAFF', '#FFB7C5', 'aura', 'perlado'), (function () { var a = nail('#E0AAFF', '#FFB7C5', 'aura', 'perlado'); a.decor = [D('estrella', 0, 0.5, 1)]; return a; })(), [3]),
  marmol: P('cuadrada', 2, nail('#FFFFFF', '#9A8F97', 'marmol', 'brillante'), (function () { var a = nail('#FFFFFF', '#9A8F97', 'marmol', 'brillante'); a.decor = [D('aro', 0, 0.3, 0)]; return a; })(), [1, 3]),
  wonka: P('stiletto', 3, nail('#FFB7C5', '#FFF9F5', 'corazones', 'brillante'), (function () { var a = nail('#E0708C', '#FFB7C5', 'solido', 'holo'); a.decor = [D('dulce', 0, 0.45, 2), D('mono', 0, 0.15, 0)]; return a; })(), [3])
};
bindGroup('[data-preset]', function (v, b) {
  var p = PRESETS[b.dataset.preset]; if (!p) return;
  commit(); S = { shape: p.shape, length: p.length, skin: S.skin, nails: clone(p.nails) }; UI.selDeco = null;
  changed('Inspiración aplicada: ' + b.textContent.trim() + '. Puedes cambiar lo que quieras.');
});

/* ---------------------------- Pestañas accesibles ---------------------------- */
var tabs = $$('.nst-tab');
function openTab(tb, focus) {
  tabs.forEach(function (x) { var on = x === tb; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; var pnl = document.getElementById(x.getAttribute('aria-controls')); if (pnl) pnl.hidden = !on; });
  if (focus) tb.focus();
}
tabs.forEach(function (tb, i) {
  tb.addEventListener('click', function () { openTab(tb); });
  tb.addEventListener('keydown', function (e) {
    var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (j === null) return; e.preventDefault(); openTab(tabs[(j + tabs.length) % tabs.length], true);
  });
});

/* ---------------------------- Sincronizar UI ---------------------------- */
function press(sel, test) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', test(b) ? 'true' : 'false'); }); }
function syncNailBtns() { press('[data-nail]', function (b) { return +b.dataset.nail === UI.sel; }); }
function syncHistory() { var u = $('#nstUndo'), r = $('#nstRedo'); if (u) u.disabled = !past.length; if (r) r.disabled = !future.length; }
function syncAll() {
  var n = S.nails[UI.sel];
  press('[data-shape]', function (b) { return b.dataset.shape === S.shape; });
  press('[data-skin]', function (b) { return +b.dataset.skin === S.skin; });
  press('[data-pattern]', function (b) { return b.dataset.pattern === n.pattern; });
  press('[data-finish]', function (b) { return b.dataset.finish === n.finish; });
  press('[data-deco]', function (b) { return b.dataset.deco === UI.deco; });
  press('[data-size]', function (b) { return +b.dataset.size === UI.size; });
  press('[data-scope]', function (b) { return b.dataset.scope === UI.scope; });
  press('[data-view]', function (b) { return b.dataset.view === UI.view; });
  press('[data-mode]', function (b) { return b.dataset.mode === UI.mode; });
  press('[data-service]', function (b) { return b.dataset.service === UI.service; });
  press('#nstSw1 .nst-sw', function (b) { return b.dataset.c.toLowerCase() === n.color.toLowerCase(); });
  press('#nstSw2 .nst-sw', function (b) { return b.dataset.c.toLowerCase() === n.color2.toLowerCase(); });
  var c1 = $('#nstCustom1'), c2 = $('#nstCustom2'); if (c1) c1.value = n.color.toLowerCase(); if (c2) c2.value = n.color2.toLowerCase();
  if (lenInput) { lenInput.value = S.length; lenInput.setAttribute('aria-valuetext', LENGTHS[S.length - 1]); var o = $('#nstLengthOut'); if (o) o.textContent = LENGTHS[S.length - 1]; }
  syncNailBtns(); syncHistory();
  var desc = describe();
  cv.setAttribute('aria-label', 'Vista previa de tu diseño de uña. ' + desc + ' Pulsa Enter para colocar la decoración y usa las flechas para moverla.');
  var sm = $('#nstSummary'); if (sm) sm.textContent = desc;
  quote();
}
function nailText(n) {
  var t = colorName(n.color) + ', ' + PATTERNS[n.pattern].toLowerCase();
  if (n.pattern !== 'solido') t += ' con ' + colorName(n.color2);
  return t + ', acabado ' + FINISHES[n.finish].toLowerCase();
}
function decoText() {
  var cnt = {}, total = 0;
  S.nails.forEach(function (n) { n.decor.forEach(function (d) { cnt[d.t] = (cnt[d.t] || 0) + 1; total++; }); });
  if (!total) return 'Sin decoraciones.';
  return 'Decoraciones (' + total + '): ' + Object.keys(cnt).map(function (k) { return cnt[k] + ' ' + (cnt[k] === 1 ? DECOS[k] : DECOS_PL[k]).toLowerCase(); }).join(', ') + '.';
}
function describe() {
  var groups = {};
  S.nails.forEach(function (n, i) { var k = nailText(n); (groups[k] = groups[k] || []).push(FINGERS[i].n.toLowerCase()); });
  var keys = Object.keys(groups), body;
  if (keys.length === 1) body = 'Diseño: ' + keys[0] + '.';
  else body = keys.map(function (k) { return (groups[k].length === 1 ? 'Uña ' : 'Uñas ') + groups[k].join(', ') + ': ' + k; }).join('. ') + '.';
  return 'Forma ' + SHAPES[S.shape].toLowerCase() + ', uñas ' + LEN_ADJ[S.length - 1] + '. ' + body + ' ' + decoText();
}
function quote() {
  var box = $('#nstQuote'); if (!box) return;
  var sv = SERVICES[UI.service], extras = [];
  var pat = S.nails.filter(function (n) { return n.pattern !== 'solido'; }).length;
  var fin = S.nails.filter(function (n) { return n.finish !== 'brillante'; }).length;
  var tones = {}; S.nails.forEach(function (n) { tones[n.color] = 1; if (n.pattern !== 'solido') tones[n.color2] = 1; });
  var deco = S.nails.reduce(function (a, n) { return a + n.decor.length; }, 0);
  if (Object.keys(tones).length > 1) extras.push(Object.keys(tones).length + ' tonos');
  if (pat) extras.push('diseño en ' + pat + (pat === 1 ? ' uña' : ' uñas'));
  if (fin) extras.push('acabado especial en ' + fin + (fin === 1 ? ' uña' : ' uñas'));
  if (deco) extras.push(deco + (deco === 1 ? ' decoración' : ' decoraciones'));
  var tip = S.length >= 3 && UI.service !== 'extension' ? '<p class="nst-tip">💡 Para uñas ' + LEN_ADJ[S.length - 1] + ' te recomendamos <strong>Extensión de uñas</strong>.</p>' : '';
  box.innerHTML = '<p class="nst-price"><span>' + sv[0] + ' (1 tono)</span><strong>$' + sv[1] + ' MXN</strong></p>' +
    (extras.length ? '<p class="nst-extra">+ A cotizar con Frida: ' + extras.join(', ') + '.</p>' : '<p class="nst-extra">Tu diseño es de 1 tono: aplica el precio base.</p>') + tip +
    '<p class="nst-note">Anticipo de $100 para apartar tu cita (se descuenta del total).</p>';
}

/* ---------------------------- Guardar, exportar y compartir ---------------------------- */
function saveCurrent() { store('lw_nail_current', JSON.stringify(S)); }
function exportCanvas(w) {
  var sc = w / W, foot = 100 * sc, off = document.createElement('canvas');
  off.width = w; off.height = Math.round(H * sc + foot);
  var c = off.getContext('2d');
  render(0, { ctx: c, scale: sc, clean: true });
  c.fillStyle = '#fff9f5'; c.fillRect(0, H * sc, w, foot);
  c.fillStyle = '#ffb7c5'; c.fillRect(0, H * sc, w, 4 * sc / 2);
  c.textAlign = 'center'; c.fillStyle = '#8e2f4c';
  c.font = 'italic 700 ' + Math.round(26 * sc) + 'px "Playfair Display", Georgia, serif'; c.fillText('Lana Wonka · Más bonita, más tú', w / 2, H * sc + 38 * sc);
  c.fillStyle = '#2b2226'; c.font = Math.round(11 * sc) + 'px Poppins, Arial, sans-serif';
  wrap(c, SHAPES[S.shape] + ' · ' + LENGTHS[S.length - 1] + ' · ' + decoText(), w / 2, H * sc + 60 * sc, w - 40 * sc, 15 * sc);
  return off;
}
function wrap(c, txt, x, y, mw, lh) { var words = txt.split(' '), line = ''; words.forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > mw && line) { c.fillText(line, x, y); line = wd; y += lh; } else line = t; }); if (line) c.fillText(line, x, y); }
function download() {
  try {
    exportCanvas(1200).toBlob(function (b) {
      if (!b) { say('No se pudo crear la imagen.'); return; }
      var a = document.createElement('a'), u = URL.createObjectURL(b);
      a.href = u; a.download = 'mi-diseno-lana-wonka.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000); say('Imagen descargada: mi-diseno-lana-wonka.png');
    }, 'image/png');
  } catch (e) { say('Tu navegador no permitió crear la imagen.'); }
}
on('nstDownload', download);
on('nstShare', function () {
  try {
    exportCanvas(1080).toBlob(function (b) {
      var f = b && window.File ? new File([b], 'mi-diseno-lana-wonka.png', { type: 'image/png' }) : null;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: 'Mi diseño Lana Wonka', text: waText() }).catch(function () {});
      } else { download(); say('Tu navegador no permite compartir imágenes directamente: la descargamos para que la adjuntes.'); }
    }, 'image/png');
  } catch (e) { download(); }
});
function waText() { var sv = SERVICES[UI.service]; return '¡Hola Lana Wonka! 💅 Diseñé mis uñas en el probador de su página.\n• Servicio: ' + sv[0] + ' (desde $' + sv[1] + ')\n• ' + describe() + '\nLes envío la imagen de mi diseño para cotizar y agendar. ¡Gracias!'; }
on('nstWhatsApp', function () { window.open('https://api.whatsapp.com/send?phone=525630926271&text=' + encodeURIComponent(waText()), '_blank', 'noopener'); });

function loadSaved() { try { var l = JSON.parse(store('lw_nail_designs') || '[]'); return Array.isArray(l) ? l.filter(function (x) { return x && valid(x.s); }) : []; } catch (e) { return []; } }
function renderSaved() {
  var box = $('#nstSaved'); if (!box) return;
  var list = loadSaved();
  box.innerHTML = list.length ? '' : '<p class="nst-empty">Aún no guardas diseños. Usa «Guardar diseño» para tenerlos aquí.</p>';
  list.forEach(function (it, idx) {
    var card = document.createElement('div'); card.className = 'nst-saved-card';
    card.innerHTML = '<img alt="" width="120" height="124"><p>' + it.name + '</p><div><button type="button" class="nst-mini">Abrir</button><button type="button" class="nst-mini ghost">Eliminar</button></div>';
    card.querySelector('img').src = it.img;
    var bs = card.querySelectorAll('button');
    bs[0].setAttribute('aria-label', 'Abrir ' + it.name); bs[1].setAttribute('aria-label', 'Eliminar ' + it.name);
    bs[0].onclick = function () { commit(); S = clone(it.s); UI.selDeco = null; changed(it.name + ' abierto'); };
    bs[1].onclick = function () { var l = loadSaved(); l.splice(idx, 1); store('lw_nail_designs', JSON.stringify(l)); renderSaved(); say(it.name + ' eliminado'); };
    box.appendChild(card);
  });
}
on('nstSave', function () {
  var list = loadSaved(), name = 'Diseño ' + new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) + ' ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  var img; try { img = exportCanvas(240).toDataURL('image/jpeg', 0.75); } catch (e) { img = ''; }
  list.unshift({ name: name, s: clone(S), img: img }); if (list.length > 8) list.length = 8;
  if (store('lw_nail_designs', JSON.stringify(list))) { renderSaved(); say('Diseño guardado en este navegador como «' + name + '»'); }
  else say('No se pudo guardar: tu navegador no permite almacenamiento local.');
});

/* ---------------------------- Arranque ---------------------------- */
try { var cur = JSON.parse(store('lw_nail_current') || 'null'); if (valid(cur)) S = cur; } catch (e) {}
var sv = store('lw_nail_service'); if (SERVICES[sv]) UI.service = sv;
document.addEventListener('keydown', function (e) {
  if (!(e.ctrlKey || e.metaKey) || !e.target.closest || !e.target.closest('#estudio-nailart')) return;
  if (e.target.matches('input[type=range],input[type=color]')) return;
  var k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
});
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(cv); else window.addEventListener('resize', resize);
if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) draw(); }).observe(cv);
document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
syncAll(); renderSaved(); resize();
window.LWNailStudio = { state: function () { return clone(S); }, describe: describe };
})();
