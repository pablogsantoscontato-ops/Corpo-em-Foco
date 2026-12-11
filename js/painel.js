/* Corpo em Foco · painel, registro, gráficos, calendário, metas e configurações
   Usa CF.D (datas), CF.S (dados), CF.IO (arquivos) e CF.G (gráficos).
   Cada página se redesenha quando aberta e quando os dados mudam. */
'use strict';
(function(){
const C=window.CF,D=C.D,ST=C.S,G=C.G,IO=C.IO;
const f1=v=>fm(v,1),f0=v=>fm(v,0);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const ICO={
  peso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0l-3 3"/></svg>',
  imc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l3-5"/></svg>',
  agua:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  ex:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v5M6 12l3-3.5 4 1 3 3.5 3 .5M11 15l2-5.5"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  fogo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/></svg>'};

/* ================= aviso com "Desfazer" e confirmação ================= */
let tT=0;
function toast(msg,undo){const t=$('toast');$('toastT').textContent=msg;const u=$('toastU');u.hidden=!undo;u.onclick=()=>{hideT();undo()};t.hidden=false;t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(tT);tT=setTimeout(hideT,undo?7000:4000)}
function hideT(){$('toast').hidden=true}
document.addEventListener('cf:aviso',e=>toast(e.detail));
function ask(tit,txt,ok,perigo){return new Promise(res=>{const d=$('dlg'),b=$('dlgOk'),last=document.activeElement;$('dlgT').textContent=tit;$('dlgX').textContent=txt;b.textContent=ok||'Confirmar';b.className='btn '+(perigo?'danger':'pri');
  d.hidden=false;requestAnimationFrame(()=>d.classList.add('open'));setTimeout(()=>b.focus(),50);
  const fim=v=>{d.classList.remove('open');d.hidden=true;d.removeEventListener('click',cl);removeEventListener('keydown',kd,true);if(last&&last.focus)last.focus({preventScroll:true});res(v)};
  const cl=e=>{if(e.target.closest('[data-no]'))fim(false)};const kd=e=>{if(e.key==='Escape'){e.stopPropagation();fim(false)}};
  b.onclick=()=>fim(true);d.addEventListener('click',cl);addEventListener('keydown',kd,true)})}
C.toast=toast;C.ask=ask;

/* ================= utilidades de formulário ================= */
const DIG=n=>v=>v.replace(/\D/g,'').slice(0,n);
function mask(el,fn){el.addEventListener('input',()=>{const o=el.value,n=fn(o);if(n!==o){const back=o.length-(el.selectionEnd??o.length);el.value=n;const p=Math.max(0,n.length-back);try{el.setSelectionRange(p,p)}catch(e){}}const f=el.closest('.f');if(f&&f.classList.contains('bad'))err(el.id)})}
function err(id,m){const el=$(id),f=el&&el.closest('.f');if(f)f.classList.toggle('bad',!!m);const e=$('e-'+id);if(e)e.textContent=m||''}
const lerN=v=>{const t=String(v).trim().replace(',','.').replace(/\.$/,'');return t===''?null:(/^\d+(\.\d+)?$/.test(t)?+t:NaN)};
function campo(id,min,max,msg){const v=lerN($(id).value);if(v===null){err(id);return{v:null,ok:true}}if(!(v>=min&&v<=max)){err(id,msg);return{v:null,ok:false}}err(id);return{v,ok:true}}
const fmtIn=(v,dec)=>v==null?'':(dec?String(v).replace('.',','):String(v));
function segSet(box,v){box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))))}
function segVal(box){const b=box.querySelector('[aria-pressed=true]');return b?b.dataset.v:null}
const nomeCat=b=>cls(b)[1];

/* ================= PAINEL ================= */
let semBanner=false;
function painel(){const h=D.hoje(),p=ST.d.perfil,ks=ST.chaves();
  $('pnData').textContent=cap(D.SEM[D.dow(h)])+(D.dow(h)>0&&D.dow(h)<6?'-feira':'')+', '+D.longa(h).replace(/ de \d{4}$/,'');
  $('pnOla').textContent=hello().replace('!','')+(p.nome?', '+p.nome:'')+'!';
  const B=$('pnBody');
  if(!ks.length&&!p.altura){$('pnSub').textContent='Vamos começar? Leva menos de um minuto.';B.innerHTML=boasVindas();ligaBV();return}
  $('pnSub').textContent=ks.length?`${ks.length} ${ks.length===1?'dia registrado':'dias registrados'} desde ${D.curta(ks[0])}.`:'Seu perfil está pronto. Registre seu primeiro dia!';
  const hj=ST.dia(h)||{},pu=ST.ultimo('peso'),meta=ST.metaAgua(),msE=ST.d.metas.exSemana;
  const semI=D.semIni(h),exS=ST.entre(semI,h).reduce((a,r)=>a+(r.ex||0),0);
  let html='';
  if(!semBanner&&ks.length>=10&&Date.now()-ST.d.cfg.ultBackup>30*864e5)html+=`<div class="banner"><span>Faz um tempo que você não baixa uma cópia de segurança. Ela protege seus registros se o navegador for limpo.</span><span class="cf-btns"><button class="btn pri sm" type="button" data-bk>Baixar cópia</button><button class="btn ghost sm" type="button" data-bk0>Depois</button></span></div>`;
  /* cartões principais */
  let pesoK='<p class="k-v">–</p><p class="k-s">Registre seu peso</p>',imcK='<p class="k-v">–</p><p class="k-s">'+(p.altura?'Registre seu peso':'Informe sua altura em <a href="#metas">Metas</a>')+'</p>';
  if(pu){const ant=ST.ultimo('peso',D.add(pu.k,-30)),dif=ant&&ant.k!==pu.k?pu.v-ant.v:null,mp=ST.d.metas.peso;
    const bom=dif!=null&&mp!=null&&Math.sign(dif)===Math.sign(mp-ant.v);
    pesoK=`<p class="k-v">${f1(pu.v)}<small>kg</small></p><p class="k-s">${cap(D.rel(pu.k))}${dif!=null?` · <span class="${bom?'up-g':'neu'}">${dif>0?'+':dif<0?'−':''}${f1(Math.abs(dif))} kg</span> desde ${D.dm(ant.k)}`:''}</p>`;
    const b=ST.imc(pu.v);if(b){const c=cls(b);imcK=`<p class="k-v">${f1(b)}</p><p class="k-s"><span style="color:${c[2]};font-weight:700">${c[1]}</span>${ST.idade()!=null&&ST.idade()<18?' · use curvas de crescimento':''}</p>`}}
  const pa=Math.min(1,(hj.agua||0)/meta),pe=msE?Math.min(1,exS/msE):0;
  html+=`<div class="kpis">
    <div class="kpi"><p class="k-t">${ICO.peso}Peso atual</p>${pesoK}</div>
    <div class="kpi"><p class="k-t">${ICO.imc}IMC</p>${imcK}</div>
    <div class="kpi"><p class="k-t">${ICO.agua}Água hoje</p><p class="k-v">${f0(hj.agua||0)}<small>/ ${f0(meta)} ml</small></p><div class="bar-p"><i style="width:${pa*100}%"></i></div><div class="qadd" data-q="agua"><button type="button" data-n="250">+250</button><button type="button" data-n="500">+500</button><button type="button" data-n="-250" aria-label="Tirar 250 ml">−250</button></div></div>
    <div class="kpi"><p class="k-t">${ICO.ex}Exercício na semana</p><p class="k-v">${exS}<small>/ ${msE} min</small></p><div class="bar-p"><i style="width:${pe*100}%"></i></div><div class="qadd" data-q="ex"><button type="button" data-n="15">+15 min</button><button type="button" data-n="30">+30 min</button></div></div></div>`;
  /* semana e sequência */
  let seq=0,c=hj&&ST.dia(h)?h:D.add(h,-1);while(ST.dia(c)){seq++;c=D.add(c,-1)}
  const wk=[...Array(7)].map((_,i)=>{const k=D.add(semI,i),d=ST.dia(k);return`<div class="${k===h?'td':''}">${D.SEMC[D.dow(k)]}<i class="${d?(d.agua>=meta||d.ex>0?'ok':'mid'):''}" title="${D.curta(k)}${d?': registrado':''}"></i></div>`}).join('');
  const mes=ks.filter(k=>k.slice(0,7)===h.slice(0,7)).length;
  html+=`<div class="pn-grid"><div class="card ch-card"><h2>Peso nos últimos 90 dias</h2><p class="sub">${ST.d.metas.peso?'Linha tracejada: sua meta.':'Defina uma meta de peso em Metas para vê-la aqui.'}</p><div id="pnCh1"></div></div>
    <div class="card"><h2>Esta semana</h2><div class="week">${wk}</div><p class="k-s" style="margin-top:14px;color:var(--mu);font-size:13.5px">Verde forte: bateu a água ou se exercitou. Verde claro: registrou.</p>
    <div class="kpis" style="grid-template-columns:1fr 1fr;margin:14px 0 0"><div class="kpi" style="padding:14px"><p class="k-t">${ICO.fogo}Sequência</p><p class="k-v">${seq}<small>${seq===1?'dia':'dias'}</small></p></div><div class="kpi" style="padding:14px"><p class="k-t">Neste mês</p><p class="k-v">${mes}<small>${mes===1?'dia':'dias'}</small></p></div></div></div></div>
    <div class="ch-grid" style="margin-top:0"><div class="card ch-card"><h2>Água nos últimos 14 dias</h2><p class="sub">Meta diária: ${f0(meta)} ml</p><div id="pnCh2"></div></div><div class="card ch-card"><h2>Exercício nas últimas 8 semanas</h2><p class="sub">Meta semanal: ${msE} min</p><div id="pnCh3"></div></div></div>
    <div class="card" style="margin-top:16px"><div class="hl-h"><h2 style="margin:0;font-size:17px">Registro de hoje</h2><a class="btn ghost sm" href="#registrar" data-ed="${h}">${ST.dia(h)?'Editar hoje':'Registrar hoje'}</a></div>${ST.dia(h)?tagsDia(ST.dia(h)):'<p class="sub" style="margin:10px 0 0">Nada registrado hoje ainda.</p>'}</div>`;
  B.innerHTML=html;
  /* gráficos do painel */
  const de=D.add(h,-89),ag=G.agrupa(de,h,ST.entre(de,h),['peso']);
  G.desenha($('pnCh1'),{tipo:'linha',rot:ag.rot,dica:ag.dica,series:[{nome:'Peso',v:ag.acc.map(a=>a.peso?a.peso.s/a.peso.n:null)}],liga:1,un:'kg',dec:1,meta:ST.d.metas.peso?{v:ST.d.metas.peso,nome:'Meta'}:null,vazio:'Registre seu peso para ver a evolução aqui.',titulo:'Peso nos últimos 90 dias'});
  const d14=D.add(h,-13),a14=G.agrupa(d14,h,ST.entre(d14,h),['agua']);
  G.desenha($('pnCh2'),{tipo:'barras',rot:a14.rot,dica:a14.dica,series:[{nome:'Água',cls:'s2',v:a14.acc.map(a=>a.agua?a.agua.s:null)}],un:'ml',meta:{v:meta,nome:'Meta'},vazio:'Registre a água do dia para ver aqui.',titulo:'Água nos últimos 14 dias'});
  const w0=D.add(semI,-49),wr=[...Array(8)].map((_,i)=>D.add(w0,i*7)),wl=ST.entre(w0,h);
  G.desenha($('pnCh3'),{tipo:'barras',rot:wr.map(D.dm),dica:wr.map(k=>'Semana de '+D.dm(k)+' a '+D.dm(D.add(k,6))),series:[{nome:'Exercício',v:wr.map(k=>{const e=D.add(k,6);const t=wl.filter(r=>r.k>=k&&r.k<=e).reduce((a,r)=>a+(r.ex||0),0);return t||null})}],un:'min',meta:msE?{v:msE,nome:'Meta'}:null,vazio:'Registre exercícios para ver aqui.',titulo:'Exercício por semana'});
}
function boasVindas(){return`<div class="card welcome"><div><p class="eyebrow"><i></i>Boas-vindas</p><h2>Seu espaço para acompanhar o corpo com <span class="grad">calma</span>.</h2><p class="sub">Registre peso, água, exercício e como você se sentiu. O site mostra gráficos, calendário e metas, e tudo fica guardado só neste navegador.</p><ul class="badges" style="margin-top:18px"><li>Edite ou apague qualquer dia</li><li>Gráficos de 7 dias a 30 anos</li><li>Cópia de segurança e planilha</li></ul></div>
  <div class="form" style="margin:0"><div class="f full"><label for="bvNome">Como podemos te chamar? <small class="op">(opcional)</small></label><input id="bvNome" class="txt" maxlength="30" autocomplete="off" placeholder="Seu nome ou apelido"></div>
  <div class="f full"><span class="lab" id="bvSexL">Sexo biológico</span><div class="seg" id="bvSex" role="group" aria-labelledby="bvSexL"><button type="button" data-v="f" aria-pressed="true">Feminino</button><button type="button" data-v="m" aria-pressed="false">Masculino</button></div></div>
  <div class="f"><label for="bvNasc">Nascimento</label><input type="date" id="bvNasc" class="dt"></div>
  <div class="f"><label for="bvAlt">Altura</label><div class="inp"><input id="bvAlt" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1,70"><span>m</span></div><div class="err" id="e-bvAlt"></div></div>
  <div class="f full"><label for="bvPeso">Peso de hoje <small class="op">(opcional)</small></label><div class="inp"><input id="bvPeso" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="70,5"><span>kg</span></div><div class="err" id="e-bvPeso"></div></div>
  <div class="f full"><button class="btn pri" type="button" id="bvOk">Começar a acompanhar</button></div></div></div>`}
function ligaBV(){const h=D.hoje();$('bvNasc').max=h;$('bvNasc').min=(new Date().getFullYear()-120)+'-01-01';mask($('bvAlt'),MASK.h);mask($('bvPeso'),MASK.w);
  $('bvSex').onclick=e=>{const b=e.target.closest('button');if(b)segSet($('bvSex'),b.dataset.v)};
  /* aproveita o que já foi digitado na calculadora */
  if($('h').value)$('bvAlt').value=$('h').value;if($('w').value)$('bvPeso').value=$('w').value;segSet($('bvSex'),S.sex);
  $('bvOk').onclick=()=>{let a=campo('bvAlt',.5,2.5,'Use uma altura entre 0,50 e 2,50 m.'),w=campo('bvPeso',10,350,'Use um peso entre 10 e 350 kg.');
    if(a.v===null&&a.ok){err('bvAlt','Informe sua altura, tipo 1,70.');a.ok=false}
    if(!a.ok||!w.ok){shake($('bvOk'));return}
    const n=$('bvNasc').value;
    ST.perfil({nome:$('bvNome').value,sexo:segVal($('bvSex')),altura:Math.round(a.v*1000)/10,nasc:D.ok(n)&&n<=h?n:''});
    if(w.v)ST.setDia(h,{...(ST.dia(h)||{}),peso:w.v});
    toast('Tudo pronto! Seu painel começou.');painel()}}
function tagsDia(d){const t=[];if(d.peso!=null)t.push(`Peso <b>${f1(d.peso)} kg</b>`);if(d.cintura!=null)t.push(`Cintura <b>${f1(d.cintura)} cm</b>`);if(d.agua!=null)t.push(`Água <b>${f0(d.agua)} ml</b>`);
  if(d.ex!=null)t.push(`Exercício <b>${d.ex} min</b>${d.exTipo?' · '+esc(d.exTipo):''}`);else if(d.exTipo)t.push(esc(d.exTipo));if(d.ref!=null)t.push(`Refeições <b>${d.ref}</b>`);if(d.disp!=null)t.push(`Disposição <b>${ST.DISP[d.disp].toLowerCase()}</b>`);
  return`<div class="tags">${t.map(x=>`<span>${x}</span>`).join('')}</div>`+(d.nota?`<p class="hl-n">${esc(d.nota)}</p>`:'')}
$('pnBody').addEventListener('click',e=>{const q=e.target.closest('.qadd[data-q] button');
  if(q){const k=D.hoje(),campo=q.parentNode.dataset.q,n=+q.dataset.n,r=ST.somaDia(k,campo,n);toast(campo==='agua'?(n>0?`+${n} ml de água`:`${n} ml de água`):`+${n} min de exercício`,()=>ST.restaura(k,r.antes));return}
  if(e.target.closest('[data-bk]')){baixaJson();semBanner=true;painel();return}
  if(e.target.closest('[data-bk0]')){semBanner=true;painel();return}
  const ed=e.target.closest('[data-ed]');if(ed){e.preventDefault();editar(ed.dataset.ed)}});

/* ================= REGISTRAR ================= */
const R={k:D.hoje(),ref:null,disp:null,sujo:false,per:30,busca:'',lim:30};
$('rRef').innerHTML=[0,1,2,3,4,5,6,7,8].map(n=>`<button type="button" data-n="${n}" aria-pressed="false" aria-label="${n===8?'8 ou mais':n} refeições">${n===8?'8+':n}</button>`).join('');$('rRef').classList.add('c9');
const DCOR=['','#e5534b','#f08a4b','#f2b84b','#5fd3a0','#34c88a'];
$('rDisp').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-pressed="false"><i style="--c:${DCOR[n]}"></i>${ST.DISP[n]}</button>`).join('');
mask($('rPeso'),MASK.w);mask($('rCint'),MASK.w);mask($('rAgua'),DIG(5));mask($('rEx'),DIG(4));
$('rData').max=D.hoje();$('rData').min='1900-01-01';
document.querySelectorAll('#p-registrar .qadd').forEach(q=>q.onclick=e=>{const b=e.target.closest('button');if(!b)return;const el=$(q.dataset.for),v=(lerN(el.value)||0)+ +b.dataset.n;el.value=String(Math.min(+el.maxLength>4?20000:1440,v));R.sujo=true;prevR()});
$('rRef').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;R.ref=R.ref===n?null:n;$('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.ref)));R.sujo=true};
$('rDisp').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;R.disp=R.disp===n?null:n;$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.disp)));R.sujo=true};
['rPeso','rCint','rAgua','rEx','rTipo','rNota'].forEach(id=>$(id).addEventListener('input',()=>{R.sujo=true;prevR()}));
$('rNota').addEventListener('input',()=>{$('rNotaC').textContent=$('rNota').value.length+'/500'});
function carrega(k){R.k=k;R.sujo=false;$('rData').value=k;const d=ST.dia(k)||{};
  $('rPeso').value=fmtIn(d.peso,1);$('rCint').value=fmtIn(d.cintura,1);$('rAgua').value=fmtIn(d.agua,0);$('rEx').value=fmtIn(d.ex,0);$('rTipo').value=d.exTipo||'';$('rNota').value=d.nota||'';$('rNotaC').textContent=(d.nota||'').length+'/500';
  R.ref=d.ref!=null?Math.min(8,d.ref):null;R.disp=d.disp||null;
  $('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.ref)));$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.disp)));
  ['rPeso','rCint','rAgua','rEx'].forEach(id=>err(id));
  $('rStatus').textContent=ST.dia(k)?'Editando o registro de '+D.rel(k):'Novo registro para '+D.rel(k);$('rDel').hidden=!ST.dia(k);
  prevR();lista()}
function prevR(){const w=lerN($('rPeso').value),a=lerN($('rAgua').value),p=[];
  if(w&&w>=10&&w<=350&&ST.d.perfil.altura){const b=ST.imc(w);p.push(`IMC do dia: <b>${f1(b)}</b> (${nomeCat(b).toLowerCase()})`)}
  if(a&&a>0)p.push(`Água: <b>${Math.round(a/ST.metaAgua()*100)}%</b> da meta`);
  $('rPrev').innerHTML=p.join(' · ')}
function leR(){const w=campo('rPeso',10,350,'Use um peso entre 10 e 350 kg.'),c=campo('rCint',30,250,'Use uma cintura entre 30 e 250 cm.'),a=campo('rAgua',0,20000,'Até 20.000 ml.'),x=campo('rEx',0,1440,'Até 1.440 min (24 horas).');
  if(!w.ok||!c.ok||!a.ok||!x.ok)return null;
  return{peso:w.v,cintura:c.v,agua:a.v,ex:x.v,exTipo:$('rTipo').value,ref:R.ref,disp:R.disp,nota:$('rNota').value}}
$('rData').addEventListener('change',async()=>{const k=$('rData').value;if(!D.ok(k)||k>D.hoje()){$('rData').value=R.k;toast('Escolha uma data até hoje.');return}
  if(R.sujo&&k!==R.k&&!(await ask('Descartar alterações?','Você mudou campos deste dia e ainda não salvou.','Descartar',true))){$('rData').value=R.k;return}carrega(k)});
$('rSalva').onclick=()=>{const o=leR();if(!o){const b=document.querySelector('#p-registrar .f.bad input');if(b){shake(b);b.focus()}return}
  if(!ST.limpaDia(o)){if(ST.dia(R.k)){$('rDel').click();return}toast('Preencha pelo menos um campo para salvar.');shake($('rSalva'));return}
  const k=R.k,r=ST.setDia(k,o);R.sujo=false;toast(r.antes?'Registro atualizado.':'Dia salvo!',()=>{ST.restaura(k,r.antes);carrega(k)});carrega(k)};
$('rLimpa').onclick=()=>{['rPeso','rCint','rAgua','rEx','rTipo','rNota'].forEach(id=>$(id).value='');R.ref=R.disp=null;$('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));$('rNotaC').textContent='0/500';R.sujo=!!ST.dia(R.k);prevR()};
$('rDel').onclick=async()=>{const k=R.k;if(!ST.dia(k))return;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;
  const r=ST.delDia(k);toast('Registro excluído.',()=>{ST.restaura(k,r.antes);carrega(k)});carrega(k)};
/* histórico */
$('hPer').onclick=e=>{const b=e.target.closest('button');if(!b)return;R.per=+b.dataset.d;R.lim=30;$('hPer').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));lista()};
$('hBusca').oninput=()=>{R.busca=norm($('hBusca').value.trim());R.lim=30;lista()};
$('hMais').onclick=()=>{R.lim+=30;lista()};
function lista(){const h=D.hoje(),de=R.per?D.add(h,-(R.per-1)):'1900-01-01';let l=ST.entre(de,h).reverse();
  if(R.busca)l=l.filter(r=>norm((r.nota||'')+' '+(r.exTipo||'')).includes(R.busca));
  const ul=$('hList');
  if(!l.length){ul.innerHTML=`<li class="vazio"><b>${R.busca?'Nada encontrado':'Nenhum registro neste período'}</b>${R.busca?'Tente outra palavra.':'Use o formulário ao lado para registrar.'}</li>`;$('hMais').hidden=true;return}
  ul.innerHTML=l.slice(0,R.lim).map(r=>`<li class="${r.k===R.k?'cur':''}"><div class="hl-h"><div><b>${cap(D.rel(r.k))}</b> <small>${D.curta(r.k)}</small></div><div class="hl-a"><button type="button" data-e="${r.k}" aria-label="Editar ${D.curta(r.k)}" title="Editar">${ICO.edit}</button><button type="button" data-x="${r.k}" aria-label="Excluir ${D.curta(r.k)}" title="Excluir">${ICO.del}</button></div></div>${tagsDia(r)}</li>`).join('');
  $('hMais').hidden=l.length<=R.lim;$('hMais').textContent=`Mostrar mais (${l.length-R.lim} restantes)`}
$('hList').onclick=async e=>{const ed=e.target.closest('[data-e]'),dx=e.target.closest('[data-x]');
  if(ed){if(R.sujo&&ed.dataset.e!==R.k&&!(await ask('Descartar alterações?','Você mudou campos e ainda não salvou.','Descartar',true)))return;carrega(ed.dataset.e);$('p-registrar').querySelector('.form-card').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(dx){const k=dx.dataset.x;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;const r=ST.delDia(k);toast('Registro excluído.',()=>{ST.restaura(k,r.antes);if(R.k===k)carrega(k)});if(R.k===k)carrega(k);else lista()}};
function editar(k){R.alvo=k;if(cur==='registrar')carrega(k);else nav('registrar')}
C.editar=editar;

/* ================= GRÁFICOS ================= */
const GR={d:30,de:'',ate:''};
$('gPer').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('gPer').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  if(b.dataset.d==='c'){GR.d='c';$('gCust').hidden=false;if(!$('gDe').value){$('gAte').value=D.hoje();$('gDe').value=D.add(D.hoje(),-89)}}else{GR.d=+b.dataset.d;$('gCust').hidden=true}graficos()};
['gDe','gAte'].forEach(id=>$(id).addEventListener('change',graficos));
function periodo(){const h=D.hoje(),ks=ST.chaves();
  if(GR.d==='c'){let a=$('gDe').value,b=$('gAte').value;if(!D.ok(a))a=D.add(h,-29);if(!D.ok(b)||b>h)b=h;if(a>b)[a,b]=[b,a];return[a,b]}
  if(GR.d===0){const a=ks.length?ks[0]:D.add(h,-29);return[a>h?D.add(h,-29):(D.diff(a,h)<6?D.add(h,-6):a),h]}
  return[D.add(h,-(GR.d-1)),h]}
function graficos(){const[de,ate]=periodo(),l=ST.entre(de,ate),dias=D.diff(de,ate)+1;
  $('gDe').max=$('gAte').max=D.hoje();
  const ag=G.agrupa(de,ate,l,['peso','cintura','agua','ex','ref','disp']),un={dia:'dia',semana:'semana',mes:'mês',ano:'ano'}[ag.tipo];
  $('gInfo').textContent=`${D.curta(de)} a ${D.curta(ate)} · ${f0(dias)} dias · agrupado por ${un} · ${f0(l.length)} ${l.length===1?'dia':'dias'} com registro`;
  const pes=l.filter(r=>r.peso!=null),ags=l.filter(r=>r.agua!=null),exT=l.reduce((a,r)=>a+(r.ex||0),0),meta=ST.metaAgua();
  const dP=pes.length>1?pes[pes.length-1].peso-pes[0].peso:null;
  $('gResumo').innerHTML=[
    [pes.length?f1(pes[pes.length-1].peso)+' kg':'–',pes.length>1?`Peso · ${dP>0?'+':dP<0?'−':''}${f1(Math.abs(dP))} kg no período`:'Último peso no período'],
    [ags.length?f0(ags.reduce((a,r)=>a+r.agua,0)/ags.length)+' ml':'–',ags.length?`Água por dia · meta batida em ${ags.filter(r=>r.agua>=meta).length} de ${ags.length} dias`:'Água por dia (média)'],
    [f0(exT)+' min',`Exercício · média de ${f0(exT/Math.max(1,dias/7))} min por semana`],
    [`${f0(l.length)} de ${f0(dias)}`,`Dias registrados (${Math.round(l.length/dias*100)}%)`]].map((t,i)=>`<div class="t" style="--i:${i}"><b>${t[0]}</b><span>${t[1]}</span></div>`).join('');
  const mv=f=>ag.acc.map(a=>a[f]?a[f].s/a[f].n:null),sm=f=>ag.acc.map(a=>a[f]?a[f].s:null);
  const alt=ST.d.perfil.altura,hm=alt?(alt/100)**2:null,msE=ST.d.metas.exSemana;
  const exMeta={dia:msE/7,semana:msE,mes:msE*30.44/7,ano:msE*52.18}[ag.tipo];
  const tem=f=>l.some(r=>r[f]!=null);
  const CH=[
    {id:'peso',t:'Peso',s:alt?'Faixa verde: peso saudável para a sua altura.':'Informe sua altura em Metas para ver a faixa saudável.',tipo:'linha',v:mv('peso'),un:'kg',dec:1,meta:ST.d.metas.peso?{v:ST.d.metas.peso,nome:'Meta'}:null,faixa:hm?{de:18.5*hm,ate:24.9*hm,nome:'Faixa saudável'}:null,wide:1},
    {id:'imc',t:'IMC',s:'Faixa verde: 18,5 a 24,9 (adultos).',tipo:'linha',v:hm?mv('peso').map(v=>v==null?null:v/hm):[],un:'',dec:1,faixa:{de:18.5,ate:24.9,nome:'Normal'},so:alt&&tem('peso')},
    {id:'agua',t:'Água',s:ag.tipo==='dia'?'Por dia.':'Média por dia registrado.',tipo:'barras',cls:'s2',v:ag.tipo==='dia'?sm('agua'):mv('agua'),un:'ml',dec:0,meta:{v:meta,nome:'Meta'}},
    {id:'ex',t:'Exercício',s:'Total por '+un+'.',tipo:'barras',v:sm('ex'),un:'min',dec:0,meta:msE?{v:Math.round(exMeta),nome:'Meta'}:null},
    {id:'ref',t:'Refeições',s:ag.tipo==='dia'?'Por dia.':'Média por dia registrado.',tipo:'barras',cls:'s3',v:mv('ref'),un:'',dec:ag.tipo==='dia'?0:1,meta:ST.d.metas.refeicoes?{v:ST.d.metas.refeicoes,nome:'Meta'}:null},
    {id:'disp',t:'Disposição',s:'1 = muito baixa, 5 = ótima.',tipo:'linha',cls:'s4',v:mv('disp'),un:'',dec:1},
    {id:'cintura',t:'Cintura',s:'Medida na altura do umbigo.',tipo:'linha',cls:'s2',v:mv('cintura'),un:'cm',dec:1}];
  const box=$('gCharts');box.innerHTML='';const sem=[];
  for(const c of CH){if(c.id!=='peso'&&!(c.so!=null?c.so:tem(c.id))){sem.push(c.t.toLowerCase());continue}
    const card=document.createElement('div');card.className='card ch-card'+(c.wide?' wide':'');card.innerHTML=`<h2>${c.t}</h2><p class="sub">${c.s}</p><div></div>`;box.appendChild(card);
    G.desenha(card.lastChild,{liga:c.tipo==='linha',tipo:c.tipo,rot:ag.rot,dica:ag.dica,series:[{nome:c.t,cls:c.cls||'s1',v:c.v}],un:c.un,dec:c.dec,meta:c.meta,faixa:c.faixa,zero:c.tipo==='barras',titulo:c.t,vazio:'Sem registros de '+c.t.toLowerCase()+' neste período.'})}
  /* dia da semana */
  if(tem('ex')){const s=[0,0,0,0,0,0,0],n=[0,0,0,0,0,0,0];l.forEach(r=>{const w=D.dow(r.k);n[w]++;s[w]+=r.ex||0});const ord=[1,2,3,4,5,6,0];
    const card=document.createElement('div');card.className='card ch-card';card.innerHTML='<h2>Exercício por dia da semana</h2><p class="sub">Média de minutos nos dias registrados.</p><div></div>';box.appendChild(card);
    G.desenha(card.lastChild,{tipo:'barras',rot:ord.map(i=>D.SEMC[i]),dica:ord.map(i=>cap(D.SEM[i])+` (${n[i]} ${n[i]===1?'dia':'dias'})`),series:[{nome:'Média',v:ord.map(i=>n[i]?s[i]/n[i]:null)}],un:'min',dec:0,titulo:'Exercício por dia da semana'})}
  if(sem.length){const p=document.createElement('p');p.className='sub';p.style.gridColumn='1/-1';p.textContent='Sem registros de '+sem.join(', ').replace(/, ([^,]*)$/,' e $1')+' neste período. Eles aparecem aqui assim que você registrar.';box.appendChild(p)}}

/* ================= CALENDÁRIO ================= */
const hoje0=D.parse(D.hoje());
const CA={modo:'mes',y:hoje0.getFullYear(),m:hoje0.getMonth(),met:'reg',sel:null};
$('cMes').innerHTML=D.MES.map((n,i)=>`<option value="${i}">${cap(n)}</option>`).join('');
function anosOpc(){const y=new Date().getFullYear(),ks=ST.chaves(),min=Math.min(y-30,ks.length?+ks[0].slice(0,4):y);let h='';for(let a=y;a>=min;a--)h+=`<option value="${a}">${a}</option>`;$('cAno').innerHTML=h}
$('cModo').onclick=e=>{const b=e.target.closest('button');if(!b)return;CA.modo=b.dataset.m;segSet2();calendario()};
function segSet2(){$('cModo').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===CA.modo)));$('cMes').hidden=CA.modo==='ano'}
$('cMes').onchange=()=>{CA.m=+$('cMes').value;calendario()};$('cAno').onchange=()=>{CA.y=+$('cAno').value;calendario()};
$('cMet').onchange=()=>{CA.met=$('cMet').value;calendario()};
$('cPrev').onclick=()=>passo(-1);$('cNext').onclick=()=>passo(1);
$('cHoje').onclick=()=>{const t=D.parse(D.hoje());CA.y=t.getFullYear();CA.m=t.getMonth();CA.sel=D.hoje();calendario()};
function passo(n){const ty=new Date().getFullYear(),tm=new Date().getMonth(),min=+$('cAno').lastElementChild.value;
  if(CA.modo==='ano')CA.y=Math.max(min,Math.min(ty,CA.y+n));else{let m=CA.m+n,y=CA.y;if(m<0){m=11;y--}if(m>11){m=0;y++}if(y>ty||(y===ty&&m>tm)||y<min)return;CA.y=y;CA.m=m}calendario()}
function nivel(d){if(!d)return'';const m=CA.met;
  if(m==='reg')return'l3';
  if(m==='peso')return d.peso!=null?'l3':'';
  if(m==='agua'){if(d.agua==null)return'';const r=d.agua/ST.metaAgua();return r>=1?'l4':r>=.8?'l3':r>=.5?'l2':'l1'}
  if(m==='ex'){if(!d.ex)return'';const r=d.ex/Math.max(1,ST.metaExDia());return r>=1?'l4':r>=.66?'l3':r>=.33?'l2':'l1'}
  if(m==='disp')return d.disp?'d'+d.disp:'';return''}
function mini(d){if(!d)return'';const m=CA.met;
  if(m==='agua'&&d.agua!=null)return d.agua>=1000?fm(d.agua/1000,1)+'L':d.agua+'';
  if(m==='ex'&&d.ex)return d.ex+"'";if(m==='peso'&&d.peso!=null)return f1(d.peso);if(m==='disp'&&d.disp)return String(d.disp);return''}
function legenda(){const m=CA.met,b=(c,t)=>`<i class="${c}"></i><span>${t}</span>`;
  if(m==='agua')return b('l1','até 50%')+b('l2','50 a 80%')+b('l3','80 a 99%')+b('l4','meta batida');
  if(m==='ex')return b('l1','pouco')+b('l2','1/3 da meta')+b('l3','2/3')+b('l4','meta do dia');
  if(m==='disp')return[1,2,3,4,5].map(i=>b('d'+i,ST.DISP[i].toLowerCase())).join('');
  return b('l0','sem registro')+b('l3',m==='peso'?'peso registrado':'registrado')}
function calendario(){anosOpc();segSet2();$('cAno').value=CA.y;$('cMes').value=CA.m;const h=D.hoje(),V=$('cView');
  if(CA.modo==='mes'){const n=D.diasMes(CA.y,CA.m),pre=new Date(CA.y,CA.m,1,12).getDay(),base=CA.y+'-'+String(CA.m+1).padStart(2,'0')+'-';
    let g=D.SEMC.map(s=>`<div class="dw">${s}</div>`).join('')+'<div></div>'.repeat(pre),cnt=0;
    for(let i=1;i<=n;i++){const k=base+String(i).padStart(2,'0'),d=ST.dia(k);if(d)cnt++;
      g+=`<button type="button" data-k="${k}" class="${nivel(d)}${k===h?' hj':''}${k===CA.sel?' sel':''}" ${k>h?'disabled':''} aria-label="${D.longa(k)}${d?', registrado':''}">${i}${mini(d)?`<small>${mini(d)}</small>`:''}</button>`}
    V.innerHTML=`<div class="cal-h"><h2>${cap(D.MES[CA.m])} de ${CA.y}</h2><small>${cnt} ${cnt===1?'dia registrado':'dias registrados'}</small></div><div class="cal">${g}</div><div class="cal-leg">${legenda()}</div>`}
  else{let g='',cnt=0,ag=[],ex=0;const ini=CA.y+'-01-01',fim=CA.y+'-12-31';
    for(let m=0;m<12;m++){const n=D.diasMes(CA.y,m),pre=new Date(CA.y,m,1,12).getDay(),base=CA.y+'-'+String(m+1).padStart(2,'0')+'-';let c='<span></span>'.repeat(pre);
      for(let i=1;i<=n;i++){const k=base+String(i).padStart(2,'0'),d=ST.dia(k);c+=`<button type="button" data-k="${k}" class="${nivel(d)}${k===h?' hj':''}" ${k>h?'disabled':''} title="${D.curta(k)}" aria-label="${D.longa(k)}"></button>`}
      g+=`<div class="ym"><h3>${D.MES[m]}</h3><div class="g">${c}</div></div>`}
    const l=ST.entre(ini,fim);cnt=l.length;l.forEach(r=>{if(r.agua!=null)ag.push(r.agua);ex+=r.ex||0});const ps=l.filter(r=>r.peso!=null);
    V.innerHTML=`<div class="cal-h"><h2>${CA.y}</h2><small>${cnt} ${cnt===1?'dia registrado':'dias registrados'}</small></div><div class="yr">${g}</div><div class="cal-leg">${legenda()}</div>
      <p class="yr-tot">${cnt?`Água média: <b>${ag.length?f0(ag.reduce((a,b)=>a+b,0)/ag.length)+' ml':'–'}</b> · Exercício no ano: <b>${f0(ex)} min</b>`+(ps.length>1?` · Peso: <b>${f1(ps[0].peso)} → ${f1(ps[ps.length-1].peso)} kg</b>`:''):'Nenhum registro neste ano.'}</p>`}
  lado()}
function lado(){const L=$('cDia'),k=CA.sel;
  if(k){const d=ST.dia(k);L.innerHTML=`<h2>${cap(D.rel(k))}</h2><p class="sub" style="margin:0">${D.longa(k)}</p>${d?tagsDia(d):'<p class="sub" style="margin:12px 0">Nenhum registro neste dia.</p>'}
    <div class="go-row">${d?`<button class="btn pri sm" type="button" data-ed="${k}">Editar</button><button class="btn danger sm" type="button" data-dx="${k}">Excluir</button>`:`<button class="btn pri sm" type="button" data-ed="${k}">Registrar este dia</button>`}<button class="mini" type="button" data-fecha>Fechar</button></div>`;return}
  const por={};ST.chaves().forEach(x=>{const y=x.slice(0,4);por[y]=(por[y]||0)+1});const ys=Object.keys(por).sort().reverse(),mx=Math.max(1,...Object.values(por));
  L.innerHTML=`<h2>Toque em um dia</h2><p class="sub" style="margin:0">Para ver os detalhes, editar ou excluir.</p>`+(ys.length?`<div class="anos"><h3>Dias registrados por ano</h3>${ys.map(y=>`<button type="button" data-ano="${y}" class="${+y===CA.y&&CA.modo==='ano'?'on':''}"><span>${y}</span><i><b style="width:${Math.max(3,por[y]/mx*100)}%"></b></i><span>${por[y]}</span></button>`).join('')}</div>`:'')}
$('cView').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||b.disabled)return;const k=b.dataset.k;CA.sel=k;if(CA.modo==='ano'){CA.modo='mes';CA.m=D.parse(k).getMonth()}calendario();if(matchMedia('(max-width:1020px)').matches)$('cDia').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('cDia').onclick=async e=>{const ed=e.target.closest('[data-ed]'),dx=e.target.closest('[data-dx]'),an=e.target.closest('[data-ano]');
  if(ed)return editar(ed.dataset.ed);
  if(e.target.closest('[data-fecha]')){CA.sel=null;calendario();return}
  if(an){CA.modo='ano';CA.y=+an.dataset.ano;calendario();return}
  if(dx){const k=dx.dataset.dx;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;const r=ST.delDia(k);toast('Registro excluído.',()=>ST.restaura(k,r.antes))}};

/* ================= METAS ================= */
mask($('mAlt'),MASK.h);mask($('mPeso'),MASK.w);mask($('mAgua'),DIG(5));mask($('mEx'),DIG(4));mask($('mRef'),DIG(2));
$('mSex').onclick=e=>{const b=e.target.closest('button');if(b)segSet($('mSex'),b.dataset.v)};
$('mNasc').max=D.hoje();$('mNasc').min='1900-01-01';$('mPData').min=D.hoje();
['mAlt','mPeso'].forEach(id=>$(id).addEventListener('input',prevM));
function prevM(){const a=lerN($('mAlt').value),p=lerN($('mPeso').value);if(!(a>=.5&&a<=2.5&&p>=20&&p<=350)){$('mPrev').innerHTML='';return}
  const b=p/(a*a),c=cls(b);$('mPrev').innerHTML=`IMC no peso desejado: <b>${f1(b)}</b> (<span style="color:${c[2]};font-weight:700">${c[1].toLowerCase()}</span>).`+(b<18.5?' Esse peso fica abaixo da faixa de referência. Converse com um médico ou nutricionista antes de buscá-lo.':'')}
function metas(){const p=ST.d.perfil,m=ST.d.metas;
  $('mNome').value=p.nome;segSet($('mSex'),p.sexo);$('mNasc').value=p.nasc;$('mAlt').value=p.altura?(p.altura/100).toFixed(2).replace('.',','):'';$('mAtv').value=String(p.atividade);
  $('mPeso').value=fmtIn(m.peso,1);$('mPData').value=m.pesoData;$('mAgua').value=fmtIn(m.agua,0);$('mAgua').placeholder='auto: '+f0(ST.metaAgua());$('mEx').value=String(m.exSemana);$('mRef').value=fmtIn(m.refeicoes,0);
  ['mAlt','mPeso','mAgua','mEx','mRef'].forEach(id=>err(id));prevM();progMetas()}
function progMetas(){const h=D.hoje(),m=ST.d.metas,pu=ST.ultimo('peso'),cards=[];
  if(m.peso&&pu){const p0=ST.primeiro('peso'),tot=p0.v-m.peso,feito=p0.v-pu.v,pc=Math.abs(tot)<.05?1:Math.max(0,Math.min(1,feito/tot)),falta=pu.v-m.peso;
    /* tendência das últimas semanas (regressão linear simples) */
    const l=ST.entre(D.add(h,-41),h).filter(r=>r.peso!=null);let tend='';
    if(l.length>=4){const xs=l.map(r=>D.diff(l[0].k,r.k)),ys=l.map(r=>r.peso),n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let nu=0,de=0;xs.forEach((x,i)=>{nu+=(x-mx)*(ys[i]-my);de+=(x-mx)**2});const sl=de?nu/de:0,sem=sl*7;
      if(Math.abs(sem)>=.05){tend=`Ritmo recente: ${sem>0?'+':'−'}${f1(Math.abs(sem))} kg por semana.`;if(Math.sign(sl)===Math.sign(-falta)&&Math.abs(falta)>.05){const dd=Math.ceil(Math.abs(falta/sl));if(dd<3650)tend+=` Nesse ritmo, perto de ${D.curta(D.add(h,dd))}.`}}}
    let prazo='';if(m.pesoData&&m.pesoData>h&&Math.abs(falta)>.05){const sems=D.diff(h,m.pesoData)/7;prazo=` Para chegar até ${D.curta(m.pesoData)}: ${f1(Math.abs(falta)/Math.max(sems,1/7))} kg por semana.`}
    cards.push(`<div class="kpi"><p class="k-t">${ICO.peso}Meta de peso</p><p class="k-v">${Math.abs(falta)<.05?'Na meta!':f1(Math.abs(falta))+'<small>kg para '+f1(m.peso)+'</small>'}</p><div class="bar-p"><i style="width:${pc*100}%"></i></div><p class="k-s">Início ${f1(p0.v)} kg → hoje ${f1(pu.v)} kg. ${tend}${prazo}</p></div>`)}
  else cards.push(`<div class="kpi"><p class="k-t">${ICO.peso}Meta de peso</p><p class="k-v">–</p><p class="k-s">${m.peso?'Registre seu peso para acompanhar.':'Opcional: defina um peso desejado abaixo.'}</p></div>`);
  const meta=ST.metaAgua(),l7=ST.entre(D.add(h,-6),h),ag=l7.filter(r=>r.agua!=null);
  cards.push(`<div class="kpi"><p class="k-t">${ICO.agua}Água (7 dias)</p><p class="k-v">${ag.filter(r=>r.agua>=meta).length}<small>de 7 dias na meta</small></p><div class="bar-p"><i style="width:${ag.filter(r=>r.agua>=meta).length/7*100}%"></i></div><p class="k-s">Média de ${ag.length?f0(ag.reduce((a,r)=>a+r.agua,0)/ag.length):0} ml nos dias registrados. Meta: ${f0(meta)} ml.</p></div>`);
  const si=D.semIni(h),msE=m.exSemana,exS=ST.entre(si,h).reduce((a,r)=>a+(r.ex||0),0);let ok4=0;for(let i=1;i<=4;i++){const a=D.add(si,-7*i);if(msE&&ST.entre(a,D.add(a,6)).reduce((s,r)=>s+(r.ex||0),0)>=msE)ok4++}
  cards.push(`<div class="kpi"><p class="k-t">${ICO.ex}Exercício</p><p class="k-v">${exS}<small>de ${msE} min nesta semana</small></p><div class="bar-p"><i style="width:${msE?Math.min(1,exS/msE)*100:0}%"></i></div><p class="k-s">Meta batida em ${ok4} das últimas 4 semanas.</p></div>`);
  $('mProg').innerHTML=cards.join('')}
$('mSalva').onclick=()=>{const a=campo('mAlt',.5,2.5,'Use uma altura entre 0,50 e 2,50 m.'),p=campo('mPeso',20,350,'Use um peso entre 20 e 350 kg.'),ag=campo('mAgua',500,10000,'Use de 500 a 10.000 ml, ou deixe em branco.'),ex=campo('mEx',0,3000,'Use de 0 a 3.000 min.'),rf=campo('mRef',1,12,'Use de 1 a 12.');
  if(![a,p,ag,ex,rf].every(x=>x.ok)){const b=document.querySelector('#p-metas .f.bad input');if(b){shake(b);b.focus()}return}
  const n=$('mNasc').value,pd=$('mPData').value;
  ST.perfil({nome:$('mNome').value,sexo:segVal($('mSex')),nasc:D.ok(n)&&n<=D.hoje()?n:'',altura:a.v?Math.round(a.v*1000)/10:null,atividade:+$('mAtv').value});
  ST.metas({peso:p.v,pesoData:D.ok(pd)&&pd>D.hoje()?pd:'',agua:ag.v,exSemana:ex.v==null?150:ex.v,refeicoes:rf.v});
  toast('Perfil e metas salvos.');metas();preencheCalc(true)};

/* ================= CONFIGURAÇÕES ================= */
function baixaJson(){IO.baixa(`corpo-em-foco-copia-${D.hoje()}.json`,IO.json(),'application/json');ST.cfg({ultBackup:Date.now()});toast('Cópia de segurança baixada.');if(cur==='config')config()}
$('cfJson').onclick=baixaJson;
$('cfCsv').onclick=()=>{if(!ST.chaves().length){toast('Ainda não há registros para a planilha.');return}IO.baixa(`corpo-em-foco-planilha-${D.hoje()}.csv`,IO.csv(),'text/csv');toast('Planilha baixada.')};
$('cfModelo').onclick=()=>IO.baixa('corpo-em-foco-modelo.csv',IO.modelo(),'text/csv');
$('cfTema').onclick=e=>{const b=e.target.closest('button');if(!b)return;setTema(b.dataset.v);segSet($('cfTema'),b.dataset.v)};
$('cf3d').onchange=()=>set3d($('cf3d').checked);
document.addEventListener('cf:3d',()=>{$('cf3d').checked=FX.on});
document.addEventListener('cf:tema',()=>segSet($('cfTema'),temaAtual()));
function config(){segSet($('cfTema'),temaAtual());$('cf3d').checked=FX.on;const ks=ST.chaves(),ub=ST.d.cfg.ultBackup;
  $('cfInfo').innerHTML=`<div><b>${ks.length}</b><span>dias registrados</span></div><div><b>${ks.length?D.curta(ks[0]):'–'}</b><span>primeiro registro</span></div><div><b>${ub?D.curta(D.iso(new Date(ub))):'nunca'}</b><span>última cópia baixada</span></div><div><b>${fm(ST.tamanho()/1024,1)} KB</b><span>espaço usado</span></div>`+(ST.disponivel?'':'<div style="grid-column:1/-1"><b class="err-b">Atenção</b><span>Este navegador não está deixando salvar (modo privado?). Baixe uma cópia para não perder nada.</span></div>')}
const drop=$('cfDrop');let AN=null;
['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(t=>drop.addEventListener(t,()=>drop.classList.remove('over')));
drop.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)leArq(f)});
$('cfFile').onchange=()=>{const f=$('cfFile').files[0];if(f)leArq(f);$('cfFile').value=''};
function leArq(f){if(f.size>20e6){mostraPrev({erro:'Arquivo grande demais (mais de 20 MB).'});return}const r=new FileReader();r.onload=()=>mostraPrev(IO.analisa(r.result,f.name),f.name);r.onerror=()=>mostraPrev({erro:'Não consegui ler este arquivo.'});r.readAsText(f)}
function mostraPrev(an,nome){AN=an.erro?null:an;const P=$('cfPrev');
  if(an.erro){P.innerHTML=`<div class="imp"><h3>Não deu para importar</h3><p class="err-b">${esc(an.erro)}</p>${an.erros&&an.erros.length?`<ul>${an.erros.slice(0,10).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`;return}
  const ks=Object.keys(an.dias).sort(),conf=ks.filter(k=>ST.dia(k)).length;
  P.innerHTML=`<div class="imp"><h3>Prévia: ${esc(nome||'arquivo')}</h3>
    <p><b>${an.validos}</b> ${an.validos===1?'dia':'dias'} de ${D.curta(ks[0])} a ${D.curta(ks[ks.length-1])}${an.tipo==='json'?' · com perfil e metas':''}${an.ignorados?` · <span class="err-b">${an.ignorados} ignorado(s)</span>`:''}.</p>
    ${conf?`<p class="sub" style="margin:4px 0">${conf} desses dias já existem aqui.</p>`:''}${an.aviso?`<p class="sub">${esc(an.aviso)}</p>`:''}
    ${an.erros.length?`<ul>${an.erros.slice(0,10).map(x=>`<li>${esc(x)}</li>`).join('')}${an.erros.length>10?`<li>e mais ${an.erros.length-10} aviso(s)…</li>`:''}</ul>`:''}
    <div class="modo"><label><input type="radio" name="imodo" value="juntar" checked><span><b>Juntar</b><small>Mantém o que já existe e completa ou atualiza os dias importados.</small></span></label><label><input type="radio" name="imodo" value="substituir"><span><b>Substituir tudo</b><small>Apaga os registros atuais e fica só com o arquivo.</small></span></label></div>
    <div class="go-row"><button class="btn pri" type="button" id="impOk">Importar ${an.validos} ${an.validos===1?'dia':'dias'}</button><button class="btn ghost" type="button" id="impNo">Cancelar</button></div></div>`;
  $('impNo').onclick=()=>{AN=null;P.innerHTML=''};
  $('impOk').onclick=async()=>{const modo=P.querySelector('[name=imodo]:checked').value;
    if(modo==='substituir'&&ST.chaves().length&&!(await ask('Substituir tudo?',`Seus ${ST.chaves().length} registros atuais serão trocados pelos do arquivo. Isso não pode ser desfeito. Baixe uma cópia antes, se quiser guardar.`,'Substituir',true)))return;
    const n=AN.validos;IO.aplica(AN,modo);AN=null;P.innerHTML='';toast(`${n} ${n===1?'dia importado':'dias importados'}.`);config()}}
$('cfApaga').onclick=async()=>{const n=ST.chaves().length;if(!(await ask('Apagar todos os dados?',`Isso remove ${n} ${n===1?'registro':'registros'}, seu perfil e suas metas deste navegador. Não pode ser desfeito.`,'Apagar tudo',true)))return;ST.apaga();toast('Todos os dados foram apagados.');config()};

/* ================= calculadora ligada ao perfil ================= */
function preencheCalc(forca){const p=ST.d.perfil;if(!p.altura&&!forca)return;
  if(p.altura&&(forca||!$('h').value))$('h').value=(p.altura/100).toFixed(2).replace('.',',');
  const i=ST.idade();if(i!=null&&i>=2&&(forca||!$('age').value))$('age').value=String(i);
  const pu=ST.ultimo('peso');if(pu&&(forca||!$('w').value))$('w').value=String(pu.v).replace('.',',');
  S.sex=p.sexo;document.querySelectorAll('#sex button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===p.sexo)));$('act').value=String(p.atividade)}
$('regPeso').onclick=()=>{const r=S.last;if(!r)return;const k=D.hoje(),x=ST.setDia(k,{...(ST.dia(k)||{}),peso:Math.round(r.w*10)/10});
  if(!ST.d.perfil.altura)ST.perfil({altura:r.h,sexo:r.sex,atividade:r.act});
  toast(`Peso de ${f1(r.w)} kg registrado hoje.`,()=>ST.restaura(k,x.antes))};
$('salvaPerfil').onclick=()=>{const r=S.last;if(!r)return;ST.perfil({altura:r.h,sexo:r.sex,atividade:r.act});toast(ST.d.perfil.nasc?'Perfil salvo.':'Perfil salvo. Informe sua data de nascimento em Metas para a idade se atualizar sozinha.')};

/* ================= ciclo das páginas ================= */
const PAGS={painel,registrar:()=>{const k=R.alvo||R.k;R.alvo=null;if(k!==R.k||!R.sujo)carrega(k>D.hoje()?D.hoje():k);else lista()},graficos,calendario,metas,config};
document.addEventListener('cf:page',e=>{const f=PAGS[e.detail];if(f)try{f()}catch(x){console.error(x)}});
ST.on(info=>{const f=PAGS[cur];if(!f)return;try{
  if(cur==='registrar'){if(info&&info.dia===R.k&&!R.sujo)carrega(R.k);else if(info&&(info.tudo||info.ext))carrega(R.k);else lista()}
  else if(cur==='metas'){progMetas()}
  else f()}catch(x){console.error(x)}});
/* dia virou com a página aberta (ex.: deixou aberta de um dia para o outro) */
let diaAtual=D.hoje();setInterval(()=>{if(D.hoje()!==diaAtual){diaAtual=D.hoje();$('rData').max=diaAtual;$('mNasc').max=diaAtual;const f=PAGS[cur];if(f&&cur!=='registrar')f()}},60000);
preencheCalc(false);
if(PAGS[cur])PAGS[cur]();
})();
