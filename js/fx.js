/* Corpo em Foco · efeitos 3D
   - hélice de DNA em 3D desenhada no canvas de fundo (sem bibliotecas)
   - inclinação 3D dos cartões que seguem o mouse
   - parallax do medidor 3D do topo
   - revelação 3D dos elementos ao rolar
   Tudo pausa com a aba escondida e pode ser desligado (modo leve). */
(function(){'use strict';
var d=document,root=d.documentElement,W=window;
var RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=W.matchMedia('(hover: hover) and (pointer: fine)').matches;
var saved=null;try{saved=localStorage.getItem('cf-3d')}catch(e){}
var on=saved?saved!=='off':!RM;
root.classList.toggle('lite',!on);

/* ---------- hélice de DNA em 3D ---------- */
var cv=d.getElementById('bg'),g=cv&&cv.getContext('2d');
var P=[],R=[],NS=0,w=0,h=0,dpr=1,rot=0,vel=0,mx=0,my=0,tmx=0,tmy=0,running=false,lt=0,slow=0,lowN=false;
var rnd=Math.random;
var PAL={green:[80,224,168],sky:[70,190,248],white:[210,235,225]};
function col(c,a,k){return'rgba('+Math.round(c[0]*k)+','+Math.round(c[1]*k)+','+Math.round(c[2]*k)+','+a.toFixed(2)+')'}
function build(){
  var m=w<720?90:w<1100?130:160,dn=w<720?110:w<1100?200:280;if(lowN){m=Math.round(m*.6);dn=Math.round(dn*.5)}
  P=[];R=[];
  for(var i=0;i<m;i++){var t=i/(m-1),y=(t-.5)*3.6,a=t*Math.PI*7;
    for(var sd=0;sd<2;sd++){var an=a+sd*Math.PI,c=sd?PAL.sky:PAL.green;
      P.push({x:Math.cos(an)*.55,y:y,z:Math.sin(an)*.55,s:i%2?0:2.6,cd:col(c,.95,1),cl:col(c,.9,.6)})}
    if(i%3===0)R.push(P.length-2)}
  NS=m*2; /* degrau entre as duas fitas */
  for(var j=0;j<dn;j++){var c2=j%3?PAL.white:PAL.green;
    P.push({x:(rnd()-.5)*7,y:(rnd()-.5)*4.6,z:(rnd()-.5)*4,s:rnd()*1.2+.5,cd:col(c2,.35+rnd()*.35,1),cl:col(c2,.35+rnd()*.3,.5)})}
}
function size(){if(!g)return;var nw=innerWidth,nh=innerHeight,re=nw!==w;w=nw;h=nh;
  dpr=Math.min(W.devicePixelRatio||1,w<720?1:1.5);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);if(re||!P.length)build();if(!running)draw()}
var Q=[];
function draw(){if(!g)return;var dark=root.dataset.theme!=='light';
  g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);
  var so=Math.min(2,(W.scrollY||0)/Math.max(1,h)),wide=w>1020;
  var yaw=rot+mx*.4,pit=.12+my*.12,roll=wide?.55:Math.PI/2-.62;
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(roll),sr=Math.sin(roll);
  var f=wide?h*.82:Math.max(w*1.25,h*.7),ox=w*(wide?.84:.5)+mx*20,oy=h*.5-so*h*.18,cam=3.6,fade=wide?.7:.45;
  for(var i=0,n=P.length;i<n;i++){var p=P[i],x1=p.x*cy-p.z*sy,z1=p.x*sy+p.z*cy,y1=p.y*cp-z1*sp,z2=p.y*sp+z1*cp+cam,q=Q[i]||(Q[i]={});
    if(z2<.3){q.v=0;continue}var k=f/z2,xr=x1*cr-y1*sr,yr=x1*sr+y1*cr;q.X=ox+xr*k;q.Y=oy+yr*k;q.k=k;q.z=z2;q.v=1}
  /* degraus */
  g.lineWidth=1.2;g.strokeStyle=dark?'rgb(75,208,210)':'rgb(8,140,150)';
  for(var r=0;r<R.length;r++){var A=Q[R[r]],B=Q[R[r]+1];if(!A.v||!B.v)continue;
    var al=Math.max(.06,Math.min(.5,(5.2-(A.z+B.z)/2)/4))*fade;g.globalAlpha=al;
    g.beginPath();g.moveTo(A.X,A.Y);g.lineTo(B.X,B.Y);g.stroke()}
  /* as duas fitas (curvas contínuas) */
  g.lineWidth=1.6;
  for(var sd=0;sd<2;sd++){g.strokeStyle=dark?(sd?'rgb(70,190,248)':'rgb(80,224,168)'):(sd?'rgb(2,132,199)':'rgb(15,159,110)');
    for(var j=sd;j+2<NS;j+=2){var U=Q[j],V=Q[j+2];if(!U.v||!V.v)continue;
      var aa=Math.max(.08,Math.min(.85,(5.6-(U.z+V.z)/2)/3.2))*fade;g.globalAlpha=aa;g.beginPath();g.moveTo(U.X,U.Y);g.lineTo(V.X,V.Y);g.stroke()}}
  if(dark)g.globalCompositeOperation='lighter';
  for(var i2=0,n2=P.length;i2<n2;i2++){var p2=P[i2],q2=Q[i2];if(!q2.v||!p2.s)continue;var X=q2.X,Y=q2.Y;if(X<-8||Y<-8||X>w+8||Y>h+8)continue;
    var s=p2.s*q2.k/300;if(s<.6)s=.6;var a2=((6-q2.z)/3.2)*fade;g.globalAlpha=a2<.12?.12:a2>1?1:a2;g.fillStyle=dark?p2.cd:p2.cl;
    if(s>1.8){g.beginPath();g.arc(X,Y,s*.75,0,6.2832);g.fill()}else g.fillRect(X-s/2,Y-s/2,s,s)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
/* no celular a hélice roda a 30 quadros por segundo: metade do trabalho, mesma sensação */
var cap30=W.matchMedia('(max-width: 720px), (pointer: coarse)').matches,acc=0,dms=0,dn=0;
function frame(t){if(!on||d.hidden){running=false;return}
  var dt=lt?Math.min(64,t-lt):16;lt=t;
  if(cap30){acc+=dt;if(acc<30){requestAnimationFrame(frame);return}dt=acc;acc=0}
  if(dt>(cap30?50:34))slow++;else if(slow>0)slow-=.25;
  if(slow>60&&!lowN){lowN=true;build()} /* aparelho lento: menos pontos */
  rot+=dt*(.00025+vel*.0012);vel*=.93;mx+=(tmx-mx)*.045;my+=(tmy-my)*.045;
  var t0=performance.now();draw();dms+=performance.now()-t0;dn++;requestAnimationFrame(frame)}
function kick(){if(on&&!running&&g&&!d.hidden){running=true;lt=0;requestAnimationFrame(frame)}}

/* ---------- mouse: hélice + cena do topo ---------- */
var scene=d.getElementById('scene'),pq=false;
function moveScene(){pq=false;if(!scene||!on)return;scene.style.setProperty('--px',(tmx*16).toFixed(2));scene.style.setProperty('--py',(tmy*-10).toFixed(2))}
if(fine)W.addEventListener('pointermove',function(e){tmx=e.clientX/w*2-1;tmy=e.clientY/h*2-1;if(!pq){pq=true;requestAnimationFrame(moveScene)}},{passive:true});
var ly=W.scrollY;
W.addEventListener('scroll',function(){var y=W.scrollY,dy=Math.abs(y-ly);ly=y;if(dy<400)vel=Math.min(1.2,vel+dy/900);if(!running&&!on)draw()},{passive:true});
W.addEventListener('resize',size);
d.addEventListener('visibilitychange',kick);

/* ---------- inclinação 3D dos cartões ---------- */
var cur=null;
function reset(el){el.classList.remove('hov');el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
if(fine){
  d.addEventListener('pointermove',function(e){var el=e.target.closest?e.target.closest('.tilt'):null;
    if(el!==cur){if(cur)reset(cur);cur=el}
    if(!el||!on)return;var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,m=+el.dataset.tilt||8;
    el.style.setProperty('--ry',((px-.5)*m*2).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-py)*m*2).toFixed(2)+'deg');
    el.style.setProperty('--mx',(px*100).toFixed(1)+'%');el.style.setProperty('--my',(py*100).toFixed(1)+'%');el.classList.add('hov')},{passive:true});
  d.documentElement.addEventListener('pointerleave',function(){if(cur){reset(cur);cur=null}})}

/* ---------- revelação ao rolar ---------- */
var io='IntersectionObserver' in W?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -4% 0px'}):null;
function observe(scope){(scope||d).querySelectorAll('.rv:not(.in)').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')})}

W.FX={
  get on(){return on},
  set:function(v){on=!!v;try{localStorage.setItem('cf-3d',on?'on':'off')}catch(e){}root.classList.toggle('lite',!on);
    if(!on){if(cur){reset(cur);cur=null}if(scene){scene.style.setProperty('--px',0);scene.style.setProperty('--py',0)}draw()}else kick()},
  observe:observe,
  bench:function(n){n=n||200;var t=performance.now();for(var i=0;i<n;i++)draw();return +((performance.now()-t)/n).toFixed(3)},
  stats:function(){var r={desenhoMs:dn?+(dms/dn).toFixed(2):0,quadros:dn,pontos:P.length,dpr:dpr,limite30:cap30,reduzido:lowN};dms=0;dn=0;return r},
  redraw:function(){if(!running)draw()}
};
/* cena do topo fora da tela: pausa as animações */
if(scene&&io){new IntersectionObserver(function(es){scene.classList.toggle('off',!es[0].isIntersecting)}).observe(scene)}
size();kick();
})();
