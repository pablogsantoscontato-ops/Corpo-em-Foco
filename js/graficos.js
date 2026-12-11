/* Corpo em Foco · gráficos em SVG (sem bibliotecas)
   - linha ou barras, com faixa de referência e linha de meta
   - redesenha sozinho quando a largura muda (celular girando, janela redimensionada)
   - nunca desenha mais pontos do que cabem: o agrupamento (dia/semana/mês/ano) é feito antes
   - dica com o valor ao passar o mouse, tocar ou usar as setas do teclado
   - cores vêm do CSS, então mudam junto com o tema claro/escuro */
'use strict';
(function(CF){
const NS='http://www.w3.org/2000/svg';
const fmt=(v,d)=>v==null?'–':v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
/* escala "bonita": 0, 5, 10, 15… */
function ticks(lo,hi,n){if(!(hi>lo)){const p=Math.abs(lo)*.1||1;lo-=p;hi+=p}
  const raw=(hi-lo)/n,mag=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=raw)||10*mag;
  const a=Math.floor(lo/st)*st,b=Math.ceil(hi/st)*st,t=[];for(let v=a;v<=b+st/2;v+=st)t.push(+v.toFixed(10));return{t,a,b,st}}
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};

/* cfg: {tipo:'linha'|'barras', rot:[rótulos curtos], dica:[rótulos completos], series:[{nome,cls,v:[números|null]}],
         un:'kg', dec:1, meta:{v,nome}, faixa:{de,ate,nome}, zero:true, alt:220, vazio:'texto'} */
function desenha(box,cfg){
  const st=box._cf||(box._cf={});st.cfg=cfg;
  if(!st.ro&&'ResizeObserver' in window){let w0=0;st.ro=new ResizeObserver(es=>{const w=Math.round(es[0].contentRect.width);if(w&&Math.abs(w-w0)>2){w0=w;requestAnimationFrame(()=>pinta(box))}});st.ro.observe(box)}
  pinta(box)}
function pinta(box){const st=box._cf,cfg=st.cfg;box.innerHTML='';box.classList.add('chart');
  const n=cfg.rot.length,todos=[];cfg.series.forEach(s=>s.v.forEach(v=>{if(v!=null&&isFinite(v))todos.push(v)}));
  if(!n||!todos.length){box.innerHTML=`<p class="ch-vazio">${cfg.vazio||'Sem registros neste período.'}</p>`;return}
  const W=Math.max(240,box.clientWidth||600),H=cfg.alt||(W<520?200:240),mob=W<520;
  const L=mob?38:46,R=10,T=14,B=26,iw=W-L-R,ih=H-T-B;
  let lo=Math.min(...todos),hi=Math.max(...todos);
  if(cfg.meta&&cfg.meta.v!=null){lo=Math.min(lo,cfg.meta.v);hi=Math.max(hi,cfg.meta.v)}
  if(cfg.faixa&&cfg.tipo==='linha'){/* inclui a faixa só se estiver perto, para não achatar a linha */const sp=(hi-lo)||Math.abs(hi)*.1||1;if(cfg.faixa.de>lo-sp*1.5)lo=Math.min(lo,cfg.faixa.de);if(cfg.faixa.ate<hi+sp*1.5)hi=Math.max(hi,cfg.faixa.ate)}
  if(cfg.zero||cfg.tipo==='barras')lo=Math.min(0,lo);
  const tk=ticks(lo,hi,mob?3:4),y0=tk.a,y1=tk.b,Y=v=>T+ih-(v-y0)/(y1-y0)*ih;
  const bw=iw/n,X=i=>L+bw*(i+.5);
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,width:W,height:H,class:'ch-svg',role:'img','aria-label':cfg.titulo||'Gráfico'});
  /* faixa de referência */
  if(cfg.faixa){const a=Math.max(y0,cfg.faixa.de),b=Math.min(y1,cfg.faixa.ate);if(b>a){el('rect',{x:L,y:Y(b),width:iw,height:Y(a)-Y(b),class:'ch-faixa'},svg);el('text',{x:L+iw-4,y:Y(b)+12,class:'ch-faixa-t','text-anchor':'end'},svg).textContent=cfg.faixa.nome}}
  /* grade e eixo Y */
  const dy=tk.st<1?(tk.st<.1?2:1):0;
  tk.t.forEach(v=>{const y=Y(v);el('line',{x1:L,x2:L+iw,y1:y,y2:y,class:'ch-grade'},svg);el('text',{x:L-6,y:y+3.5,class:'ch-eixo','text-anchor':'end'},svg).textContent=fmt(v,dy)});
  /* eixo X: só os rótulos que cabem */
  const cabe=Math.max(1,Math.floor(iw/(mob?52:64))),passo=Math.ceil(n/cabe);
  for(let i=0;i<n;i+=passo)el('text',{x:X(i),y:H-8,class:'ch-eixo','text-anchor':'middle'},svg).textContent=cfg.rot[i];
  /* séries */
  const ns=cfg.series.length;
  cfg.series.forEach((s,si)=>{
    if(cfg.tipo==='barras'){const g=el('g',{class:'ch-s '+(s.cls||'s1')},svg),w=Math.max(1,Math.min(42,bw*.72/ns)),r=w>8?3:0;
      s.v.forEach((v,i)=>{if(v==null||!v)return;const x=X(i)-w*ns/2+w*si,y=Y(Math.max(v,y0)),h=Math.max(1,Y(0)-y);el('rect',{x,y,width:Math.max(1,w-(ns>1?1:0)),height:h,rx:r,class:'ch-bar'},g)})}
    else{const g=el('g',{class:'ch-s '+(s.cls||'s1')},svg);let d='',area='',seg=[];
      const fecha=()=>{if(seg.length>1)area+=`M${seg[0][0]},${T+ih} `+seg.map(p=>`L${p[0]},${p[1]}`).join(' ')+` L${seg[seg.length-1][0]},${T+ih}Z `;seg=[]};
      s.v.forEach((v,i)=>{if(v==null){if(!cfg.liga)fecha();return}const p=[X(i).toFixed(1),Y(v).toFixed(1)];d+=(seg.length?'L':'M')+p[0]+','+p[1]+' ';seg.push(p)});fecha();
      if(si===0&&area)el('path',{d:area,class:'ch-area'},g);
      el('path',{d,class:'ch-linha'},g);
      const pts=s.v.filter(v=>v!=null).length;
      s.v.forEach((v,i)=>{if(v==null)return;const so=!cfg.liga&&(i===0||s.v[i-1]==null)&&(i===n-1||s.v[i+1]==null);if(pts<=60||so)el('circle',{cx:X(i),cy:Y(v),r:so?3.5:2.6,class:'ch-pt'},g)})}});
  /* meta */
  if(cfg.meta&&cfg.meta.v!=null){const y=Y(cfg.meta.v);el('line',{x1:L,x2:L+iw,y1:y,y2:y,class:'ch-meta'},svg);el('text',{x:L+4,y:y-5,class:'ch-meta-t'},svg).textContent=cfg.meta.nome+': '+fmt(cfg.meta.v,cfg.dec||0)+(cfg.un?' '+cfg.un:'')}
  /* interação */
  const guia=el('line',{x1:0,x2:0,y1:T,y2:T+ih,class:'ch-guia'},svg),marca=el('g',{},svg);guia.style.display='none';
  const tip=document.createElement('div');tip.className='ch-tip';tip.hidden=true;
  box.appendChild(svg);box.appendChild(tip);
  svg.setAttribute('tabindex','0');
  let at=-1;
  function mostra(i){if(i<0||i>=n){esconde();return}at=i;const x=X(i);guia.setAttribute('x1',x);guia.setAttribute('x2',x);guia.style.display='';marca.innerHTML='';
    let h=`<b>${cfg.dica?cfg.dica[i]:cfg.rot[i]}</b>`;
    cfg.series.forEach(s=>{const v=s.v[i];h+=`<span><i class="${s.cls||'s1'}"></i>${s.nome?s.nome+': ':''}${v==null?'sem registro':fmt(v,cfg.dec||0)+(cfg.un?' '+cfg.un:'')}</span>`;
      if(v!=null&&cfg.tipo!=='barras')el('circle',{cx:x,cy:Y(v),r:5,class:'ch-foco '+(s.cls||'s1')},marca)});
    if(cfg.extra&&cfg.extra[i])h+=`<small>${cfg.extra[i]}</small>`;
    tip.innerHTML=h;tip.hidden=false;const bw2=box.clientWidth,tw=tip.offsetWidth,sx=x/W*svg.getBoundingClientRect().width;
    tip.style.left=Math.max(0,Math.min(bw2-tw,sx-tw/2))+'px'}
  function esconde(){at=-1;tip.hidden=true;guia.style.display='none';marca.innerHTML=''}
  const idx=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;return Math.max(0,Math.min(n-1,Math.floor((x-L)/bw)))};
  svg.addEventListener('pointermove',e=>mostra(idx(e)));
  svg.addEventListener('pointerdown',e=>mostra(idx(e)));
  svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')esconde()});
  svg.addEventListener('blur',esconde);
  svg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();let i=at<0?(e.key==='ArrowRight'?0:n-1):at+(e.key==='ArrowRight'?1:-1);mostra(Math.max(0,Math.min(n-1,i)))}else if(e.key==='Escape')esconde()});
}

/* agrupa registros diários em períodos para caber na tela (nunca mais que ~120 pontos) */
function agrupa(de,ate,lista,campos){const D=CF.D,dias=D.diff(de,ate)+1;
  const tipo=dias<=120?'dia':dias<=840?'semana':dias<=3660?'mes':'ano';
  const chave=k=>tipo==='dia'?k:tipo==='semana'?D.semIni(k):tipo==='mes'?k.slice(0,7):k.slice(0,4);
  const ini=[];let c=tipo==='dia'?de:tipo==='semana'?D.semIni(de):tipo==='mes'?de.slice(0,7)+'-01':de.slice(0,4)+'-01-01';
  while(c<=ate){ini.push(c);c=tipo==='dia'?D.add(c,1):tipo==='semana'?D.add(c,7):tipo==='mes'?D.addM(c,1):(+c.slice(0,4)+1)+'-01-01'}
  const pos={};ini.forEach((k,i)=>pos[tipo==='mes'?k.slice(0,7):tipo==='ano'?k.slice(0,4):k]=i);
  const acc=ini.map(()=>({}));
  for(const r of lista){const i=pos[chave(r.k)];if(i==null)continue;for(const f of campos){const v=r[f];if(v==null)continue;const a=acc[i][f]||(acc[i][f]={s:0,n:0});a.s+=v;a.n++}}
  const rot=ini.map(k=>{const d=D.parse(k);return tipo==='dia'?D.dm(k):tipo==='semana'?D.dm(k):tipo==='mes'?D.MESC[d.getMonth()]+(dias>400?'/'+String(d.getFullYear()).slice(2):''):k.slice(0,4)});
  const dica=ini.map(k=>{const d=D.parse(k);if(tipo==='dia')return D.rel(k).replace(/^./,m=>m.toUpperCase());if(tipo==='semana'){const f=D.add(k,6);return'Semana de '+D.dm(k)+' a '+D.dm(f>ate?ate:f)}if(tipo==='mes')return D.MES[d.getMonth()].replace(/^./,m=>m.toUpperCase())+' de '+d.getFullYear();return'Ano de '+k.slice(0,4)});
  return{tipo,rot,dica,acc,ini}}

CF.G={desenha,agrupa,fmt};
})(window.CF);
