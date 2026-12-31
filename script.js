const $=s=>document.querySelector(s), R=Math.random;

/* particles: stars, sparks, confetti, hearts */
const fx=$('#fx'),g=fx.getContext('2d');let P=[],W,H;
const stars=Array.from({length:60},()=>[R(),R(),R()*1.6,R()*6]);
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;fx.width=W*d;fx.height=H*d;g.setTransform(d,0,0,d,0,0)}
size();addEventListener('resize',size);
const COL=['#f0d49a','#fff3cf','#ff8fc4','#d9a08b'];
function burst(x,y,n=50,ch){for(let i=0;i<n&&P.length<450;i++){const a=R()*7,s=1+R()*5;P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:1,c:COL[i%4],ch,g:.05})}}
function fireworks(n){for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.15+R()*.7),H*(.12+R()*.4),55),i*350)}
(function loop(t){g.clearRect(0,0,W,H);
 for(const s of stars){g.globalAlpha=.3+.5*Math.abs(Math.sin(t/900+s[3]));g.fillStyle='#fff3cf';g.fillRect(s[0]*W,s[1]*H,s[2],s[2])}
 P=P.filter(p=>p.life>0);
 for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.98;p.life-=.012;g.globalAlpha=Math.max(p.life,0);g.fillStyle=p.c;
  if(p.ch){g.font='20px serif';g.fillText(p.ch,p.x,p.y)}else g.fillRect(p.x,p.y,3.5,3.5)}
 g.globalAlpha=1;requestAnimationFrame(loop)})(0);

/* sound: silent until the music button is pressed */
let ac,on=false,timer,step=0;const song=MUSIC_SRC?new Audio(MUSIC_SRC):null;if(song)song.loop=true;
function tone(f,d=.6,v=.08,delay=0,type='sine'){if(!on||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.value=f;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.03);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
const chime=a=>a.forEach((f,i)=>tone(f,.9,.09,i*.12,'triangle'));
const NOTES=[262,330,392,494,220,262,330,392,175,220,262,330,196,247,294,392];
/* auto play: tries on load; if the browser blocks it, starts on the first tap */
const musicBtn = $('#music');
let started = false;
function setMusic(play) {
  started = true;
  on = play;
  musicBtn.textContent = play ? '❚❚ Pause music' : '♫ Play music';
  musicBtn.setAttribute('aria-pressed', play);
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  ac.resume();
  clearInterval(timer);
  if (song) {
    if (play) song.play().catch(() => (musicBtn.textContent = '♫ Play music'));
    else song.pause();
  } else if (play) {
    timer = setInterval(() => tone(NOTES[step++ % 16], 1.8, 0.05), 480);
  }
}
musicBtn.onclick = () => setMusic(!on);

function firstTap(e) {
  if (!started && !musicBtn.contains(e.target)) setMusic(true);
}
['click', 'touchend', 'keydown'].forEach((type) => addEventListener(type, firstTap, true));

if (song) {
  song.play().then(() => { if (!started) setMusic(true); }).catch(() => {});
} else {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  ac.resume().then(() => { if (!started) setMusic(true); });
}

/* opening countdown */
let n=3;const cd=setInterval(()=>{n--;if(n>0)$('#count').textContent=n;else{clearInterval(cd);$('#count').textContent='2027';$('#welcome').classList.add('in');fireworks(6)}},1000);
$('#open').onclick=()=>{$('#intro').classList.add('gone');document.body.classList.remove('locked');scrollTo(0,0);burst(W/2,H/2,90)};

/* scroll reveal + finale */
let finale;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.target.id==='final'){clearInterval(finale);if(e.isIntersecting){const go=()=>{fireworks(2);burst(R()*W,H*.9,6,'♥')};go();finale=setInterval(go,1600)}}if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(s=>io.observe(s));

/* scratch ticket */
$('#secret').textContent=TICKET;
const sc=$('#scratch'),c=sc.getContext('2d');let done=false,down=false,last,lw=0;
function foil(){const w=sc.offsetWidth,h=sc.offsetHeight;if(done||w===lw)return;lw=w;sc.width=w;sc.height=h;
 const gr=c.createLinearGradient(0,0,w,h);['#8a6426','#f8e3a6','#b88a3b','#fff0c0','#9c742e'].forEach((x,i)=>gr.addColorStop(i/4,x));
 c.globalCompositeOperation='source-over';c.fillStyle=gr;c.fillRect(0,0,w,h);
 for(let i=0;i<1400;i++){c.fillStyle=R()<.5?'#fff8':'#5a3d1255';c.fillRect(R()*w,R()*h,1.5,1.5)}
 c.fillStyle='#4a2f0c';c.textAlign='center';c.font='700 28px Georgia';c.fillText('✦ Golden Ticket ✦',w/2,h/2);c.font='16px Georgia';c.fillText('scratch here',w/2,h/2+30)}
foil();addEventListener('resize',foil);
function reveal(){if(done)return;done=true;sc.style.opacity=0;sc.style.pointerEvents='none';$('#skip').style.display='none';const r=$('#ticket').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,110);chime([523,659,784,1047])}
function scratch(e){const r=sc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;c.globalCompositeOperation='destination-out';c.lineWidth=46;c.lineCap='round';c.beginPath();c.moveTo(...(last||[x,y]));c.lineTo(x+.1,y);c.stroke();last=[x,y];
 if(R()<.3){burst(e.clientX,e.clientY,3);tone(1200+R()*900,.08,.02)}}
sc.onpointerdown=e=>{down=true;last=null;sc.setPointerCapture(e.pointerId);scratch(e)};
sc.onpointermove=e=>{if(down)scratch(e)};
sc.onpointerup=sc.onpointercancel=()=>{down=false;
 /* reveal once about 45% is scratched */
 const d=c.getImageData(0,0,sc.width,sc.height).data;let k=0,t=0;for(let i=3;i<d.length;i+=64){t++;if(d[i]<40)k++}if(k/t>.45)reveal()};
$('#skip').onclick=reveal;

/* lanterns */
let chosen;
const lanterns=WISHES.map((w,i)=>{const b=document.createElement('button');b.className='lantern';b.setAttribute('aria-label','Lantern '+(i+1));
 b.style.cssText=`left:calc(${[4,40,76,20,60,5,75][i%7]}% );top:${[30,10,40,150,140,270,265][i%7]}px;animation-delay:-${i*.8}s`;
 b.onclick=()=>pick(b,w);$('#sky').append(b);return b});
function pick(b,w){lanterns.forEach(l=>l.classList.remove('sel'));chosen=b;b.classList.add('sel');$('#wish').textContent=w;tone(660,.8)}
$('#release').onclick=()=>{let b=chosen&&!chosen.classList.contains('fly')?chosen:lanterns.find(l=>!l.classList.contains('fly'));if(!b)return;
 pick(b,WISHES[lanterns.indexOf(b)]);b.classList.remove('sel');b.classList.add('fly');chime([392,523,659,784]);
 const trail=setInterval(()=>{const r=b.getBoundingClientRect();P.push({x:r.left+r.width/2+R()*14-7,y:r.bottom,vx:0,vy:.6,g:0,life:.8,c:COL[0]})},60);
 setTimeout(()=>clearInterval(trail),4000);setTimeout(()=>b.classList.remove('fly'),7000);chosen=null};

/* polaroids + lightbox */
const ph=i=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="460"><rect width="400" height="460" fill="${['#5b2a55','#1f3b63','#7a3b4c','#1e4f55'][i%4]}"/><text x="200" y="230" fill="#f0d49a" font-size="30" text-anchor="middle" font-family="Georgia">Our photo ${i+1} ♥</text></svg>`);
PHOTOS.forEach((p,i)=>{const d=document.createElement('div');d.className='photo';d.style.setProperty('--r',(i%2?4:-4)+'deg');
 d.innerHTML=`<div class="flip" tabindex="0" role="button"><div class="inner"><div class="face"><img alt="Memory ${i+1}"></div><div class="face back serif"></div></div></div><button>View larger</button>`;
 const img=d.querySelector('img'),f=d.querySelector('.flip');img.onerror=()=>{img.onerror=null;img.src=ph(i)};img.src=p.photo||ph(i);d.querySelector('.back').textContent=p.caption;
 f.onclick=()=>f.classList.toggle('on');f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.onclick()}};
 d.querySelector('button').onclick=()=>{$('#box img').src=img.src;$('#box p').textContent=p.caption;$('#box').style.display='flex';$('#box button').focus()};$('#wall').append(d)});
$('#box').onclick=e=>{if(e.target.tagName!=='IMG')$('#box').style.display='none'};
addEventListener('keydown',e=>{if(e.key==='Escape')$('#box').style.display='none'});

/* hold to charge */
const hold=$('#hold'),sec=hold.parentNode;let holding=false,charge=0,full=false,raf,prev,beat=0;
function tick(t){const dt=Math.min(t-(prev||t),50);prev=t;charge=Math.max(0,Math.min(1,charge+(holding?dt/3000:-dt/900)));sec.style.setProperty('--c',charge);
 if(holding&&t-beat>800-charge*450){beat=t;tone(65,.2,.3);tone(55,.2,.25,.15);navigator.vibrate&&navigator.vibrate(30)}
 if(charge>=1){celebrate();return}if(holding||charge>0)raf=requestAnimationFrame(tick)}
function start(){if(holding)return;if(full){full=false;charge=0}holding=true;prev=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
const stop=()=>holding=false;
function celebrate(){full=true;holding=false;const t=$('#toast');t.textContent=HEART;t.style.display='block';tone(180,.15,.3,0,'square');chime([523,659,784,1047,1319]);
 burst(W/2,H/2,130);burst(W*.2,H*.8,40,'🥂');fireworks(6)}
hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);start()};hold.onpointerup=hold.onpointercancel=hold.onblur=stop;hold.oncontextmenu=e=>e.preventDefault();
hold.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();start()}};hold.onkeyup=stop;

/* letter */
LETTER.forEach(x=>{const p=document.createElement('p');p.textContent=x;$('#letter').append(p)});
$('#env').onclick=()=>{$('#env').classList.add('open');chime([440,554,659]);setTimeout(()=>{$('#env').style.display=$('#envhint').style.display='none';$('#letter').style.display='block'},1100)};

/* WhatsApp click-to-chat (no API, no server) */
$('#send').onclick=()=>{const countryCode=$('#cc').value,raw=$('#mobile').value.trim(),st=$('#status');
 const mobileNumber=raw.replace(/[\s()-]/g,'').replace(/^0+/,'');
 const ok=countryCode==='91'?/^[6-9]\d{9}$/.test(mobileNumber):/^\d{7,12}$/.test(mobileNumber);
 if(!ok){st.textContent=countryCode==='91'?'Enter a 10-digit mobile number, without +91.':'Enter the mobile number without the country code.';return}
 const url=`https://wa.me/${+919241908228}?text=${encodeURIComponent(predefinedMessage)}`;
 window.open(url,'_blank','noopener');
 st.innerHTML=`Your message is ready. Press <b>Send</b> in WhatsApp to deliver it. <a href="${url}" target="_blank" rel="noopener">WhatsApp didn't open? Tap here.</a>`};