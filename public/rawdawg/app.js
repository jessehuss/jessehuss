/* The Raw Dawg Half Marathon — mockup behaviour. No network calls, nothing is saved. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var LAPS=47, KM=21.1;
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var qs=new URLSearchParams(location.search);

/* ---------- Countdown (plug a date into data-date, or preview with ?countdown=2027-07-10T09:00) ---------- */
(function(){
  var el=$('#countdown'); if(!el) return;
  var raw=qs.get('countdown')||el.getAttribute('data-date')||'';
  var target=raw?new Date(raw):null;
  var ok=target&&!isNaN(target.getTime());
  var note=$('#cd-note');
  var u={d:$('[data-u=d]',el),h:$('[data-u=h]',el),m:$('[data-u=m]',el),s:$('[data-u=s]',el)};
  function pad(n){return String(n).padStart(2,'0')}
  if(!ok){ el.classList.add('tbd'); return; }
  note.innerHTML='<span class="sticker sticker-y">Race day</span> '+target.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  function tick(){
    var ms=target.getTime()-Date.now();
    if(ms<=0){u.d.textContent=u.h.textContent=u.m.textContent=u.s.textContent='00';note.textContent='It is race day. Go.';return;}
    var s=Math.floor(ms/1000);
    u.d.textContent=String(Math.floor(s/86400));
    u.h.textContent=pad(Math.floor(s%86400/3600));
    u.m.textContent=pad(Math.floor(s%3600/60));
    u.s.textContent=pad(s%60);
  }
  tick(); setInterval(tick,1000);
})();

/* ---------- Course geometry ---------- */
var track=$('#track');
var N=720, PTS=[], NRM=[];
(function(){
  var L=track.getTotalLength();
  for(var i=0;i<N;i++){var p=track.getPointAtLength(L*i/N);PTS.push([p.x,p.y]);}
  for(var j=0;j<N;j++){
    var a=PTS[(j-2+N)%N], b=PTS[(j+2)%N], dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1;
    NRM.push([-dy/d,dx/d]);
  }
})();
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var LP=[]; (function(){var r=rng(4747);for(var k=0;k<=LAPS;k++)LP.push({b:(r()-.5)*30,a:4+r()*9,ph:r(),f:2+Math.floor(r()*3)});})();
function sstep(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
function at(u){
  if(u<0)u=0; if(u>LAPS)u=LAPS;
  var k=Math.min(LAPS-1,Math.floor(u)), s=u-k, f=s*N, i=Math.floor(f)%N, t=f-Math.floor(f), j=(i+1)%N;
  var p=PTS[i], q=PTS[j], n1=NRM[i], n2=NRM[j];
  var x=p[0]+(q[0]-p[0])*t, y=p[1]+(q[1]-p[1])*t, nx=n1[0]+(n2[0]-n1[0])*t, ny=n1[1]+(n2[1]-n1[1])*t;
  var A=LP[k], B=LP[k+1], b=A.b+(B.b-A.b)*sstep(.9,1,s);
  var o=b+A.a*Math.sin(Math.PI*s)*Math.sin(2*Math.PI*(A.f*s+A.ph));
  return [x+nx*o,y+ny*o];
}
function strokeLap(ctx,k,steps){
  ctx.beginPath();
  for(var i=0;i<=steps;i++){var p=at(k+i/steps); if(i)ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]);}
  ctx.stroke();
}

/* ---------- Lap-snake animation ---------- */
var cv=$('#lapCanvas'), ctx=cv.getContext('2d');
var W=600,H=880, dpr=1;
function size(){
  var r=cv.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
}
var CAPS=[[0,'Feeling great. Hydrated. Optimistic.'],[4,'Easy pace. This is easy. Why did anyone train?'],[9,'The pit stop is once again where you left it.'],[14,'Why is it the same tree again?'],[20,'Your legs have filed a formal complaint.'],[24,'Past the halfway mark. Allegedly.'],[30,'Waved at the pit stop 30 times. It is your best friend now.'],[34,'Negotiating with the banana.'],[38,'This is where souls go to die.'],[42,'Smell that? That is the finish line. Probably.'],[46,'One more. The dawg prevails.'],[47,'Suffer now, brag forever.']];
function caption(lapN,done){ if(done) return 'FINISH. Suffer now, brag forever.'; var c=CAPS[0][1]; for(var i=0;i<CAPS.length-1;i++){ if(lapN>=CAPS[i][0]) c=CAPS[i][1]; } return 'Lap '+lapN+': '+c; }
var lapNum=$('#lapNum'), kmNum=$('#kmNum'), barFill=$('#barFill'), capEl=$('#lapCaption');
var lastCap='';
function hud(u){
  var done=u>=LAPS-0.0001, lapN=done?LAPS:Math.floor(u)+1;
  lapNum.textContent=String(lapN).padStart(2,'0');
  kmNum.textContent=(Math.min(u,LAPS)/LAPS*KM).toFixed(1);
  barFill.style.width=(Math.min(u,LAPS)/LAPS*100).toFixed(1)+'%';
  var c=caption(lapN,done); if(c!==lastCap){capEl.textContent=c;lastCap=c;}
}
function draw(u,t){
  var s=cv.width/W; ctx.setTransform(s,0,0,s,0,0); ctx.clearRect(0,0,W,H);
  ctx.lineCap='round'; ctx.lineJoin='round';
  var full=Math.min(LAPS,Math.floor(u));
  /* trails of completed laps: the scribble builds up */
  ctx.strokeStyle='rgba(252,76,2,.14)'; ctx.lineWidth=2.2;
  for(var k=0;k<full;k++) strokeLap(ctx,k,110);
  if(u>=LAPS){ drawHead(u,t,true); return; }
  /* current lap so far, faint */
  ctx.strokeStyle='rgba(252,76,2,.24)'; ctx.lineWidth=2.2;
  ctx.beginPath(); var k0=full; var steps=Math.max(2,Math.ceil((u-k0)*110));
  for(var i=0;i<=steps;i++){var p=at(k0+(u-k0)*i/steps); if(i)ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]);}
  ctx.stroke();
  drawHead(u,t,false);
}
function drawHead(u,t,done){
  var M=80, TAIL=0.3, prev=null;
  if(!done){
    for(var j=0;j<M;j++){
      var uu=u-TAIL*(j/M); if(uu<0) break;
      var p=at(uu), tt=j/M, ph=Math.sin(j*.42-t*9)*3.4*tt;
      var k=Math.min(LAPS-1,Math.floor(uu)), s=uu-k, f=Math.floor(s*N)%N, n=NRM[f];
      var x=p[0]+n[0]*ph, y=p[1]+n[1]*ph;
      if(prev){
        var al=Math.pow(1-tt,1.3);
        ctx.strokeStyle='rgba(255,110,20,'+(al*.28).toFixed(3)+')'; ctx.lineWidth=(2+(1-tt)*9)*2.1; ctx.beginPath(); ctx.moveTo(prev[0],prev[1]); ctx.lineTo(x,y); ctx.stroke();
        ctx.strokeStyle='rgba(255,'+Math.round(210-110*tt)+','+Math.round(90-70*tt)+','+al.toFixed(3)+')';
        ctx.lineWidth=2+(1-tt)*8; ctx.beginPath(); ctx.moveTo(prev[0],prev[1]); ctx.lineTo(x,y); ctx.stroke();
      }
      prev=[x,y];
    }
  }
  var h=at(u);
  ctx.save(); ctx.shadowColor='rgba(252,76,2,.95)'; ctx.shadowBlur=18;
  ctx.fillStyle='#FC4C02'; ctx.beginPath(); ctx.arc(h[0],h[1],8.5,0,7); ctx.fill(); ctx.restore();
  ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(h[0],h[1],8.5,0,7); ctx.stroke();
}

var u=0, playing=false, speed=1, lastT=0, raf=0, tSec=0, doneHold=0;
function lapDur(k){return 0.78+0.72*(k/LAPS)+(k>=36&&k<=40?0.25:0)}
function frame(now){
  if(!playing){return}
  var dt=Math.min(.05,(now-lastT)/1000); lastT=now; tSec+=dt;
  if(u>=LAPS){ doneHold+=dt; if(doneHold>3.2){u=0;doneHold=0;} }
  else { u=Math.min(LAPS,u+dt*speed/lapDur(Math.min(LAPS-1,Math.floor(u)))); }
  draw(u,tSec); hud(u);
  raf=requestAnimationFrame(frame);
}
function play(){ if(playing) return; playing=true; lastT=performance.now(); raf=requestAnimationFrame(frame); }
function pause(){ playing=false; cancelAnimationFrame(raf); }
function setLap(v){ pause(); u=Math.max(0,Math.min(LAPS,v)); size(); draw(u,tSec); hud(u); }
window.rawdawgMap={setLap:setLap,play:play,pause:pause};

size();
new ResizeObserver(function(){ size(); draw(u,tSec); }).observe(cv);
var frozen=qs.get('lap');
if(frozen!==null){ setLap(parseFloat(frozen)||0); }
else if(reduce){ setLap(LAPS); $('#rmNote').hidden=false; }
else {
  draw(0,0); hud(0);
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ if(!manualPause) play(); } else pause(); }); },{threshold:.35});
  io.observe($('#mapCard'));
}
var manualPause=false;
$('#btnReplay').addEventListener('click',function(){ $('#rmNote').hidden=true; manualPause=false; u=0;doneHold=0; if(!playing){size();play();} });
var btnSpeed=$('#btnSpeed');
btnSpeed.addEventListener('click',function(){ speed=speed===1?4:1; btnSpeed.textContent='Speed: '+speed+'x'; btnSpeed.setAttribute('aria-pressed',speed!==1); });
$('#btnSkip').addEventListener('click',function(){ $('#rmNote').hidden=true; u=37;doneHold=0; size(); if(!playing)play(); });

/* ---------- Finish card + mini card (47-lap scribble) ---------- */
var GEO={"PARK":"M-300 -300H165L175 58L430 62L770 778L-300 908Z","ROAD":"M-300 911L900 772","PATHS":["M125 -20L150 60L118 150","M640 -50L381 50L375 97L360 295L349 410L332 775L344 900"],"houses":[[182,8,44,38],[236,8,44,38],[290,8,44,38],[344,8,44,38],[398,8,44,38],[490.24581005586595,92,62,40],[517.7877094972067,150,62,40],[545.3296089385475,208,62,40],[572.8715083798883,266,62,40],[600.413407821229,324,62,40],[627.9553072625698,382,62,40],[655.4972067039106,440,62,40],[683.0391061452514,498,62,40],[710.5810055865921,556,62,40],[738.122905027933,614,62,40],[765.6648044692738,672,62,40]]};
function scribble(canvas,pad,glow,top,bot){
  var r=canvas.getBoundingClientRect(); if(!r.width) return;
  top=top||0; bot=bot||0;
  var d=Math.min(window.devicePixelRatio||1,2); canvas.width=Math.round(r.width*d); canvas.height=Math.round(r.height*d);
  var c=canvas.getContext('2d'), cw=canvas.width, ch=canvas.height, y0=ch*top, y1=ch*(1-bot), ah=y1-y0;
  var bx0=70,bx1=515,by0=115,by1=785, sc=Math.min((cw-pad*2*d)/(bx1-bx0),(ah-pad*2*d)/(by1-by0));
  var tx=(cw-(bx1-bx0)*sc)/2-bx0*sc, ty=y0+(ah-(by1-by0)*sc)/2-by0*sc;
  c.fillStyle='#0d0f10'; c.fillRect(0,0,cw,ch);
  c.setTransform(sc,0,0,sc,tx,ty);
  /* park, houses, road, paths */
  var P=new Path2D(GEO.PARK); c.fillStyle='#132017'; c.fill(P); c.strokeStyle='#1d3324'; c.lineWidth=2; c.stroke(P);
  c.fillStyle='#181c1f'; c.strokeStyle='#262b30'; c.lineWidth=1.5;
  GEO.houses.forEach(function(q){ c.fillRect(q[0],q[1],q[2],q[3]); c.strokeRect(q[0],q[1],q[2],q[3]); });
  c.lineCap='butt'; c.strokeStyle='#262c31'; c.lineWidth=34; c.stroke(new Path2D(GEO.ROAD));
  c.setLineDash([8,7]); c.strokeStyle='rgba(63,125,82,.7)'; c.lineWidth=4; GEO.PATHS.forEach(function(p){ c.stroke(new Path2D(p)); }); c.setLineDash([]);
  c.lineCap='round'; c.lineJoin='round';
  if(glow){ c.strokeStyle='rgba(252,76,2,.05)'; c.lineWidth=5; for(var k=0;k<LAPS;k++) strokeLap(c,k,140); }
  c.strokeStyle='rgba(240,80,20,.6)'; c.lineWidth=1; for(var k2=0;k2<LAPS;k2++) strokeLap(c,k2,140);
  var h=at(LAPS-0.0001), s0=at(0);
  c.fillStyle='#fff'; c.beginPath(); c.arc(s0[0],s0[1],6,0,7); c.fill();
  c.save(); c.shadowColor='#FC4C02'; c.shadowBlur=16; c.fillStyle='#FC4C02'; c.strokeStyle='#fff'; c.lineWidth=3; c.beginPath(); c.arc(h[0],h[1],8.5,0,7); c.fill(); c.stroke(); c.restore();
}
function drawCards(){ scribble($('#cardCanvas'),12,false,.14,.27); }
drawCards();
new ResizeObserver(drawCards).observe($('#cardCanvas'));
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(drawCards);

var tn=$('#tryName'), tt=$('#tryTime'), cName=$('#cardName'), cTime=$('#cardTime'), cPace=$('#cardPace'), cDist=$('#cardDist'), hint=$('#tryHint');
var HINT='Pace is worked out from 21.1 km. Leave it empty to see the Year 1 sample.';
function sample(){ cDist.textContent='21.11 km'; cPace.innerHTML='6:24<small>/km</small>'; cTime.textContent='2h 15m'; }
tn.addEventListener('input',function(){ var v=tn.value.trim().toUpperCase(); cName.textContent=v||'YOUR NAME'; });
tt.addEventListener('input',function(){
  var v=tt.value.trim(), m=v.match(/^(\d{1,2}):([0-5]\d):([0-5]\d)$/);
  if(!m){ if(!v){ sample(); hint.textContent=HINT; } else hint.textContent='Use h:mm:ss, like 2:15:06.'; return; }
  var secs=(+m[1])*3600+(+m[2])*60+(+m[3]); if(!secs){ return; }
  var p=secs/KM, pm=Math.floor(p/60), ps=Math.round(p%60); if(ps===60){pm++;ps=0}
  cDist.textContent='21.1 km'; cTime.textContent=(+m[1])+'h '+(+m[2])+'m'; cPace.innerHTML=pm+':'+String(ps).padStart(2,'0')+'<small>/km</small>'; hint.textContent=HINT;
});
var bf=$('#btnFounder'), bibEl=$('.bib');
bf.addEventListener('click',function(){ var on=!bibEl.classList.contains('founder'); bibEl.classList.toggle('founder',on); bf.setAttribute('aria-pressed',on); bf.textContent=on?'Hide founders badge':'Show founders badge'; });
if(qs.get('founder')==='1') bf.click();

/* ---------- Sticky Register button (phone): shows once the hero CTA scrolls away, hides while the form is on screen ---------- */
(function(){
  var btn=$('#stickyReg'), cta=$('.cta-row'), reg=$('#register'); if(!btn||!cta||!reg) return;
  var ticking=false;
  function upd(){ ticking=false; var vh=window.innerHeight, c=cta.getBoundingClientRect(), r=reg.getBoundingClientRect();
    var ctaVis=c.bottom>0&&c.top<vh, regVis=r.top<vh*0.7&&r.bottom>vh*0.3, show=!ctaVis&&!regVis;
    btn.classList.toggle('show',show); btn.setAttribute('aria-hidden',show?'false':'true'); btn.tabIndex=show?0:-1; }
  function q(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } }
  window.addEventListener('scroll',q,{passive:true}); window.addEventListener('resize',q); upd();
})();

/* ---------- Registration form (mockup: local only) ---------- */
(function(){
  var dots=$('.spots-dots'); for(var i=0;i<25;i++) dots.appendChild(document.createElement('i'));
  var f=$('#regForm'), msg=$('#regMsg');
  f.addEventListener('submit',function(e){
    e.preventDefault(); var bad=[];
    ['fName','fEmail','fSize'].forEach(function(id){ var el=document.getElementById(id), fld=el.closest('.field'); var ok=el.value&&el.checkValidity(); fld.classList.toggle('bad',!ok); if(!ok) bad.push(id); });
    msg.hidden=false;
    if(bad.length){ msg.className='form-msg err'; msg.textContent='Almost. Fill in your name, email and shirt size.'; document.getElementById(bad[0]).focus(); return; }
    msg.className='form-msg'; msg.textContent='Mockup only: nothing was sent or saved. In the real thing you would get payment details next.';
  });
})();
})();
