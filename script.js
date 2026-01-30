/* Trend Poster Lab - self contained */

const TREND = window.__TREND__ || 'Today\'s Trend';

const el = (id) => document.getElementById(id);
const trendEl = el('trend');
const captionEl = el('caption');
const vibeEl = el('vibe');
const intensityEl = el('intensity');
const accentEl = el('accent');
const vibeLabelEl = el('vibeLabel');
const vibePctEl = el('vibePct');
const intensityLabelEl = el('intensityLabel');
const intensityPctEl = el('intensityPct');

const canvas = el('poster');
const ctx = canvas.getContext('2d');

trendEl.textContent = TREND;
captionEl.value = `I can\'t stop thinking about ${TREND}.`;

function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function lerp(a,b,t){ return a + (b-a)*t; }

function vibeLabel(v){
  if (v < 20) return 'Skeptical';
  if (v < 40) return 'Cautious';
  if (v < 60) return 'Confident';
  if (v < 80) return 'Hyped';
  return 'Unhinged';
}

function intensityLabel(v){
  if (v < 20) return 'Mild';
  if (v < 40) return 'Zesty';
  if (v < 60) return 'Spicy';
  if (v < 80) return 'Volcanic';
  return 'Nuclear';
}

function updateSliders(){
  const v = Number(vibeEl.value);
  const i = Number(intensityEl.value);
  vibePctEl.textContent = v;
  intensityPctEl.textContent = i;
  vibeLabelEl.textContent = vibeLabel(v);
  intensityLabelEl.textContent = intensityLabel(i);
  document.documentElement.style.setProperty('--accent', accentEl.value);
}

vibeEl.addEventListener('input', () => { updateSliders(); render(); });
intensityEl.addEventListener('input', () => { updateSliders(); render(); });
accentEl.addEventListener('input', () => { updateSliders(); render(); });
captionEl.addEventListener('input', () => { render(); });

function tokensFromTrend(t){
  return t
    .replace(/[#@$]/g,'')
    .split(/\s+/)
    .map(s => s.trim())
    .filter(Boolean);
}

const WORDS = {
  verbs: ['shocks', 'dominates', 'sparks', 'redefines', 'hijacks', 'splits', 'unites', 'elevates', 'derails', 'ignites'],
  nouns: ['timeline', 'group chat', 'draft board', 'feed', 'debate', 'algorithm', 'comment section', 'season', 'internet'],
  adj: ['quietly', 'suddenly', 'unexpectedly', 'absolutely', 'respectfully', 'mysteriously', 'loudly', 'politely'],
  tags: ['BREAKING', 'HOT TAKE', 'THREAD', 'EXPLAINER', 'OPINION', 'RECAP']
};

function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

let headline = '';
function randomHeadline(){
  const toks = tokensFromTrend(TREND);
  const key = toks[0] || TREND;
  const key2 = toks.slice(1).join(' ') || pick(['moment', 'arc', 'era']);
  const h = `${pick(WORDS.tags)}: ${key} ${pick(WORDS.verbs)} the ${pick(WORDS.nouns)} (${pick(WORDS.adj)}) — ${key2}`;
  headline = h;
  render();
}

function gradientBackground(accent, intensity){
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0,0,w,h);

  const base = ctx.createLinearGradient(0,0,w,h);
  base.addColorStop(0, '#070813');
  base.addColorStop(1, '#0a0c10');
  ctx.fillStyle = base;
  ctx.fillRect(0,0,w,h);

  // accent blob
  const blob = ctx.createRadialGradient(w*0.28, h*0.30, 10, w*0.28, h*0.30, w*0.75);
  blob.addColorStop(0, hexToRgba(accent, 0.32));
  blob.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = blob;
  ctx.fillRect(0,0,w,h);

  // mint blob intensity
  const mintA = lerp(0.06, 0.22, intensity/100);
  const blob2 = ctx.createRadialGradient(w*0.82, h*0.22, 10, w*0.82, h*0.22, w*0.65);
  blob2.addColorStop(0, `rgba(90,240,165,${mintA})`);
  blob2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = blob2;
  ctx.fillRect(0,0,w,h);

  // noise
  const img = ctx.getImageData(0,0,w,h);
  const d = img.data;
  for (let p=0;p<d.length;p+=4){
    const n = (Math.random()*10)|0;
    d[p] = clamp(d[p] + n, 0, 255);
    d[p+1] = clamp(d[p+1] + n, 0, 255);
    d[p+2] = clamp(d[p+2] + n, 0, 255);
  }
  ctx.putImageData(img,0,0);
}

function hexToRgba(hex, a){
  const h = hex.replace('#','');
  const r = parseInt(h.slice(0,2), 16);
  const g = parseInt(h.slice(2,4), 16);
  const b = parseInt(h.slice(4,6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function roundRect(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines=6){
  const words = String(text).split(/\s+/);
  let line = '';
  let lines = 0;
  for (let n=0;n<words.length;n++){
    const test = line ? line + ' ' + words[n] : words[n];
    const w = ctx.measureText(test).width;
    if (w > maxWidth && line){
      ctx.fillText(line, x, y);
      y += lineHeight;
      lines++;
      line = words[n];
      if (lines >= maxLines-1) break;
    } else {
      line = test;
    }
  }
  if (lines < maxLines) ctx.fillText(line, x, y);
}

function render(){
  const vibe = Number(vibeEl.value);
  const intensity = Number(intensityEl.value);
  const accent = accentEl.value;
  const caption = captionEl.value || '';

  gradientBackground(accent, intensity);

  // top pill
  const pillX=48, pillY=40, pillW=canvas.width-96, pillH=74;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.strokeStyle = 'rgba(255,255,255,.16)';
  ctx.lineWidth = 2;
  roundRect(pillX,pillY,pillW,pillH,18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = '700 20px ui-sans-serif, system-ui';
  ctx.fillText('TREND POSTER LAB', pillX+22, pillY+30);
  ctx.fillStyle = 'rgba(255,255,255,.70)';
  ctx.font = '500 14px ui-sans-serif, system-ui';
  ctx.fillText(`Vibe: ${vibeLabel(vibe)} · Intensity: ${intensityLabel(intensity)}`, pillX+22, pillY+55);

  // main title
  ctx.fillStyle = '#e9eef7';
  ctx.font = '800 72px ui-sans-serif, system-ui';
  wrapText(TREND.toUpperCase(), 58, 214, canvas.width-116, 78, 2);

  // headline card
  const cardX=56, cardY=268, cardW=canvas.width-112, cardH=200;
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  roundRect(cardX,cardY,cardW,cardH,22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = '700 24px ui-sans-serif, system-ui';
  ctx.fillText('Generated headline', cardX+26, cardY+44);

  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = '600 26px ui-sans-serif, system-ui';
  wrapText(headline || '(hit “Randomize headline”)', cardX+26, cardY+86, cardW-52, 34, 4);

  // caption / hot take
  ctx.fillStyle = hexToRgba(accent, 0.22);
  roundRect(cardX, cardY+cardH+20, cardW, 96, 22);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = '700 18px ui-sans-serif, system-ui';
  ctx.fillText('Your caption', cardX+26, cardY+cardH+50);

  const alpha = lerp(0.70, 0.96, vibe/100);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.font = '600 28px ui-sans-serif, system-ui';
  wrapText(caption, cardX+26, cardY+cardH+82, cardW-52, 32, 2);

  // corner stamp
  ctx.save();
  ctx.translate(canvas.width-84, 86);
  ctx.rotate(-0.15);
  ctx.fillStyle = hexToRgba(accent, 0.92);
  ctx.strokeStyle = 'rgba(255,255,255,.30)';
  roundRect(-68,-26,136,52,14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0b0c10';
  ctx.font = '900 16px ui-sans-serif, system-ui';
  ctx.textAlign='center';
  ctx.fillText(pick(WORDS.tags), 0, 6);
  ctx.restore();

  // footer
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.font = '500 14px ui-sans-serif, system-ui';
  ctx.fillText('Tip: download as PNG and drop it in your group chat.', 58, canvas.height-24);
}

el('randomize').addEventListener('click', randomHeadline);
el('render').addEventListener('click', render);

el('download').addEventListener('click', () => {
  render();
  const a = document.createElement('a');
  a.download = `trend-poster-${TREND.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
});

// Bingo
const BINGO_PHRASES = [
  '“Let him cook.”',
  '“Is this real?”',
  'Hot take with zero evidence',
  '“I was there before it was cool.”',
  'Someone posts a 12-tweet thread',
  '“Source?” → “Trust me.”',
  'The algorithm chooses violence',
  'A screenshot as proof',
  '“Touch grass.”',
  'A single emoji reply that ends the debate',
  'Someone says it\'s “scripted”',
  'A quote-tweet dunk',
  '“We\'re so back.”',
  '“It\'s so over.”',
  'A “here\'s why” explainer',
  'A wild conspiracy cameo',
  'Nostalgia bait',
  '“Main character energy”',
  'A chart that proves nothing',
  '“I’m just asking questions.”',
  '“This aged poorly.”',
  'The cursed acronym appears',
  'Someone makes it about ${TREND}',
  'A vibes-based prediction',
  'FREE SPACE: I refreshed anyway'
];

function shuffle(arr){
  const a = arr.slice();
  for (let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function newCard(){
  const grid = el('bingoGrid');
  grid.innerHTML = '';
  const phrases = shuffle(BINGO_PHRASES).slice(0,25);
  phrases[12] = BINGO_PHRASES[BINGO_PHRASES.length-1]; // center free

  for (let i=0;i<25;i++){
    const div = document.createElement('div');
    div.className = 'square' + (i===12 ? ' on' : '');
    div.setAttribute('role','gridcell');
    div.textContent = phrases[i];
    div.addEventListener('click', () => div.classList.toggle('on'));
    grid.appendChild(div);
  }
}

el('newCard').addEventListener('click', newCard);

updateSliders();
randomHeadline();
newCard();
