const OFF=570,TOP=[0,556],BOT=[562,1122],MAXW=3;
const H=[[122,160,80,55],[910,115,90,55],[265,420,55,75],[485,400,100,85],[730,340,55,55],[720,490,155,50],[1028,470,40,30],[972,376,45,25],[1095,365,65,60],[135,417,40,35],[395,87,40,35]];
const ov=document.getElementById('ov'),NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
let found=new Set(),wrong=0,locked=false;
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||ov).appendChild(e);return e}
function inside(h,x,y){return((x-h[0])/h[2])**2+((y-h[1])/h[3])**2<=1}

/* ---------- audio ---------- */
let AC;function ac(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,d,type,v,f2){const a=ac(),T=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+d);
 g.gain.setValueAtTime(0.0001,T);g.gain.linearRampToValueAtTime(v||.2,T+.02);g.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(g).connect(a.destination);o.start(T);o.stop(T+d+.05)}
function noise(t0,d,fr,q,v){const a=ac(),T=a.currentTime+t0,n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
 for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;f.Q.value=q;
 const g=a.createGain();g.gain.setValueAtTime(0.0001,T);g.gain.linearRampToValueAtTime(v,T+d*.15);g.gain.linearRampToValueAtTime(0.0001,T+d);s.connect(f).connect(g).connect(a.destination);s.start(T)}
const sOk=()=>{tone(784,0,.25,'triangle',.25);tone(1175,.1,.4,'triangle',.25)};
const sBad=()=>{tone(220,0,.35,'sawtooth',.18,110)};
function sApplause(){for(let i=0;i<220;i++)noise(Math.random()*5,.03+Math.random()*.05,1200+Math.random()*4500,.8,.12+Math.random()*.1);noise(0,5,3000,.4,.05)}
function sCheer(){noise(0,2.6,900,.7,.22);noise(.2,2.4,1800,.6,.12);
 for(let i=0;i<7;i++){const b=260+Math.random()*220,t=Math.random()*.5;tone(b,t,1.2,'sawtooth',.05,b*1.6);tone(b*1.5,t+.1,1,'sawtooth',.03,b*2.3)}}

function sFanfare(){let t=.2;[523,659,784,1047,784,1047,1319].forEach(f=>{tone(f,t,.18,'triangle',.22);tone(f*2,t,.12,'sine',.06);t+=.14});
 [523,659,784,1047].forEach(f=>tone(f,t+.05,.9,'triangle',.18));
 let u=t+1.1;[784,988,1175,988,1175,1319,1175,1568].forEach(f=>{tone(f,u,.16,'square',.07);u+=.13});
 [1047,1319,1568,2093].forEach(f=>tone(f,u+.05,1,'triangle',.15));
 for(let i=0;i<14;i++)tone(1500+Math.random()*2000,2.5+Math.random()*3,.15,'sine',.05)}
/* ---------- game ---------- */
function ui(){
  $('pips').innerHTML=H.map((_,i)=>'<span class="pip'+(found.has(i)?' on':'')+'"></span>').join('');
  $('count').textContent=found.size+' / '+H.length;
  $('wrong').textContent='Salah: '+wrong+' / '+MAXW;
}
function toast(msg,ms,cb){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>{t.classList.remove('show');cb&&cb()},ms)}
function mark(i){const [x,y,rx,ry]=H[i];[0,OFF].forEach(o=>{el('ellipse',{cx:x,cy:y+o,rx,ry,class:'found'});el('ellipse',{cx:x,cy:y+o,rx,ry,class:'ring'})})}
function restart(){found=new Set();wrong=0;locked=false;ov.innerHTML='';stopParty();ui()}
ov.addEventListener('click',e=>{
  if(locked)return;ac();
  const r=ov.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1162,y=(e.clientY-r.top)/r.height*1122;let ty;
  if(y>=TOP[0]&&y<=TOP[1])ty=y;else if(y>=BOT[0]&&y<=BOT[1])ty=y-OFF;else return;
  const i=H.findIndex((h,k)=>!found.has(k)&&inside(h,x,ty));
  if(i>=0){
    found.add(i);mark(i);sOk();
    const tk=el('text',{x:x-20,y:y,class:'tick'});tk.textContent='✓';setTimeout(()=>tk.remove(),1000);ui();
    if(found.size===H.length){locked=true;setTimeout(party,700)}
  }else if(!H.some((h,k)=>found.has(k)&&inside(h,x,ty))){
    wrong++;sBad();ui();
    const st=$('stage');st.classList.remove('shake');void st.offsetWidth;st.classList.add('shake');
    const g=el('g',{});[[-16,-16,16,16],[-16,16,16,-16]].forEach(([a,b,c,d])=>el('line',{x1:x+a,y1:y+b,x2:x+c,y2:y+d,class:'miss'},g));setTimeout(()=>g.remove(),900);
    if(wrong>=MAXW){locked=true;toast('Salah 3 kali. Ayo mulai dari awal!',1800,restart)}
  }
});
$('hint').onclick=()=>{if(locked)return;const l=H.filter((_,i)=>!found.has(i));if(!l.length)return;const h=l[Math.random()*l.length|0];
  const e=el('ellipse',{cx:h[0],cy:h[1],rx:h[2]+25,ry:h[3]+25,class:'hint'});setTimeout(()=>e.remove(),1700)};
$('reset').onclick=restart;$('again').onclick=restart;

/* ---------- party ---------- */
let raf,cfOn=false,balTimer;
function party(){
  $('party').classList.add('show');sCheer();sApplause();sFanfare();
  const c=$('cf'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;cfOn=true;
  const col=['#ff5d8f','#ffd23f','#3bceac','#4d9de0','#ff9f1c','#a06cd5'];
  const P=[];const add=n=>{for(let i=0;i<n;i++)P.push({x:Math.random()*c.width,y:-20,vx:Math.random()*4-2,vy:2+Math.random()*4,s:6+Math.random()*8,r:Math.random()*6,vr:Math.random()*.3-.15,c:col[Math.random()*col.length|0]})};
  add(150);let n=0;
  (function loop(){if(!cfOn)return;x.clearRect(0,0,c.width,c.height);if(n++%12===0&&n<600)add(18);
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;if(p.y>c.height+20){P.splice(i,1);continue}
      x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()}
    raf=requestAnimationFrame(loop)})();
  const mk=()=>{const b=document.createElement('div');b.className='balloon';b.style.left=Math.random()*95+'%';b.style.background=col[Math.random()*col.length|0];
    b.style.setProperty('--dx',(Math.random()*80-40)+'px');b.style.animationDuration=(5+Math.random()*4)+'s';$('party').appendChild(b);setTimeout(()=>b.remove(),9500)};
  for(let i=0;i<10;i++)setTimeout(mk,i*250);balTimer=setInterval(mk,700);
}
function stopParty(){cfOn=false;cancelAnimationFrame(raf);clearInterval(balTimer);$('party').classList.remove('show');document.querySelectorAll('.balloon').forEach(b=>b.remove())}
ui();
