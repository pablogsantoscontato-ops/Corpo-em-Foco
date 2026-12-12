/* Corpo em Foco · painel, registro, gráficos, calendário, metas e configurações
   Usa CF.D (datas), CF.S (dados), CF.IO (planilhas), CF.G (gráficos) e CF.N (conta).
   Cada página se redesenha quando aberta e quando os dados mudam. */
'use strict';
(function(){
const C=window.CF,D=C.D,ST=C.S,G=C.G,IO=C.IO,N=C.N;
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
C.campos={mask,lerN,fmtIn};
function segSet(box,v){box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))))}
function segVal(box){const b=box.querySelector('[aria-pressed=true]');return b?b.dataset.v:null}
const nomeCat=b=>cls(b)[1];

/* ================= TREINO (janela para criar e editar) ================= */
const T=C.T;
const TE={k:null,i:null,tipo:'musc',g:[],sujo:false,last:null};
$('trTipo').innerHTML=T.TIPOS.map(([k,n])=>`<button type="button" data-v="${k}" aria-pressed="false">${n}</button>`).join('');
$('trGr').innerHTML=T.GRUPOS.map(g=>`<button type="button" data-g="${g.k}" aria-pressed="false">${g.n}</button>`).join('');
$('trDiv').innerHTML='<span>Atalhos:</span>'+T.DIV.map(([n],i)=>`<button type="button" data-dv="${i}">${n}</button>`).join('');
mask($('trMin'),DIG(4));mask($('trKm'),v=>v.replace(/[^\d,]/g,'').replace(/,(?=.*,)/g,'').replace(/^(\d{0,3})\d*(,\d{0,2})?.*$/,'$1$2'));
$('trRap').innerHTML=T.RAP.map(([n],i)=>`<button type="button" data-rp="${i}" aria-pressed="false">${n}</button>`).join('');
$('trAtv').innerHTML=T.ATIV.map(([n],i)=>`<button type="button" data-at="${i}" aria-pressed="false">${n}</button>`).join('');
const DQ=[[15,'15 min'],[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 hora'],[90,'1h30'],[120,'2 horas']];
$('trDurQ').innerHTML=DQ.map(([m,n])=>`<button type="button" data-dq="${m}" aria-pressed="false">${n}</button>`).join('');
function trMais(on){$('trMais').hidden=!on;$('trMaisB').setAttribute('aria-expanded',String(on))}
$('trMaisB').onclick=()=>{const on=$('trMais').hidden;trMais(on);try{localStorage.setItem('cf-trmais',on?'1':'0')}catch(e){}if(on)$('trMais').scrollIntoView({behavior:'smooth',block:'start'})};
const KG=v=>v.replace(/[^\d,]/g,'').replace(/,(?=.*,)/g,'').replace(/^(\d{0,4})\d*(,\d?)?.*$/,'$1$2');
function trAbre(k,i,pre){if(!D.ok(k)||k>D.hoje())k=D.hoje();
  const d=ST.dia(k)||{},ok=i!=null&&d.tr&&d.tr[i],t=ok?d.tr[i]:(pre||{});
  TE.k=k;TE.i=ok?i:null;TE.sujo=false;TE.tipo=t.tipo||'musc';TE.g=[...(t.g||[])];
  $('trT').textContent=ok?'Editar treino':'Novo treino';$('trSub').textContent=cap(D.rel(k))+' · '+D.curta(k);
  $('trIni').value=t.ini||'';$('trFim').value=t.fim||'';$('trMin').value=t.min&&!(t.ini&&t.fim)?String(t.min):'';$('trNome').value=t.nome||'';
  $('trKm').value=t.km?String(t.km).replace('.',','):'';$('trObs').value=t.obs||'';
  let pref=false;try{pref=localStorage.getItem('cf-trmais')==='1'}catch(e){}
  trMais(pref||!!(ok&&(t.ini||t.it||(t.nome&&!T.ATIV.some(a=>a[0]===t.nome)))));
  $('trIt').innerHTML='';(t.it||[]).forEach(x=>trLinha(x));
  $('trDel').hidden=!ok;
  const nomes=[...new Set([...T.nomesUsados(),...T.GRUPOS.flatMap(g=>g.ex)])].slice(0,400);$('trEx').innerHTML=nomes.map(n=>`<option value="${esc(n)}">`).join('');
  trSug();trUi();
  const m=$('trM');TE.last=document.activeElement;m.hidden=false;document.body.classList.add('lock');requestAnimationFrame(()=>m.classList.add('open'));m.querySelector('.tr-body').scrollTop=0;
  setTimeout(()=>{const b=$('trTipo').querySelector('[aria-pressed=true]');if(b)b.focus({preventScroll:true})},60)}
async function trFecha(forca){if(!forca&&TE.sujo&&!(await ask('Descartar este treino?','Você mudou o treino e ainda não salvou.','Descartar',true)))return;
  const m=$('trM');m.classList.remove('open');m.hidden=true;document.body.classList.remove('lock');if(TE.last&&TE.last.focus)TE.last.focus({preventScroll:true})}
function trLinha(x,foco){x=x||{};const r=document.createElement('div');r.className='tr-row';
  r.innerHTML=`<input class="txt" data-f="n" list="trEx" maxlength="60" autocomplete="off" placeholder="Exercício" aria-label="Exercício" value="${esc(x.n||'')}"><label class="tr-n"><small>Séries</small><input class="txt" data-f="s" inputmode="numeric" maxlength="2" placeholder="4" value="${x.s||''}"></label><label class="tr-n"><small>Reps</small><input class="txt" data-f="r" inputmode="numeric" maxlength="4" placeholder="10" value="${x.r||''}"></label><label class="tr-n"><small>Carga kg</small><input class="txt" data-f="kg" inputmode="decimal" maxlength="6" placeholder="0" value="${x.kg!=null?fmtIn(x.kg,1):''}"></label><button type="button" class="tr-x" aria-label="Remover exercício" title="Remover">${ICO.del}</button><small class="tr-last"></small>`;
  $('trIt').appendChild(r);mask(r.querySelector('[data-f=s]'),DIG(2));mask(r.querySelector('[data-f=r]'),DIG(4));mask(r.querySelector('[data-f=kg]'),KG);
  trUltima(r);if(foco)r.querySelector('[data-f=n]').focus()}
function trUltima(r){const n=r.querySelector('[data-f=n]').value.trim(),el=r.querySelector('.tr-last');if(!n){el.textContent='';return}
  const u=T.ultimaVez(n,TE.k),rc=T.recorde(n,TE.k);
  el.innerHTML=u?`Última vez (${D.dm(u.k)}): ${esc(T.itTxt(u.x)||'sem carga anotada')}${rc&&rc.kg>0?` · recorde ${T.fmtKg(rc.kg)} kg`:''}`:'Primeira vez com este exercício.'}
function trNomes(){return[...$('trIt').querySelectorAll('[data-f=n]')].map(i=>T.nz(i.value)).filter(Boolean)}
function trSug(){const b=$('trSug');if(TE.i!=null||TE.g.length){b.innerHTML='';return}const s=T.sugestao(TE.k);
  if(!s){b.innerHTML='';return}
  if(s.descansar){b.innerHTML='<p class="tr-tip">Você treinou todos os grupos nos últimos 2 dias. Que tal um cardio leve ou alongamento hoje?</p>';return}
  b.innerHTML=`<div class="tr-tip"><span>Sugestão para hoje: <b>${esc(s.n)}</b>${s.dias!=null?` · sem treinar há ${s.dias} dias`:' · ainda não registrado'}</span><button class="mini" type="button" data-usa>Usar</button></div>`}
function trUi(){segSet($('trTipo'),TE.tipo);
  $('trRap').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(T.RAP[+b.dataset.rp][1].every(g=>TE.g.includes(g)))));
  const nm=$('trNome').value.trim();$('trAtv').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(T.ATIV[+b.dataset.at][0]===nm)));
  const mi=+$('trMin').value||0;$('trDurQ').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.dq===mi)));
  const km=T.comKm({tipo:TE.tipo,nome:nm});$('trKmF').hidden=!km&&!$('trKm').value;
  const kv=+$('trKm').value.replace(',','.');$('trRit').textContent=km&&kv>0&&mi>0?'Ritmo: '+T.ritmo({tipo:TE.tipo,nome:nm,km:kv,min:mi}):'';$('trGr').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(TE.g.includes(b.dataset.g))));
  const a=T.hm($('trIni').value),b=T.hm($('trFim').value);let dur;
  if(a!=null&&b!=null){let d=b-a;if(d<0)d+=1440;$('trMin').value=d?String(d):'';$('trMin').disabled=true;dur=d?`Duração: <b>${T.durTxt(d)}</b>`+(b<a?' (passou da meia-noite)':''):'O fim precisa ser diferente do início.'}
  else{$('trMin').disabled=false;dur=a!=null?'Coloque o horário do fim em "Mais detalhes" para calcular a duração, ou escolha o tempo acima.':''}
  $('trDur').innerHTML=dur;
  /* descanso: grupo treinado ontem */
  const ds=T.descanso(D.add(TE.k,-1)),on=TE.g.filter(g=>g!=='cardio'&&g!=='abdomen'&&ds[g]===0);
  $('trAv').textContent=on.length?`${on.map(T.nomeG).join(', ').replace(/, ([^,]*)$/,' e $1')} ${on.length>1?'foram treinados':'foi treinado'} ontem. Os músculos costumam precisar de cerca de 48 horas para se recuperar.`:'';
  /* sugestões de exercícios para os grupos marcados */
  let h='';if(TE.g.length){const tem=new Set(trNomes()),u=T.ultimoCom(TE.g,TE.k);
    if(u&&u.t.it&&!tem.size)h+=`<button type="button" class="tr-rep" data-rep>Repetir o treino de ${D.dm(u.k)} (${u.t.it.length} ${u.t.it.length===1?'exercício':'exercícios'}, com as cargas)</button>`;
    const sug=[...new Set(TE.g.flatMap(g=>T.GK[g].ex))].filter(n=>!tem.has(T.nz(n))).slice(0,14);
    if(sug.length)h+=`<div class="tr-sc"><span>Sugestões:</span>${sug.map(n=>`<button type="button" data-sx="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`}
  $('trSS').innerHTML=h}
$('trRap').onclick=e=>{const b=e.target.closest('button');if(!b)return;const gs=T.RAP[+b.dataset.rp][1],on=gs.every(g=>TE.g.includes(g));
  TE.g=on?TE.g.filter(g=>!gs.includes(g)):[...new Set([...TE.g,...gs])];
  if(!on){TE.tipo='musc';if(T.ATIV.some(a=>a[0]===$('trNome').value.trim()))$('trNome').value=''}else if(!TE.g.length&&TE.tipo==='musc')TE.tipo='outro';
  TE.sujo=true;$('trSug').innerHTML='';trUi()};
$('trAtv').onclick=e=>{const b=e.target.closest('button');if(!b)return;const[n,tp]=T.ATIV[+b.dataset.at];
  if($('trNome').value.trim()===n){$('trNome').value='';TE.tipo=TE.g.length?'musc':'outro'}else{$('trNome').value=n;TE.tipo=tp;TE.g=TE.g.filter(g=>g==='cardio')}
  TE.sujo=true;$('trSug').innerHTML='';trUi()};
$('trDurQ').onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=+b.dataset.dq,a=T.hm($('trIni').value);
  if(a!=null){$('trFim').value=T.hhmm((a+m)%1440)}else $('trMin').value=String(m);TE.sujo=true;trUi()};
['trKm','trObs'].forEach(id=>$(id).addEventListener('input',()=>{TE.sujo=true;if(id==='trKm')trUi()}));
$('trTipo').onclick=e=>{const b=e.target.closest('button');if(!b)return;TE.tipo=b.dataset.v;TE.sujo=true;trUi()};
$('trGr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.g;TE.g=TE.g.includes(g)?TE.g.filter(x=>x!==g):[...TE.g,g];if(TE.g.length&&TE.tipo==='outro')TE.tipo=g==='cardio'?'cardio':'musc';TE.sujo=true;$('trSug').innerHTML='';trUi()};
$('trDiv').onclick=e=>{const b=e.target.closest('[data-dv]');if(!b)return;TE.g=[...new Set([...TE.g,...T.DIV[+b.dataset.dv][1]])];TE.tipo='musc';TE.sujo=true;$('trSug').innerHTML='';trUi()};
['trIni','trFim','trMin'].forEach(id=>$(id).addEventListener('input',()=>{TE.sujo=true;trUi()}));$('trNome').addEventListener('input',()=>{TE.sujo=true;trUi()});
$('trAdd').onclick=()=>{trLinha(null,true);TE.sujo=true};
$('trIt').addEventListener('input',()=>TE.sujo=true);
$('trIt').addEventListener('change',e=>{const r=e.target.closest('.tr-row');if(!r||e.target.dataset.f!=='n')return;const n=e.target.value.trim(),u=n&&T.ultimaVez(n,TE.k);
  if(u){const q=f=>r.querySelector(`[data-f=${f}]`);if(!q('s').value&&!q('r').value&&!q('kg').value){if(u.x.s)q('s').value=u.x.s;if(u.x.r)q('r').value=u.x.r;if(u.x.kg!=null)q('kg').value=fmtIn(u.x.kg,1)}}
  trUltima(r);trUi()});
$('trIt').addEventListener('click',e=>{const x=e.target.closest('.tr-x');if(x){x.closest('.tr-row').remove();TE.sujo=true;trUi()}});
$('trSS').onclick=e=>{const sx=e.target.closest('[data-sx]');
  if(sx){const n=sx.dataset.sx,u=T.ultimaVez(n,TE.k);trLinha(u?{...u.x,n}:{n});TE.sujo=true;trUi();return}
  if(e.target.closest('[data-rep]')){const u=T.ultimoCom(TE.g,TE.k);if(u&&u.t.it){u.t.it.forEach(x=>trLinha(x));if(!$('trNome').value&&u.t.nome)$('trNome').value=u.t.nome;TE.sujo=true;trUi()}}};
$('trSug').onclick=e=>{if(!e.target.closest('[data-usa]'))return;const s=T.sugestao(TE.k);if(s&&s.g){TE.g=[...s.g];TE.tipo='musc';TE.sujo=true;$('trSug').innerHTML='';trUi()}};
$('trM').addEventListener('click',e=>{if(e.target.closest('[data-trno]'))trFecha()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('trM').hidden&&$('dlg').hidden){e.preventDefault();trFecha()}});
$('trOk').onclick=()=>{const it=[];let ruim=null;
  $('trIt').querySelectorAll('.tr-row').forEach(r=>{const g=f=>r.querySelector(`[data-f=${f}]`).value.trim(),n=g('n'),s=g('s'),rr=g('r'),kg=g('kg');
    if(!n){if(s||rr||kg)ruim=ruim||r.querySelector('[data-f=n]');return}
    it.push({n,s,r:rr,kg:kg.replace(/,$/,'')})});
  if(ruim){shake(ruim);ruim.focus();toast('Dê um nome ao exercício ou apague a linha.');return}
  const a=T.hm($('trIni').value),b=T.hm($('trFim').value);
  if(a!=null&&b!=null&&a===b){shake($('trFim'));toast('O fim precisa ser diferente do início.');return}
  if(it.some(x=>x.kg&&!(+x.kg.replace(',','.')<=1000))){toast('Use uma carga de até 1.000 kg.');return}
  const kmV=$('trKm').value.replace(/,$/,'');
  const lt=T.limpaTr([{ini:$('trIni').value,fim:$('trFim').value,min:$('trMin').value,km:kmV,obs:$('trObs').value,tipo:TE.tipo,g:TE.g,nome:$('trNome').value,it}]);
  if(!lt){toast('Escolha o que você fez (por exemplo, Braços ou Corrida) ou quanto tempo durou.');shake($('trOk'));return}
  const k=TE.k,d=ST.dia(k)||{},l=[...(d.tr||[])],ed=TE.i!=null,old=ed?l[TE.i]:null;
  /* recorde: carga maior que todos os dias anteriores (e que a versão antiga deste treino, ao editar) */
  const t=lt[0],pr=(t.it||[]).filter(x=>x.kg>0).map(x=>({x,rc:T.recorde(x.n,TE.k)})).filter(o=>o.rc&&o.rc.kg>0&&o.x.kg>o.rc.kg&&!(old&&(old.it||[]).some(y=>T.nz(y.n)===T.nz(o.x.n)&&y.kg>=o.x.kg)));if(ed)l[TE.i]=t;else l.push(t);
  const r=ST.setDia(k,{...d,tr:l});TE.sujo=false;trFecha(true);
  toast(pr.length?`Novo recorde: ${pr[0].x.n} com ${T.fmtKg(pr[0].x.kg)} kg!`+(pr.length>1?` E mais ${pr.length-1}.`:''):ed?'Treino atualizado.':'Treino salvo!',()=>ST.restaura(k,r.antes))};
function trApaga(k,i){const d=ST.dia(k);if(!d||!d.tr||!d.tr[i])return;const r=ST.setDia(k,{...d,tr:d.tr.filter((_,j)=>j!==i)});toast('Treino excluído.',()=>ST.restaura(k,r.antes))}
$('trDel').onclick=async()=>{if(TE.i==null)return;if(!(await ask('Excluir este treino?','Ele será apagado deste dia. Você pode desfazer logo em seguida.','Excluir',true)))return;trApaga(TE.k,TE.i);TE.sujo=false;trFecha(true)};
/* botões de treino em qualquer página: data-trn (novo), data-tre (editar), data-trx (excluir) */
document.addEventListener('click',async e=>{const a=e.target.closest('[data-trn],[data-tre],[data-trx]');if(!a)return;e.preventDefault();
  if(a.dataset.trn){trAbre(a.dataset.trn,null,a.dataset.g?{g:a.dataset.g.split(','),tipo:'musc'}:null);return}
  const[k,i]=(a.dataset.tre||a.dataset.trx).split('|');
  if(a.dataset.tre)trAbre(k,+i);else if(await ask('Excluir este treino?',`O treino de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true))trApaga(k,+i)});
function trCard(t,i,k){const info=[T.horaTxt(t),T.durTxt(t.min),T.kmTxt(t),T.ritmo(t),T.TN[t.tipo]].filter(Boolean).join(' · ');
  return`<div class="tr-c"><div class="tr-ch"><div><b>${esc(T.titulo(t))}</b><small>${info}</small></div><div class="hl-a"><button type="button" data-tre="${k}|${i}" aria-label="Editar treino" title="Editar">${ICO.edit}</button><button type="button" data-trx="${k}|${i}" aria-label="Excluir treino" title="Excluir">${ICO.del}</button></div></div>`+
    (t.g&&t.nome?`<div class="tags">${t.g.map(g=>`<span>${T.nomeG(g)}</span>`).join('')}</div>`:'')+
    (t.obs?`<p class="hl-n">${esc(t.obs)}</p>`:'')+(t.it?`<ul class="tr-ul">${t.it.map(x=>`<li><span>${esc(x.n)}</span><small>${esc(T.itTxt(x))}</small></li>`).join('')}</ul>`:'')+'</div>'}
const trCards=(d,k)=>d&&d.tr?`<div class="tr-list">${d.tr.map((t,i)=>trCard(t,i,k)).join('')}</div>`:'';
C.treino=trAbre;

/* ================= PAINEL ================= */
let semBanner=false;
/* logo depois de entrar: pede altura, peso e cintura (some por 7 dias com "Agora não") */
function bannerCorpo(){const cd=+store.get('cf-corpo-depois')||0;
  return N.logado()&&!ST.demo&&C.conta&&C.conta.corpoIncompleto()&&Date.now()-cd>7*864e5?`<div class="banner ct-corpo-b"><span><b>Conte um pouco sobre seu corpo.</b> Com altura, peso e cintura na sua conta, o site calcula seu IMC e já preenche seus registros. Leva 1 minuto.</span><span class="cf-btns"><a class="btn pri sm" href="#conta?corpo=1">Preencher agora</a><button class="btn ghost sm" type="button" data-corpo0>Agora não</button></span></div>`:''}
function painel(){const h=D.hoje(),p=ST.d.perfil,ks=ST.chaves();
  $('pnData').textContent=cap(D.SEM[D.dow(h)])+(D.dow(h)>0&&D.dow(h)<6?'-feira':'')+', '+D.longa(h).replace(/ de \d{4}$/,'');
  $('pnOla').textContent=hello().replace('!','')+(p.nome?', '+p.nome:'')+'!';
  const B=$('pnBody');
  if(!ks.length&&!p.altura){$('pnSub').textContent='Vamos começar? Leva menos de um minuto.';B.innerHTML=bannerCorpo()+boasVindas();ligaBV();return}
  $('pnSub').textContent=ks.length?`${f0(ks.length)} ${ks.length===1?"dia registrado":"dias registrados"} desde ${D.curta(ks[0])}.`:'Seu perfil está pronto. Registre seu primeiro dia!';
  const hj=ST.dia(h)||{},pu=ST.corpo('peso'),meta=ST.metaAgua(),msE=ST.d.metas.exSemana;
  const semI=D.semIni(h),lS=ST.entre(semI,h),exS=lS.reduce((a,r)=>a+(r.ex||0),0),nTr=lS.reduce((a,r)=>a+(r.tr?r.tr.length:0),0),msT=ST.d.metas.trSemana;
  let html='';
  /* convite para entrar na conta (visitante), no intervalo escolhido em Configurações */
  if(!semBanner&&ks.length&&N.deveLembrarConta())html+=`<div class="banner"><span>Seus ${f0(ks.length)} ${ks.length===1?'dia registrado está':'dias registrados estão'} só neste aparelho. Crie uma conta grátis para não perder nada e ver em qualquer aparelho.</span><span class="cf-btns"><a class="btn pri sm" href="#conta?modo=criar" data-bk>Criar conta</a><button class="btn ghost sm" type="button" data-bk0>Depois</button></span></div>`;
  /* logo depois de entrar: pede altura, peso e cintura (some por 7 dias com "Agora não") */
  html+=bannerCorpo();
  /* cartões principais */
  let pesoK='<p class="k-v">–</p><p class="k-s">Registre seu peso</p>',imcK='<p class="k-v">–</p><p class="k-s">'+(p.altura?'Registre seu peso':'Informe sua altura em <a href="#metas">Metas</a>')+'</p>';
  if(pu){const ant=ST.ultimo('peso',D.add(pu.k,-30)),dif=ant&&ant.k!==pu.k?pu.v-ant.v:null,mp=ST.d.metas.peso;
    const bom=dif!=null&&mp!=null&&Math.sign(dif)===Math.sign(mp-ant.v);
    pesoK=`<p class="k-v">${f1(pu.v)}<small>kg</small></p><p class="k-s">${cap(D.rel(pu.k))}${dif!=null?` · <span class="${bom?'up-g':'neu'}">${dif>0?'+':dif<0?'−':''}${f1(Math.abs(dif))} kg</span> desde ${D.dm(ant.k)}`:''}</p>`;
    const b=ST.imc(pu.v);if(b){const c=cls(b);imcK=`<p class="k-v">${f1(b)}</p><p class="k-s"><span style="color:${c[2]};font-weight:700">${c[1]}</span>${ST.idade()!=null&&ST.idade()<18?' · use curvas de crescimento':''}</p>`}}
  const pa=Math.min(1,(hj.agua||0)/meta),pe=msT?Math.min(1,nTr/msT):msE?Math.min(1,exS/msE):0;
  html+=`<div class="kpis">
    <div class="kpi"><p class="k-t">${ICO.peso}Peso atual</p>${pesoK}</div>
    <div class="kpi"><p class="k-t">${ICO.imc}IMC</p>${imcK}</div>
    <div class="kpi"><p class="k-t">${ICO.agua}Água hoje</p><p class="k-v">${f0(hj.agua||0)}<small>/ ${f0(meta)} ml</small></p><div class="bar-p"><i style="width:${pa*100}%"></i></div><div class="qadd" data-q="agua"><button type="button" data-n="250">+250</button><button type="button" data-n="500">+500</button><button type="button" data-n="-250" aria-label="Tirar 250 ml">−250</button></div></div>
    <div class="kpi"><p class="k-t">${ICO.ex}Treinos na semana</p><p class="k-v">${nTr}<small>${msT?'/ '+msT+' ':''}${(msT||nTr)===1?'treino':'treinos'}</small></p><div class="bar-p"><i style="width:${pe*100}%"></i></div><p class="k-s">${f0(exS)} de ${f0(msE)} min de exercício</p><div class="qadd"><button type="button" data-trn="${h}">+ Registrar treino</button></div></div></div>`;
  html+=academia(h);
  /* semana e sequência */
  let seq=0,c=hj&&ST.dia(h)?h:D.add(h,-1);while(ST.dia(c)){seq++;c=D.add(c,-1)}
  const wk=[...Array(7)].map((_,i)=>{const k=D.add(semI,i),d=ST.dia(k);return`<div class="${k===h?'td':''}">${D.SEMC[D.dow(k)]}<i class="${d?(d.agua>=meta||d.ex>0?'ok':'mid'):''}" title="${D.curta(k)}${d?': registrado':''}"></i></div>`}).join('');
  const mes=ks.filter(k=>k.slice(0,7)===h.slice(0,7)).length;
  html+=`<div class="pn-grid"><div class="card ch-card"><h2>Peso nos últimos 90 dias</h2><p class="sub">${ST.d.metas.peso?'Linha tracejada: sua meta.':'Defina uma meta de peso em Metas para vê-la aqui.'}</p><div id="pnCh1"></div></div>
    <div class="card"><h2>Esta semana</h2><div class="week">${wk}</div><p class="k-s" style="margin-top:14px;color:var(--mu);font-size:13.5px">Verde forte: bateu a água ou se exercitou. Verde claro: registrou.</p>
    <div class="kpis" style="grid-template-columns:1fr 1fr;margin:14px 0 0"><div class="kpi" style="padding:14px"><p class="k-t">${ICO.fogo}Sequência</p><p class="k-v">${seq}<small>${seq===1?'dia':'dias'}</small></p></div><div class="kpi" style="padding:14px"><p class="k-t">Neste mês</p><p class="k-v">${mes}<small>${mes===1?'dia':'dias'}</small></p></div></div></div></div>
    <div class="ch-grid" style="margin-top:0"><div class="card ch-card"><h2>Água nos últimos 14 dias</h2><p class="sub">Meta diária: ${f0(meta)} ml</p><div id="pnCh2"></div></div><div class="card ch-card"><h2>Exercício nas últimas 8 semanas</h2><p class="sub">Meta semanal: ${msE} min</p><div id="pnCh3"></div></div></div>
    <div class="card" style="margin-top:16px"><div class="hl-h"><h2 style="margin:0;font-size:17px">Registro de hoje</h2><a class="btn ghost sm" href="#registrar" data-ed="${h}">${ST.dia(h)?'Editar hoje':'Registrar hoje'}</a></div>${ST.dia(h)?tagsDia(ST.dia(h),1,h):'<p class="sub" style="margin:10px 0 0">Nada registrado hoje ainda.</p>'}</div>`;
  B.innerHTML=html;
  /* gráficos do painel */
  const de=D.add(h,-89),ag=G.agrupa(de,h,ST.entre(de,h),['peso']);
  G.desenha($('pnCh1'),{tipo:'linha',rot:ag.rot,dica:ag.dica,series:[{nome:'Peso',v:ag.acc.map(a=>a.peso?a.peso.s/a.peso.n:null)}],liga:1,un:'kg',dec:1,meta:ST.d.metas.peso?{v:ST.d.metas.peso,nome:'Meta'}:null,vazio:'Registre seu peso para ver a evolução aqui.',titulo:'Peso nos últimos 90 dias'});
  const d14=D.add(h,-13),a14=G.agrupa(d14,h,ST.entre(d14,h),['agua']);
  G.desenha($('pnCh2'),{tipo:'barras',rot:a14.rot,dica:a14.dica,series:[{nome:'Água',cls:'s2',v:a14.acc.map(a=>a.agua?a.agua.s:null)}],un:'ml',meta:{v:meta,nome:'Meta'},vazio:'Registre a água do dia para ver aqui.',titulo:'Água nos últimos 14 dias'});
  const w0=D.add(semI,-49),wr=[...Array(8)].map((_,i)=>D.add(w0,i*7)),wl=ST.entre(w0,h);
  G.desenha($('pnCh3'),{tipo:'barras',rot:wr.map(D.dm),dica:wr.map(k=>'Semana de '+D.dm(k)+' a '+D.dm(D.add(k,6))),series:[{nome:'Exercício',v:wr.map(k=>{const e=D.add(k,6);const t=wl.filter(r=>r.k>=k&&r.k<=e).reduce((a,r)=>a+(r.ex||0),0);return t||null})}],un:'min',meta:msE?{v:msE,nome:'Meta'}:null,vazio:'Registre exercícios para ver aqui.',titulo:'Exercício por semana'});
}
/* cartão da academia: sugestão do próximo treino, último treino e descanso de cada grupo */
function academia(h){const ul=[...T_ult()],s=T.sugestao(h);
  if(!ul.length)return`<div class="card tr-pn"><div class="hl-h"><h2>Academia</h2><button class="btn pri sm" type="button" data-trn="${h}">+ Registrar treino</button></div><p class="sub" style="margin:8px 0 0">Anote o horário, os grupos musculares (vários no mesmo dia, se quiser) e os exercícios com séries, repetições e carga. O site sugere o próximo treino, avisa quando um músculo ainda está descansando e mostra a evolução das suas cargas nos gráficos.</p></div>`;
  const u=ul[0],ds=s?s.ds:T.descanso(h);
  const sug=!s?'':s.descansar?`<p class="tr-big">Dia de descanso ou cardio leve</p><p class="k-s">Você treinou todos os grupos nos últimos 2 dias.</p>`:
    `<p class="k-s">Sugestão para hoje</p><p class="tr-big">${esc(s.n)}</p><p class="k-s">${s.dias!=null?`Sem treinar há ${s.dias} dias.`:'Ainda não registrado.'}</p><button class="btn pri sm" type="button" data-trn="${h}" data-g="${s.g.join(',')}">Começar este treino</button>`;
  const cl=v=>v==null?'r0':v<=1?'r3':v<=4?'r2':'r1',tx=v=>v==null?'nunca':v===0?'hoje':v===1?'ontem':'há '+v+' dias';
  return`<div class="card tr-pn"><div class="hl-h"><h2>Academia</h2><button class="btn ghost sm" type="button" data-trn="${h}">+ Registrar treino</button></div>
    <div class="tr-pn-g"><div class="tr-pn-s">${sug}</div>
    <div class="tr-pn-u"><p class="k-s">Último treino · ${cap(D.rel(u.k))}</p><p class="tr-big sm">${esc(T.titulo(u.t))}</p><p class="k-s">${[T.horaTxt(u.t),T.durTxt(u.t.min),u.t.it?u.t.it.length+' exercícios':''].filter(Boolean).join(' · ')}</p><button class="mini" type="button" data-tre="${u.k}|${u.j}">Ver ou editar</button></div>
    <div class="tr-mus"><p class="k-s">Descanso de cada grupo</p><div>${T.GRUPOS.map(g=>`<span class="${cl(ds[g.k])}"><b>${g.n}</b><small>${tx(ds[g.k])}</small></span>`).join('')}</div>
    <p class="tr-leg"><i class="r3"></i>descansando <i class="r2"></i>pronto <i class="r1"></i>faz tempo</p></div></div></div>`}
function* T_ult(){const ks=ST.chaves();for(let i=ks.length-1;i>=0;i--){const tr=ST.dia(ks[i]).tr;if(tr){yield{k:ks[i],t:tr[tr.length-1],j:tr.length-1};return}}}
function boasVindas(){return`<div class="card welcome"><div><p class="eyebrow"><i></i>Boas-vindas</p><h2>Seu espaço para acompanhar o corpo com <span class="grad">calma</span>.</h2><p class="sub">Registre peso, água, treinos da academia e como você se sentiu. O site mostra gráficos, calendário e metas, e, com a conta (opcional), tudo fica salvo e aparece em qualquer aparelho.</p><ul class="badges" style="margin-top:18px"><li>Treinos com horário e cargas</li><li>Edite ou apague qualquer dia</li><li>Gráficos de 7 dias a 30 anos</li><li>Salvo na conta, a cada mudança</li></ul></div>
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
function tagsDia(d,cards,k){const t=[];if(d.peso!=null)t.push(`Peso <b>${f1(d.peso)} kg</b>`);if(d.cintura!=null)t.push(`Cintura <b>${f1(d.cintura)} cm</b>`);if(d.agua!=null)t.push(`Água <b>${f0(d.agua)} ml</b>`);
  if(d.tr&&!cards)for(const x of d.tr){const gt=T.gruposTxt(x.g);t.push((x.nome?`<b>${esc(x.nome)}</b>`:gt?`Treino <b>${esc(gt)}</b>`:`<b>${T.TN[x.tipo]}</b>`)+[T.horaTxt(x),T.durTxt(x.min),T.kmTxt(x),x.it?x.it.length+(x.it.length===1?' exercício':' exercícios'):''].filter(Boolean).map(v=>' · '+v).join(''))}if(d.ref!=null)t.push(`Refeições <b>${d.ref}</b>`);if(d.disp!=null)t.push(`Disposição <b>${ST.DISP[d.disp].toLowerCase()}</b>`);
  return(t.length?`<div class="tags">${t.map(x=>`<span>${x}</span>`).join('')}</div>`:'')+(d.nota?`<p class="hl-n">${esc(d.nota)}</p>`:'')+(!cards&&d.tr?d.tr.filter(x=>x.obs).map(x=>`<p class="hl-n"><b>${esc(T.titulo(x))}:</b> ${esc(x.obs)}</p>`).join(''):'')+(cards?trCards(d,k):'')}
$('pnBody').addEventListener('click',e=>{const q=e.target.closest('.qadd[data-q] button');
  if(q){const k=D.hoje(),campo=q.parentNode.dataset.q,n=+q.dataset.n,r=ST.somaDia(k,campo,n);toast(campo==='agua'?(n>0?`+${n} ml de água`:`${n} ml de água`):`+${n} min de exercício`,()=>ST.restaura(k,r.antes));return}
  if(e.target.closest('[data-bk]')){semBanner=true;return}
  if(e.target.closest('[data-bk0]')){semBanner=true;N.adiarLembreteConta();painel();return}
  if(e.target.closest('[data-corpo0]')){store.set('cf-corpo-depois',String(Date.now()));painel();return}
  const ed=e.target.closest('[data-ed]');if(ed){e.preventDefault();editar(ed.dataset.ed)}});

/* ================= REGISTRAR ================= */
const ICO_OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const R={k:D.hoje(),auto:{},ref:null,disp:null,sujo:false,per:30,busca:'',lim:30};
$('rRef').innerHTML=[0,1,2,3,4,5,6,7,8].map(n=>`<button type="button" data-n="${n}" aria-pressed="false" aria-label="${n===8?'8 ou mais':n} refeições">${n===8?'8+':n}</button>`).join('');$('rRef').classList.add('c9');
const DCOR=['','#e5534b','#f08a4b','#f2b84b','#5fd3a0','#34c88a'];
$('rDisp').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-pressed="false"><i style="--c:${DCOR[n]}"></i>${ST.DISP[n]}</button>`).join('');
mask($('rPeso'),MASK.w);mask($('rCint'),MASK.w);mask($('rAgua'),DIG(5));
$('rData').max=D.hoje();$('rData').min=D.INICIO;
document.querySelectorAll('#p-registrar .qadd').forEach(q=>q.onclick=e=>{const b=e.target.closest('button');if(!b)return;const el=$(q.dataset.for),v=(lerN(el.value)||0)+ +b.dataset.n;el.value=String(Math.min(+el.maxLength>4?20000:1440,v));R.sujo=true;prevR()});
$('rRef').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;R.ref=R.ref===n?null:n;$('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.ref)));R.sujo=true};
$('rDisp').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;R.disp=R.disp===n?null:n;$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.disp)));R.sujo=true};
['rPeso','rCint','rAgua','rNota'].forEach(id=>$(id).addEventListener('input',()=>{R.sujo=true;prevR();if(id==='rPeso'||id==='rCint')autoTxt()}));
$('rNota').addEventListener('input',()=>{$('rNotaC').textContent=$('rNota').value.length+'/2000'});
function carrega(k){R.k=k;R.sujo=false;$('rData').value=k;const d=ST.dia(k)||{};
  $('rPeso').value=fmtIn(d.peso,1);$('rCint').value=fmtIn(d.cintura,1);$('rAgua').value=fmtIn(d.agua,0);$('rNota').value=d.nota||'';$('rNotaC').textContent=(d.nota||'').length+'/2000';
  R.ref=d.ref!=null?Math.min(8,d.ref):null;R.disp=d.disp||null;
  $('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.ref)));$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===R.disp)));
  ['rPeso','rCint','rAgua'].forEach(id=>err(id));trLista();
  /* peso e cintura em branco: traz o último valor conhecido (da conta ou do último registro); a pessoa troca se quiser */
  R.auto={};const lim=v=>v&&D.diff(v.k,k)<=365;
  if(d.peso==null){const v=ST.corpo('peso',k);if(lim(v)){$('rPeso').value=fmtIn(v.v,1);R.auto.peso=v}}
  if(d.cintura==null){const v=ST.corpo('cintura',k);if(lim(v)){$('rCint').value=fmtIn(v.v,1);R.auto.cintura=v}}
  autoTxt();
  const id=ST.idade();$('rMenor').hidden=!(id!=null&&id<18);
  $('rMais').open=d.ref!=null||!!d.disp||!!d.nota;
  $('rStatus').textContent=ST.dia(k)?'Editando o registro de '+D.rel(k):'Novo registro para '+D.rel(k);$('rDel').hidden=!ST.dia(k);
  prevR();lista()}
function autoTxt(){const a=R.auto||{},el=$('rAuto'),pe=a.peso&&$('rPeso').value===fmtIn(a.peso.v,1)?a.peso:null,ci=a.cintura&&$('rCint').value===fmtIn(a.cintura.v,1)?a.cintura:null;
  if(!pe&&!ci){el.hidden=true;return}const x=pe||ci,lg=N.logado();
  el.innerHTML=`${ICO_OK}<span>Trouxemos ${pe?`o peso <b>${fm(pe.v,pe.v%1?1:0)} kg</b>`:''}${pe&&ci?' e ':''}${ci?`a cintura <b>${fm(ci.v,ci.v%1?1:0)} cm</b>`:''} ${lg?'dos dados da sua conta':'do seu último registro'} (${x.fonte==='perfil'?'informado em':'de'} ${D.curta(x.k)}). Mudou? É só trocar o número.</span>`;el.hidden=false}
function prevR(){const w=lerN($('rPeso').value),a=lerN($('rAgua').value),p=[];
  if(w&&w>=10&&w<=350&&ST.d.perfil.altura){const b=ST.imc(w);p.push(`IMC do dia: <b>${f1(b)}</b> (${nomeCat(b).toLowerCase()})`)}
  if(a&&a>0)p.push(`Água: <b>${Math.round(a/ST.metaAgua()*100)}%</b> da meta`);
  $('rPrev').innerHTML=p.join(' · ')}
function leR(){const w=campo('rPeso',10,350,'Use um peso entre 10 e 350 kg.'),c=campo('rCint',30,250,'Use uma cintura entre 30 e 250 cm.'),a=campo('rAgua',0,20000,'Até 20.000 ml.');
  if(!w.ok||!c.ok||!a.ok)return null;
  return{peso:w.v,cintura:c.v,agua:a.v,tr:(ST.dia(R.k)||{}).tr||[],ref:R.ref,disp:R.disp,nota:$('rNota').value}}
function trLista(){const d=ST.dia(R.k)||{};$('rTr').innerHTML=d.tr?d.tr.map((t,i)=>trCard(t,i,R.k)).join(''):`<p class="tr-vz">Nenhum treino em ${D.rel(R.k)}.</p>`}
$('rTrAdd').onclick=()=>trAbre(R.k,null);
$('rData').addEventListener('change',async()=>{const k=$('rData').value;if(!D.ok(k)||k>D.hoje()){$('rData').value=R.k;toast('Escolha uma data até hoje.');return}
  if(R.sujo&&k!==R.k&&!(await ask('Descartar alterações?','Você mudou campos deste dia e ainda não salvou.','Descartar',true))){$('rData').value=R.k;return}carrega(k)});
$('rSalva').onclick=()=>{const o=leR();if(!o){const b=document.querySelector('#p-registrar .f.bad input');if(b){shake(b);b.focus()}return}
  if(!ST.limpaDia(o)){if(ST.dia(R.k)){$('rDel').click();return}toast('Preencha pelo menos um campo para salvar.');shake($('rSalva'));return}
  const k=R.k,r=ST.setDia(k,o);R.sujo=false;toast(r.antes?'Registro atualizado.':'Dia salvo!',()=>{ST.restaura(k,r.antes);carrega(k)});carrega(k)};
$('rLimpa').onclick=()=>{R.auto={};$('rAuto').hidden=true;['rPeso','rCint','rAgua','rNota'].forEach(id=>$(id).value='');R.ref=R.disp=null;$('rRef').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));$('rDisp').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));$('rNotaC').textContent='0/2000';R.sujo=!!ST.dia(R.k);prevR()};
$('rDel').onclick=async()=>{const k=R.k;if(!ST.dia(k))return;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;
  const r=ST.delDia(k);toast('Registro excluído.',()=>{ST.restaura(k,r.antes);carrega(k)});carrega(k)};
/* histórico */
$('hPer').onclick=e=>{const b=e.target.closest('button');if(!b)return;if($('hBusca').value){$('hBusca').value='';R.busca=''}R.per=+b.dataset.d;R.lim=30;$('hPer').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));lista()};
$('hBusca').oninput=()=>{R.busca=norm($('hBusca').value.trim());R.lim=30;lista()};
$('hMais').onclick=()=>{R.lim+=30;lista()};
/* busca por data: 10/12/2026, 10/12, 12/2026, dezembro de 2026, 2026 */
function dataBusca(t){t=norm(t).replace(/\bde\b/g,' ').replace(/\s+/g,' ').trim();if(!t)return null;const h=D.hoje(),y0=+h.slice(0,4);let m,k;
  if((k=D.ler(t)))return[k,k,'d'];
  if((m=t.match(/^(\d{1,2})[\/.\-](\d{1,2})$/))){const ks=y0+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');if(D.ok(ks))return ks>h?[D.addM(ks,-12),D.addM(ks,-12),'d']:[ks,ks,'d']}
  const mes=i=>[i,D.MES.findIndex(x=>norm(x)===i)];
  if((m=t.match(/^(\d{1,2})[\/.\-](\d{4})$/))&&+m[1]>=1&&+m[1]<=12){const a=m[2]+'-'+String(m[1]).padStart(2,'0')+'-01';return[a,D.add(D.addM(a,1),-1),'m']}
  if((m=t.match(/^([a-zç]+)(?: (\d{4}))?$/))){const i=D.MES.findIndex(x=>norm(x)===m[1]);if(i>=0){let y=m[2]?+m[2]:y0;if(!m[2]&&i>new Date().getMonth())y--;const a=y+'-'+String(i+1).padStart(2,'0')+'-01';return[a,D.add(D.addM(a,1),-1),'m']}}
  if((m=t.match(/^(20\d{2})$/)))return[m[1]+'-01-01',m[1]+'-12-31','a'];
  return null}
function lista(){const h=D.hoje(),bt=$('hBusca').value.trim(),dt=dataBusca(bt);let l,info='';
  if(dt){l=ST.entre(dt[0],dt[1]).reverse();info=dt[2]==='d'?cap(D.longa(dt[0])):`${D.curta(dt[0])} a ${D.curta(dt[1]>h?h:dt[1])}: ${l.length} ${l.length===1?'dia registrado':'dias registrados'}`}
  else{const de=R.busca?D.INICIO:R.per?D.add(h,-(R.per-1)):D.INICIO;l=ST.entre(de,h).reverse();if(R.busca)info='Buscando em todo o histórico.'}
  $('hInfo').textContent=info;$('hPer').classList.toggle('off',!!bt);
  if(dt&&dt[2]==='d'){const k=dt[0],d=ST.dia(k),ul=$('hList');$('hMais').hidden=true;
    ul.innerHTML=k>h||k<D.INICIO?`<li class="vazio"><b>Data fora do período</b>Escolha um dia entre ${D.curta(D.INICIO)} e hoje.</li>`:
      `<li class="cur"><div class="hl-h"><div><b>${cap(D.rel(k))}</b> <small>${D.curta(k)}</small></div><div class="hl-a">${d?`<button type="button" data-e="${k}" aria-label="Editar ${D.curta(k)}" title="Editar">${ICO.edit}</button><button type="button" data-x="${k}" aria-label="Excluir ${D.curta(k)}" title="Excluir">${ICO.del}</button>`:''}</div></div>${d?tagsDia(d,1,k):'<p class="sub" style="margin:8px 0">Nada registrado neste dia.</p>'}<div class="go-row" style="margin-top:10px"><button class="btn ghost sm" type="button" data-e="${k}">${d?'Editar este dia':'Registrar este dia'}</button><button class="btn ghost sm" type="button" data-trn="${k}">+ Treino</button></div></li>`;return}
  if(R.busca&&!dt)l=l.filter(r=>norm((r.nota||'')+' '+(r.exTipo||'')+' '+(r.tr||[]).map(t=>(t.it||[]).map(x=>x.n).join(' ')+' '+T.TN[t.tipo]+' '+(t.obs||'')).join(' ')).includes(R.busca));
  const ul=$('hList');
  if(!l.length){ul.innerHTML=`<li class="vazio"><b>${bt?'Nada encontrado':'Nenhum registro neste período'}</b>${bt?'Tente outra palavra ou uma data, como 10/12/2026.':'Use o formulário ao lado para registrar.'}</li>`;$('hMais').hidden=true;return}
  ul.innerHTML=l.slice(0,R.lim).map(r=>`<li class="${r.k===R.k?'cur':''}"><div class="hl-h"><div><b>${cap(D.rel(r.k))}</b> <small>${D.curta(r.k)}</small></div><div class="hl-a"><button type="button" data-e="${r.k}" aria-label="Editar ${D.curta(r.k)}" title="Editar">${ICO.edit}</button><button type="button" data-x="${r.k}" aria-label="Excluir ${D.curta(r.k)}" title="Excluir">${ICO.del}</button></div></div>${tagsDia(r)}</li>`).join('');
  $('hMais').hidden=l.length<=R.lim;$('hMais').textContent=`Mostrar mais (${l.length-R.lim} restantes)`}
$('hList').onclick=async e=>{const ed=e.target.closest('[data-e]'),dx=e.target.closest('[data-x]');
  if(ed){if(R.sujo&&ed.dataset.e!==R.k&&!(await ask('Descartar alterações?','Você mudou campos e ainda não salvou.','Descartar',true)))return;carrega(ed.dataset.e);$('p-registrar').querySelector('.form-card').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(dx){const k=dx.dataset.x;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;const r=ST.delDia(k);toast('Registro excluído.',()=>{ST.restaura(k,r.antes);if(R.k===k)carrega(k)});if(R.k===k)carrega(k);else lista()}};
function editar(k){R.alvo=k;if(cur==='registrar')carrega(k);else nav('registrar')}
C.editar=editar;

/* ================= GRÁFICOS ================= */
const GR={d:30,de:'',ate:'',ex:''};
$('gPer').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('gPer').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  if(b.dataset.d==='c'){GR.d='c';$('gCust').hidden=false;if(!$('gDe').value){$('gAte').value=D.hoje();$('gDe').value=D.add(D.hoje(),-89)}}else{GR.d=+b.dataset.d;$('gCust').hidden=true}graficos()};
['gDe','gAte'].forEach(id=>$(id).addEventListener('change',graficos));
function periodo(){const h=D.hoje(),ks=ST.chaves();
  if(GR.d==='c'){let a=$('gDe').value,b=$('gAte').value;if(!D.ok(a))a=D.add(h,-29);if(!D.ok(b)||b>h)b=h;if(a>b)[a,b]=[b,a];if(a<D.INICIO)a=D.INICIO;if(b<a)b=a;return[a,b]}
  if(GR.d===0){const a=ks.length?ks[0]:D.add(h,-29);return[a>h?D.add(h,-29):(D.diff(a,h)<6?D.add(h,-6):a),h]}
  const a=D.add(h,-(GR.d-1));return[a<D.INICIO?D.INICIO:(D.diff(D.INICIO,h)<6?D.INICIO:a),h]}
function graficos(){const[de,ate]=periodo(),dias=D.diff(de,ate)+1,
    l=ST.entre(de,ate).map(r=>r.tr?{...r,trN:r.tr.length,vol:r.tr.reduce((a,t)=>a+T.vol(t),0)||null,km:r.tr.reduce((a,t)=>a+(t.km||0),0)||null}:r);
  $('gDe').max=$('gAte').max=D.hoje();$('gDe').min=$('gAte').min=D.INICIO;
  const ag=G.agrupa(de,ate,l,['peso','cintura','agua','ex','ref','disp','trN','vol','km']),un={dia:'dia',semana:'semana',mes:'mês',ano:'ano'}[ag.tipo];
  $('gInfo').textContent=`${D.curta(de)} a ${D.curta(ate)} · ${f0(dias)} dias · agrupado por ${un} · ${f0(l.length)} ${l.length===1?'dia':'dias'} com registro`;
  const pes=l.filter(r=>r.peso!=null),ags=l.filter(r=>r.agua!=null),exT=l.reduce((a,r)=>a+(r.ex||0),0),meta=ST.metaAgua();
  const dP=pes.length>1?pes[pes.length-1].peso-pes[0].peso:null;
  $('gResumo').innerHTML=[
    [pes.length?f1(pes[pes.length-1].peso)+' kg':'–',pes.length>1?`Peso · ${dP>0?'+':dP<0?'−':''}${f1(Math.abs(dP))} kg no período`:'Último peso no período'],
    [ags.length?f0(ags.reduce((a,r)=>a+r.agua,0)/ags.length)+' ml':'–',ags.length?`Água por dia · meta batida em ${f0(ags.filter(r=>r.agua>=meta).length)} de ${f0(ags.length)} dias`:'Água por dia (média)'],
    [(()=>{const n=l.reduce((a,r)=>a+(r.trN||0),0);return f0(n)+(n===1?' treino':' treinos')})(),`${f0(exT)} min de exercício · média de ${f0(exT/Math.max(1,dias/7))} min por semana`],
    [`${f0(l.length)} de ${f0(dias)}`,`Dias registrados (${Math.round(l.length/dias*100)}%)`]].map((t,i)=>`<div class="t" style="--i:${i}"><b>${t[0]}</b><span>${t[1]}</span></div>`).join('');
  const mv=f=>ag.acc.map(a=>a[f]?a[f].s/a[f].n:null),sm=f=>ag.acc.map(a=>a[f]?a[f].s:null);
  const alt=ST.d.perfil.altura,hm=alt?(alt/100)**2:null,msE=ST.d.metas.exSemana,msT=ST.d.metas.trSemana;
  const exMeta={dia:msE/7,semana:msE,mes:msE*30.44/7,ano:msE*52.18}[ag.tipo];
  const tem=f=>l.some(r=>r[f]!=null);
  const CH=[
    {id:'peso',t:'Peso',s:alt?'Faixa verde: peso saudável para a sua altura.':'Informe sua altura em Metas para ver a faixa saudável.',tipo:'linha',v:mv('peso'),un:'kg',dec:1,meta:ST.d.metas.peso?{v:ST.d.metas.peso,nome:'Meta'}:null,faixa:hm?{de:18.5*hm,ate:24.9*hm,nome:'Faixa saudável'}:null,wide:1},
    {id:'imc',t:'IMC',s:'Faixa verde: 18,5 a 24,9 (adultos).',tipo:'linha',v:hm?mv('peso').map(v=>v==null?null:v/hm):[],un:'',dec:1,faixa:{de:18.5,ate:24.9,nome:'Normal'},so:alt&&tem('peso')},
    {id:'agua',t:'Água',s:ag.tipo==='dia'?'Por dia.':'Média por dia registrado.',tipo:'barras',cls:'s2',v:ag.tipo==='dia'?sm('agua'):mv('agua'),un:'ml',dec:0,meta:{v:meta,nome:'Meta'}},
    {id:'ex',t:'Exercício',s:'Total por '+un+'.',tipo:'barras',v:sm('ex'),un:'min',dec:0,meta:msE?{v:Math.round(exMeta),nome:'Meta'}:null},
    {id:'trN',t:'Treinos',s:'Quantos treinos por '+un+'.',tipo:'barras',cls:'s3',v:sm('trN'),un:'',dec:0,meta:msT&&ag.tipo!=='dia'?{v:Math.round({semana:msT,mes:msT*30.44/7,ano:msT*52.18}[ag.tipo]),nome:'Meta'}:null},
    {id:'vol',t:'Volume de treino',s:'Séries × repetições × carga, somados por '+un+'.',tipo:'barras',cls:'s4',v:sm('vol'),un:'kg',dec:0},
    {id:'km',t:'Distância',s:'Quilômetros de corrida, caminhada, bicicleta e natação por '+un+'.',tipo:'barras',cls:'s2',v:sm('km'),un:'km',dec:1},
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
  if(l.some(r=>r.tr))academiaG(box,l,de,ate);
  pesoAnos();
  if(sem.length){const p=document.createElement('p');p.className='sub';p.style.gridColumn='1/-1';p.textContent='Sem registros de '+sem.join(', ').replace(/, ([^,]*)$/,' e $1')+' neste período. Eles aparecem aqui assim que você registrar.';box.appendChild(p)}}

/* peso ano a ano: sempre com todo o histórico (não depende do período escolhido),
   para comparar um ano com o outro de um jeito fácil de ler */
function pesoAnosDados(){const A={};
  for(const k of ST.chaves()){const p=(ST.dia(k)||{}).peso;if(p==null)continue;const y=k.slice(0,4),a=A[y]||(A[y]={y:+y,n:0,s:0,min:p,max:p,ini:p,iniK:k,fim:p,fimK:k});
    a.n++;a.s+=p;if(p<a.min)a.min=p;if(p>a.max)a.max=p;a.fim=p;a.fimK=k}
  return Object.values(A).sort((a,b)=>a.y-b.y).map(a=>({...a,med:a.s/a.n}))}
C.pesoAnos=pesoAnosDados;
/* começa recolhido (tela limpa); a pessoa abre e escolhe: todos os anos, um ano, um mês ou uma data */
const GA={aberto:store.get('cf-anos-aberto')==='1',modo:'todos',ano:null,mes:null,data:'',todos:false};
const estat=l=>{if(!l.length)return null;let s=0,mi=l[0].p,ma=l[0].p;for(const x of l){s+=x.p;if(x.p<mi)mi=x.p;if(x.p>ma)ma=x.p}
  return{n:l.length,med:s/l.length,ini:l[0].p,fim:l[l.length-1].p,iniK:l[0].k,fimK:l[l.length-1].k,min:mi,max:ma}};
function pesosTodos(){const r=[];for(const k of ST.chaves()){const p=(ST.dia(k)||{}).peso;if(p!=null)r.push({k,p})}return r}
function pesoAnos(){const box=$('gAnos'),P=pesosTodos();if(!P.length){box.hidden=true;box.innerHTML='';box.dataset.h='';return}
  const L=pesoAnosDados(),alt=ST.d.perfil.altura,hm=alt?(alt/100)**2:null,h=D.hoje(),yH=+h.slice(0,4),anos=L.map(a=>a.y);
  if(!anos.includes(GA.ano))GA.ano=anos[anos.length-1];if(GA.mes==null)GA.mes=+h.slice(5,7)-1;if(!D.ok(GA.data))GA.data=h;
  const sinal=v=>Math.abs(v)<.05?'igual':(v>0?'+':'−')+f1(Math.abs(v))+' kg',cls=v=>Math.abs(v)<.05?'eq':v>0?'up':'dn';
  const cat=b=>b<18.5?'abaixo do peso':b<25?'peso normal':b<30?'acima do peso':'obesidade';
  const pri=L[0],ult=L[L.length-1],tot=ult.med-pri.med;
  let frase=L.length===1?`Seus pesos são de <b>${ult.y}</b>, com média de <b>${f1(ult.med)} kg</b>. No ano que vem já dá para comparar.`
    :`De <b>${pri.y}</b> para <b>${ult.y}</b>, seu peso médio ${Math.abs(tot)<.05?'ficou <b>igual</b>':tot<0?`<b>diminuiu ${f1(-tot)} kg</b>`:`<b>aumentou ${f1(tot)} kg</b>`} (de ${f1(pri.med)} para ${f1(ult.med)} kg).`;
  if(!anos.includes(yH))frase+=` Ainda não há peso de <b>${yH}</b>: <a href="#registrar">registre o de hoje</a>.`;
  /* uma linha da tabela: rótulo, estatística e comparação com o item anterior */
  const linha=(rot,sub,st,ant,antRot,grande)=>{const b=hm?st.med/hm:null,dA=ant?st.med-ant.med:null,dI=st.fim-st.ini;
    return `<div class="ap-l" role="row"><div class="ap-y${grande?'':' ap-y2'}" role="cell"><b>${rot}</b>${sub?`<small>${sub}</small>`:''}</div>
      <div role="cell"><span class="ap-k">${st.n>1?'Peso médio':'Peso'}</span><b>${f1(st.med)} kg</b>${b?`<small>IMC ${f1(b)} · ${cat(b)}</small>`:''}</div>
      <div role="cell"><span class="ap-k">Começo → fim</span>${st.n>1?`<b>${f1(st.ini)} → ${f1(st.fim)} kg</b><small><span class="${cls(dI)}">${sinal(dI)}</span> no período</small>`:`<b>${f1(st.ini)} kg</b><small>em ${D.curta(st.iniK)}</small>`}</div>
      <div role="cell"><span class="ap-k">Menor e maior</span><b>${f1(st.min)} a ${f1(st.max)} kg</b><small>${f0(st.n)} ${st.n===1?'pesagem':'pesagens'}</small></div>
      <div role="cell"><span class="ap-k">Comparado ${antRot?'a '+antRot:'ao anterior'}</span>${dA==null?'<b class="eq">sem anterior</b>':`<b class="${cls(dA)}">${sinal(dA)}</b><small>${st.n>1||ant.n>1?'na média':'de diferença'}</small>`}</div></div>`};
  const MS=D.MES.map(cap),porMes=(y,m)=>P.filter(x=>+x.k.slice(0,4)===y&&+x.k.slice(5,7)-1===m);
  let rows=[],titulo='',mais='';
  if(GA.modo==='todos'){const inv=L.slice().reverse(),vis=GA.todos?inv:inv.slice(0,5);titulo='Peso de cada ano';
    rows=vis.map((a,i)=>linha(a.y,a.y===yH?'este ano':'',a,inv[i+1],inv[i+1]&&inv[i+1].y,1));
    if(inv.length>5)mais=`<button class="btn ghost sm ap-mais" type="button" id="gAnosMais">${GA.todos?'Mostrar só os últimos 5 anos':`Ver todos os ${inv.length} anos`}</button>`}
  else if(GA.modo==='ano'){const y=GA.ano,a=L.find(x=>x.y===y),pa=L.find(x=>x.y===y-1);titulo=`O ano de ${y}, mês a mês`;
    rows.push(linha(y,'o ano todo',a,pa,pa&&pa.y,1));let prev=null;const ms=[];
    for(let m=0;m<12;m++){const st=estat(porMes(y,m));if(st){ms.push(linha(MS[m],'',st,prev,prev&&prev.rot));prev={...st,rot:MS[m].toLowerCase()}}}
    rows.push(...ms.reverse())}
  else if(GA.modo==='mes'){const m=GA.mes;titulo=`${MS[m]} de cada ano`;const l=[];
    for(const y of anos){const st=estat(porMes(y,m));if(st)l.push({y,st})}
    rows=l.map((x,i)=>linha(x.y,MS[m].toLowerCase(),x.st,l[i-1]&&l[i-1].st,l[i-1]&&MS[m].toLowerCase()+' de '+l[i-1].y,1)).reverse();
    if(!l.length)rows=[`<p class="vazio-s">Nenhum peso registrado em ${MS[m].toLowerCase()}, em nenhum ano.</p>`]}
  else{const md=GA.data.slice(5);titulo=`Por volta de ${GA.data.slice(8)}/${GA.data.slice(5,7)} em cada ano`;const l=[];
    for(const y of anos){const alvo=D.ok(y+'-'+md)?y+'-'+md:y+'-02-28';let best=null,bd=99;
      for(const x of P){if(+x.k.slice(0,4)!==y)continue;const d=Math.abs(D.diff(alvo,x.k));if(d<bd){bd=d;best=x}}
      if(best&&bd<=15)l.push({y,st:estat([best]),dist:bd})}
    rows=l.map((x,i)=>linha(x.y,x.dist?`pesagem mais próxima: ${D.curta(x.st.iniK)}`:'no dia exato',x.st,l[i-1]&&l[i-1].st,l[i-1]&&l[i-1].y,1)).reverse();
    if(!l.length)rows=['<p class="vazio-s">Nenhum peso registrado perto dessa data (até 15 dias antes ou depois) em nenhum ano.</p>']}
  if((GA.modo==='mes'||GA.modo==='data')&&rows.length>5){const n=rows.length;if(!GA.todos)rows=rows.slice(0,5);
    mais=`<button class="btn ghost sm ap-mais" type="button" id="gAnosMais">${GA.todos?'Mostrar só os últimos 5 anos':`Ver todos os ${n} anos`}</button>`}
  const op=(v,t,sel)=>`<option value="${v}"${sel?' selected':''}>${t}</option>`;
  const filtro=`<div class="ap-fil"><div class="chips-s" id="gAnosModo" role="group" aria-label="Como comparar">${[['todos','Todos os anos'],['ano','Um ano'],['mes','Um mês'],['data','Uma data']].map(([v,t])=>`<button type="button" data-m="${v}" aria-pressed="${GA.modo===v}">${t}</button>`).join('')}</div>
    ${GA.modo==='ano'?`<label class="ap-in"><span>Ano</span><select id="gAnosAno">${anos.slice().reverse().map(y=>op(y,y,y===GA.ano)).join('')}</select></label>`:''}
    ${GA.modo==='mes'?`<label class="ap-in"><span>Mês</span><select id="gAnosMes">${MS.map((n,i)=>op(i,n,i===GA.mes)).join('')}</select></label>`:''}
    ${GA.modo==='data'?`<label class="ap-in"><span>Data</span><input type="date" class="dt" id="gAnosData" value="${GA.data}" min="${D.INICIO}" max="${h}"></label>`:''}</div>`;
  const corpo=GA.aberto?`${filtro}<h3 class="ap-tt">${titulo}</h3><div class="ap-t2" role="table" aria-label="${titulo}">${rows.join('')}</div>${mais}
    <p class="sub ct-mini">Usa todos os seus registros, não só o período escolhido acima.${alt?'':' Informe sua altura em <a href="#metas">Metas</a> para ver o IMC.'}</p>`:'';
  const html=`<div class="ap-hd"><div><h2>Seu peso ano a ano</h2><p class="sub">${frase}</p></div><button class="btn ${GA.aberto?'ghost':'pri'} sm" type="button" id="gAnosAbre" aria-expanded="${GA.aberto}">${GA.aberto?'Fechar':'Comparar meu peso'}</button></div>${corpo}`;
  if(box.dataset.h!==html){box.innerHTML=html;box.dataset.h=html}box.hidden=false;
  $('gAnosAbre').onclick=()=>{GA.aberto=!GA.aberto;store.set('cf-anos-aberto',GA.aberto?'1':'0');pesoAnos()};
  if(!GA.aberto)return;
  $('gAnosModo').onclick=e=>{const b=e.target.closest('[data-m]');if(b){GA.modo=b.dataset.m;GA.todos=false;pesoAnos()}};
  const m=$('gAnosMais');if(m)m.onclick=()=>{GA.todos=!GA.todos;pesoAnos();if(!GA.todos)box.scrollIntoView({block:'start'})};
  const ya=$('gAnosAno');if(ya)ya.onchange=()=>{GA.ano=+ya.value;pesoAnos()};
  const me=$('gAnosMes');if(me)me.onchange=()=>{GA.mes=+me.value;pesoAnos()};
  const dt=$('gAnosData');if(dt)dt.onchange=()=>{if(D.ok(dt.value)){GA.data=dt.value;pesoAnos()}}}

/* gráficos da academia: grupos musculares, horário e evolução de carga */
function academiaG(box,l,de,ate){const add=(h,wide)=>{const c=document.createElement('div');c.className='card ch-card'+(wide?' wide':'');c.innerHTML=h;box.appendChild(c);return c};
  const ses=[];l.forEach(r=>(r.tr||[]).forEach(t=>ses.push({k:r.k,t})));
  /* grupos */
  const cnt={},ult={};ses.forEach(({k,t})=>(t.g||[]).forEach(g=>{cnt[g]=(cnt[g]||0)+1;ult[g]=k}));
  const gs=T.GRUPOS.filter(g=>cnt[g.k]).sort((a,b)=>cnt[b.k]-cnt[a.k]),mx=Math.max(1,...Object.values(cnt));
  if(gs.length)add(`<h2>Grupos musculares</h2><p class="sub">Quantos treinos de cada grupo no período. Os que faltam: ${T.GRUPOS.filter(g=>!cnt[g.k]&&g.k!=='cardio').map(g=>g.n.toLowerCase()).join(', ')||'nenhum'}.</p><div class="tr-bars">${gs.map(g=>`<div title="Último: ${D.curta(ult[g.k])}"><span>${g.n}</span><i><b style="width:${Math.max(4,cnt[g.k]/mx*100)}%"></b></i><span>${cnt[g.k]}</span></div>`).join('')}</div>`);
  /* horário */
  const hs=ses.filter(o=>o.t.ini).map(o=>+o.t.ini.slice(0,2));
  if(hs.length){const a=Math.min(...hs),b=Math.max(...hs),n=[];for(let h=a;h<=b;h++)n.push(hs.filter(x=>x===h).length);const top=a+n.indexOf(Math.max(...n));
    const c=add(`<h2>Horário dos treinos</h2><p class="sub">Hora de início. Seu horário mais comum: ${top}h.</p><div></div>`);
    G.desenha(c.lastChild,{tipo:'barras',rot:n.map((_,i)=>(a+i)+'h'),dica:n.map((_,i)=>`Das ${a+i}h às ${a+i}h59`),series:[{nome:'Treinos',cls:'s3',v:n.map(x=>x||null)}],un:'',dec:0,zero:1,titulo:'Horário dos treinos'})}
  /* evolução de carga */
  const fr={},nome={};ses.forEach(({t})=>(t.it||[]).forEach(x=>{if(x.kg==null)return;const z=T.nz(x.n);fr[z]=(fr[z]||0)+1;nome[z]=nome[z]||x.n}));
  const exs=Object.keys(fr).sort((a,b)=>fr[b]-fr[a]);if(!exs.length)return;
  if(!fr[GR.ex])GR.ex=exs[0];
  const c=add(`<div class="ch-hd"><div><h2>Evolução de carga</h2><p class="sub" id="gCargaS"></p></div><label class="cal-met"><span>Exercício</span><select id="gEx">${exs.map(z=>`<option value="${esc(z)}"${z===GR.ex?' selected':''}>${esc(nome[z])} (${fr[z]})</option>`).join('')}</select></label></div><div></div>`,1);
  const pinta=()=>{const z=GR.ex,max={};let rc=null;
    ses.forEach(({k,t})=>(t.it||[]).forEach(x=>{if(T.nz(x.n)!==z||x.kg==null)return;if(max[k]==null||x.kg>max[k])max[k]=x.kg;if(!rc||x.kg>rc.kg)rc={kg:x.kg,k}}));
    const lst=Object.keys(max).sort().map(k=>({k,carga:max[k]})),ag=G.agrupa(de,ate,lst,['carga']),pr=lst[0],ul=lst[lst.length-1];
    $('gCargaS').textContent=`Maior carga de cada dia${ag.tipo!=='dia'?' (média por '+{semana:'semana',mes:'mês',ano:'ano'}[ag.tipo]+')':''}. Recorde no período: ${T.fmtKg(rc.kg)} kg em ${D.curta(rc.k)}`+(lst.length>1?` · de ${T.fmtKg(pr.carga)} para ${T.fmtKg(ul.carga)} kg.`:'.');
    G.desenha(c.lastChild,{tipo:'linha',liga:1,rot:ag.rot,dica:ag.dica,series:[{nome:'Carga',cls:'s4',v:ag.acc.map(a=>a.carga?a.carga.s/a.carga.n:null)}],un:'kg',dec:1,titulo:'Evolução de carga'})};
  pinta();$('gEx').onchange=()=>{GR.ex=$('gEx').value;pinta()}}

/* ================= CALENDÁRIO ================= */
const hoje0=D.parse(D.hoje());
const CA={modo:'mes',y:hoje0.getFullYear(),m:hoje0.getMonth(),met:'reg',sel:null};
$('cMes').innerHTML=D.MES.map((n,i)=>`<option value="${i}">${cap(n)}</option>`).join('');
function anosOpc(){const y=+D.hoje().slice(0,4),min=+D.INICIO.slice(0,4);let h='';for(let a=y;a>=min;a--)h+=`<option value="${a}">${a}</option>`;$('cAno').innerHTML=h}
$('cModo').onclick=e=>{const b=e.target.closest('button');if(!b)return;CA.modo=b.dataset.m;segSet2();calendario()};
function segSet2(){$('cModo').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===CA.modo)));$('cMes').hidden=CA.modo==='ano'}
$('cMes').onchange=()=>{CA.m=+$('cMes').value;calendario()};$('cAno').onchange=()=>{CA.y=+$('cAno').value;calendario()};
$('cMet').onchange=()=>{CA.met=$('cMet').value;calendario()};
$('cPrev').onclick=()=>passo(-1);$('cNext').onclick=()=>passo(1);
$('cHoje').onclick=()=>{const t=D.parse(D.hoje());CA.y=t.getFullYear();CA.m=t.getMonth();CA.sel=D.hoje();calendario()};
function passo(n){const ty=+D.hoje().slice(0,4),tm=+D.hoje().slice(5,7)-1,min=+$('cAno').lastElementChild.value;
  if(CA.modo==='ano')CA.y=Math.max(min,Math.min(ty,CA.y+n));else{let m=CA.m+n,y=CA.y;if(m<0){m=11;y--}if(m>11){m=0;y++}if(y>ty||(y===ty&&m>tm)||y<min)return;CA.y=y;CA.m=m}calendario()}
function nivel(d){if(!d)return'';const m=CA.met;
  if(m==='reg')return'l3';
  if(m==='peso')return d.peso!=null?'l3':'';
  if(m==='agua'){if(d.agua==null)return'';const r=d.agua/ST.metaAgua();return r>=1?'l4':r>=.8?'l3':r>=.5?'l2':'l1'}
  if(m==='ex'){if(!d.ex)return'';const r=d.ex/Math.max(1,ST.metaExDia());return r>=1?'l4':r>=.66?'l3':r>=.33?'l2':'l1'}
  if(m==='gr')return d.tr?(d.tr.some(t=>t.g&&t.g.some(g=>g!=='cardio'))?'l4':'l2'):'';
  if(m==='disp')return d.disp?'d'+d.disp:'';return''}
function mini(d){if(!d)return'';const m=CA.met;
  if(m==='agua'&&d.agua!=null)return d.agua>=1000?fm(d.agua/1000,1)+'L':d.agua+'';
  if(m==='ex'&&d.ex)return d.ex+"'";if(m==='gr'&&d.tr){const g=[...new Set(d.tr.flatMap(t=>t.g||[]))];const p=T.gruposTxt(g).split(' + ');return g.length?p[0].slice(0,3)+(p.length>1?'+'+(p.length-1):''):''}if(m==='peso'&&d.peso!=null)return f1(d.peso);if(m==='disp'&&d.disp)return String(d.disp);return''}
function legenda(){const m=CA.met,b=(c,t)=>`<i class="${c}"></i><span>${t}</span>`;
  if(m==='agua')return b('l1','até 50%')+b('l2','50 a 80%')+b('l3','80 a 99%')+b('l4','meta batida');
  if(m==='ex')return b('l1','pouco')+b('l2','1/3 da meta')+b('l3','2/3')+b('l4','meta do dia');
  if(m==='gr')return b('l4','musculação')+b('l2','outro exercício');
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
  if(k){const d=ST.dia(k);L.innerHTML=`<h2>${cap(D.rel(k))}</h2><p class="sub" style="margin:0">${D.longa(k)}</p>${d?tagsDia(d,1,k):'<p class="sub" style="margin:12px 0">Nenhum registro neste dia.</p>'}
    <div class="go-row">${d?`<button class="btn pri sm" type="button" data-ed="${k}">Editar</button><button class="btn danger sm" type="button" data-dx="${k}">Excluir</button>`:`<button class="btn pri sm" type="button" data-ed="${k}">Registrar este dia</button>`}<button class="btn ghost sm" type="button" data-trn="${k}">+ Treino</button><button class="mini" type="button" data-fecha>Fechar</button></div>`;return}
  const por={};ST.chaves().forEach(x=>{const y=x.slice(0,4);por[y]=(por[y]||0)+1});const ys=Object.keys(por).sort().reverse(),mx=Math.max(1,...Object.values(por));
  L.innerHTML=`<h2>Toque em um dia</h2><p class="sub" style="margin:0">Para ver os detalhes, editar ou excluir.</p>`+(ys.length?`<div class="anos"><h3>Dias registrados por ano</h3>${ys.map(y=>`<button type="button" data-ano="${y}" class="${+y===CA.y&&CA.modo==='ano'?'on':''}"><span>${y}</span><i><b style="width:${Math.max(3,por[y]/mx*100)}%"></b></i><span>${por[y]}</span></button>`).join('')}</div>`:'')}
$('cView').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||b.disabled)return;const k=b.dataset.k;CA.sel=k;if(CA.modo==='ano'){CA.modo='mes';CA.m=D.parse(k).getMonth()}calendario();if(matchMedia('(max-width:1020px)').matches)$('cDia').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('cDia').onclick=async e=>{const ed=e.target.closest('[data-ed]'),dx=e.target.closest('[data-dx]'),an=e.target.closest('[data-ano]');
  if(ed)return editar(ed.dataset.ed);
  if(e.target.closest('[data-fecha]')){CA.sel=null;calendario();return}
  if(an){CA.modo='ano';CA.y=+an.dataset.ano;calendario();return}
  if(dx){const k=dx.dataset.dx;if(!(await ask('Excluir este dia?',`O registro de ${D.rel(k)} será apagado. Você pode desfazer logo em seguida.`,'Excluir',true)))return;const r=ST.delDia(k);toast('Registro excluído.',()=>ST.restaura(k,r.antes))}};

/* ================= METAS ================= */
mask($('mAlt'),MASK.h);mask($('mPeso'),MASK.w);mask($('mAgua'),DIG(5));mask($('mEx'),DIG(4));mask($('mTr'),DIG(2));mask($('mRef'),DIG(2));
$('mSex').onclick=e=>{const b=e.target.closest('button');if(b)segSet($('mSex'),b.dataset.v)};
$('mNasc').max=D.hoje();$('mNasc').min='1900-01-01';$('mPData').min=D.hoje();
['mAlt','mPeso'].forEach(id=>$(id).addEventListener('input',prevM));
function prevM(){const a=lerN($('mAlt').value),p=lerN($('mPeso').value);if(!(a>=.5&&a<=2.5&&p>=20&&p<=350)){$('mPrev').innerHTML='';return}
  const b=p/(a*a),c=cls(b);$('mPrev').innerHTML=`IMC no peso desejado: <b>${f1(b)}</b> (<span style="color:${c[2]};font-weight:700">${c[1].toLowerCase()}</span>).`+(b<18.5?' Esse peso fica abaixo da faixa de referência. Converse com um médico ou nutricionista antes de buscá-lo.':'')}
/* com conta, sexo e nascimento vêm do perfil da conta (mudam em Minha conta, 1 vez por dia) */
const M={sujo:false};
$('p-metas').addEventListener('input',()=>{M.sujo=true});$('p-metas').addEventListener('click',e=>{if(e.target.closest('.seg button,.form button'))M.sujo=true});
diasEx('mAtv',2);
function travaPerfil(){const lg=N.logado();$('mSex').querySelectorAll('button').forEach(b=>b.disabled=lg);$('mNasc').disabled=lg;
  let n=$('mContaP');if(lg&&!n){n=document.createElement('p');n.id='mContaP';n.className='sub ct-mini full';n.innerHTML='Sexo e nascimento são do perfil da sua conta: mude em <a href="#conta?completar=1">Minha conta</a> (uma vez por dia).';$('mNasc').closest('.f').after(n)}
  if(n)n.hidden=!lg}
N.assinar(()=>{if(cur==='metas')travaPerfil()});
function metas(){const p=ST.d.perfil,m=ST.d.metas;M.sujo=false;travaPerfil();
  $('mNome').value=p.nome;segSet($('mSex'),p.sexo);$('mNasc').value=p.nasc;$('mAlt').value=p.altura?(p.altura/100).toFixed(2).replace('.',','):'';diasSet('mAtv',p.diasEx);
  $('mPeso').value=fmtIn(m.peso,1);$('mPData').value=m.pesoData;$('mAgua').value=fmtIn(m.agua,0);$('mAgua').placeholder='auto: '+f0(ST.metaAgua());$('mEx').value=String(m.exSemana);$('mTr').value=fmtIn(m.trSemana,0);$('mRef').value=fmtIn(m.refeicoes,0);
  ['mAlt','mPeso','mAgua','mEx','mTr','mRef'].forEach(id=>err(id));prevM();progMetas()}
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
  const si=D.semIni(h),msE=m.exSemana,lS=ST.entre(si,h),exS=lS.reduce((a,r)=>a+(r.ex||0),0),nT=lS.reduce((a,r)=>a+(r.tr?r.tr.length:0),0);let ok4=0;for(let i=1;i<=4;i++){const a=D.add(si,-7*i);if(msE&&ST.entre(a,D.add(a,6)).reduce((s,r)=>s+(r.ex||0),0)>=msE)ok4++}
  cards.push(`<div class="kpi"><p class="k-t">${ICO.ex}Exercício</p><p class="k-v">${exS}<small>de ${msE} min nesta semana</small></p><div class="bar-p"><i style="width:${msE?Math.min(1,exS/msE)*100:0}%"></i></div><p class="k-s">Meta batida em ${ok4} das últimas 4 semanas. Treinos nesta semana: <b>${nT}</b>${m.trSemana?' de '+m.trSemana:''}.</p></div>`);
  $('mProg').innerHTML=cards.join('')}
$('mSalva').onclick=()=>{const a=campo('mAlt',.5,2.5,'Use uma altura entre 0,50 e 2,50 m.'),p=campo('mPeso',20,350,'Use um peso entre 20 e 350 kg.'),ag=campo('mAgua',500,10000,'Use de 500 a 10.000 ml, ou deixe em branco.'),ex=campo('mEx',0,3000,'Use de 0 a 3.000 min.'),rf=campo('mRef',1,12,'Use de 1 a 12.'),tr=campo('mTr',1,14,'Use de 1 a 14 treinos.');
  if(![a,p,ag,ex,rf,tr].every(x=>x.ok)){const b=document.querySelector('#p-metas .f.bad input');if(b){shake(b);b.focus()}return}
  const n=$('mNasc').value,pd=$('mPData').value;
  ST.perfil({nome:$('mNome').value,sexo:segVal($('mSex')),nasc:D.ok(n)&&n<=D.hoje()?n:'',altura:a.v?Math.round(a.v*1000)/10:null,diasEx:diasVal('mAtv')});
  ST.metas({peso:p.v,pesoData:D.ok(pd)&&pd>D.hoje()?pd:'',agua:ag.v,exSemana:ex.v==null?150:ex.v,refeicoes:rf.v,trSemana:tr.v});
  toast(N.logado()?'Perfil e metas salvos na sua conta.':'Perfil e metas salvos.');metas();preencheCalc(true)};

/* ================= CONFIGURAÇÕES ================= */
$('cfCsv').onclick=()=>{if(!ST.chaves().length){toast('Ainda não há registros para a planilha.');return}IO.baixa(`corpo-em-foco-planilha-${D.hoje()}.csv`,IO.csv(),'text/csv');toast('Planilha baixada.')};
$('cfCsvT').onclick=()=>{if(!ST.chaves().some(k=>ST.dia(k).tr)){toast('Ainda não há treinos para a planilha.');return}IO.baixa(`corpo-em-foco-treinos-${D.hoje()}.csv`,IO.csvTreinos(),'text/csv');toast('Planilha de treinos baixada.')};
$('cfTema').onclick=e=>{const b=e.target.closest('button');if(!b)return;setTema(b.dataset.v);segSet($('cfTema'),b.dataset.v)};
$('cfZoom').onclick=e=>{const b=e.target.closest('button');if(b)setZoom(+b.dataset.v)};
document.addEventListener('cf:zoom',()=>segSet($('cfZoom'),zoomAtual()));
$('cf3d').onchange=()=>set3d($('cf3d').checked);
document.addEventListener('cf:3d',()=>{$('cf3d').checked=FX.on});
document.addEventListener('cf:tema',()=>segSet($('cfTema'),temaAtual()));
function config(){demoOps();segSet($('cfTema'),temaAtual());segSet($('cfZoom'),zoomAtual());$('cf3d').checked=FX.on;const ks=ST.chaves(),s=N.estado,lg=!!s.usuario;
  const h=`<div><b>${f0(ks.length)}</b><span>dias registrados</span></div><div><b>${ks.length?D.curta(ks[0]):'–'}</b><span>primeiro registro</span></div>`+(!lg&&!ST.disponivel?'<div style="grid-column:1/-1"><b class="err-b">Atenção</b><span>Este navegador não está deixando salvar (modo privado?). Entre na sua conta para não perder nada.</span></div>':'');
  if($('cfInfo').dataset.h!==h){$('cfInfo').innerHTML=h;$('cfInfo').dataset.h=h}
  const c=lg?`<p class="cf-ct ok"><span>${esc(C.conta.textoStatus(s)[1])}</span><a class="btn ghost sm" href="#conta">Minha conta</a></p>`
    :`<p class="cf-ct"><span>Sem conta, seus registros ficam só neste aparelho. Com uma conta grátis, eles ficam salvos e aparecem em qualquer aparelho.</span><a class="btn pri sm" href="#conta?modo=criar">Criar conta</a></p>
      <div class="f"><label for="cfLemb">Lembrar de criar conta</label><select id="cfLemb">${N.DIAS_LEMBRETE.map(d=>`<option value="${d}">A cada ${d} dias</option>`).join('')}<option value="0">Não lembrar</option></select></div>`;
  if($('cfConta').dataset.h!==c){$('cfConta').innerHTML=c;$('cfConta').dataset.h=c;const l=$('cfLemb');if(l){l.value=String(N.diasLembrete());l.onchange=()=>{N.mudarLembrete(+l.value);toast(+l.value?`Vamos lembrar a cada ${l.value} dias.`:'Pronto, não vamos mais lembrar.')}}}
  $('cfApagaT').textContent=lg?'Remove todos os registros, o perfil e as metas da sua conta, em todos os aparelhos. A conta continua existindo.':'Remove todos os registros, perfil e metas deste aparelho.'}
N.assinar(()=>{if(cur==='config')config()});
/* entrou ou saiu da conta: o painel mostra (ou tira) o convite para preencher o corpo */
let logAnt=N.logado();N.assinar(st=>{const u=!!st.usuario;if(u!==logAnt){logAnt=u;if(cur==='painel')painel()}});
function demoOps(){const d=ST.demo,h=C.demo.OPCOES.map(([n],i)=>`<button class="btn ${d&&d.nome===n?'pri':'ghost'}" type="button" data-demo="${i}" aria-pressed="${!!(d&&d.nome===n)}">${n}</button>`).join('')+(d?'<button class="btn danger" type="button" data-demo-sair>Sair da demonstração</button>':'');
  if($('cfDemo').dataset.h!==h){$('cfDemo').innerHTML=h;$('cfDemo').dataset.h=h}}
$('cfDemo').onclick=e=>{if(e.target.closest('[data-demo-sair]')){C.demo.sair();toast('Pronto, voltaram os seus registros.');return}const b=e.target.closest('[data-demo]');if(!b)return;b.disabled=true;b.textContent='Montando…';
  setTimeout(()=>{C.demo.entrar(+b.dataset.demo);toast('Demonstração aberta. Seus registros continuam guardados.');location.hash='#painel'},30)};
$('demoSair').onclick=()=>{C.demo.sair();toast('Pronto, voltaram os seus registros.')};
document.addEventListener('cf:demo',()=>{anosOpc();$('rData').min=D.INICIO;$('gDe').min=$('gAte').min=D.INICIO;const f=PAGS[cur];if(f)try{f()}catch(x){console.error(x)}});
$('cfApaga').onclick=async()=>{const n=ST.chaves().length,lg=N.logado();if(!(await ask('Apagar todos os dados?',`Isso remove ${n} ${n===1?'registro':'registros'}, seu perfil e suas metas ${lg?'da sua conta, em todos os aparelhos':'deste aparelho'}. Não pode ser desfeito.`,'Apagar tudo',true)))return;ST.apaga();toast('Todos os dados foram apagados.');config()};

/* ================= calculadora ligada ao perfil ================= */
function preencheCalc(forca){const p=ST.d.perfil;if(!p.altura&&!forca)return;
  if(p.altura&&(forca||!$('h').value))$('h').value=(p.altura/100).toFixed(2).replace('.',',');
  const i=ST.idade();if(i!=null&&i>=2&&(forca||!$('age').value))$('age').value=String(i);
  const pu=ST.ultimo('peso');if(pu&&(forca||!$('w').value))$('w').value=String(pu.v).replace('.',',');
  S.sex=p.sexo;document.querySelectorAll('#sex button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===p.sexo)));S.dias=p.diasEx;diasSet('act',p.diasEx)}
$('regPeso').onclick=()=>{const r=S.last;if(!r)return;const k=D.hoje(),x=ST.setDia(k,{...(ST.dia(k)||{}),peso:Math.round(r.w*10)/10});
  if(!ST.d.perfil.altura)ST.perfil({altura:r.h,...sexoCalc(r),diasEx:r.dias});
  toast(`Peso de ${f1(r.w)} kg registrado hoje.`,()=>ST.restaura(k,x.antes))};
/* com conta, o sexo vem do perfil da conta: a calculadora não troca */
const sexoCalc=r=>N.logado()&&N.estado.perfil&&N.estado.perfil.sexo?{}:{sexo:r.sex};
$('salvaPerfil').onclick=()=>{const r=S.last;if(!r)return;ST.perfil({altura:r.h,...sexoCalc(r),diasEx:r.dias});toast(ST.d.perfil.nasc?'Perfil salvo.':'Perfil salvo. Informe sua data de nascimento em Metas para a idade se atualizar sozinha.')};

/* ================= ciclo das páginas ================= */
const PAGS={painel,registrar:()=>{const k=R.alvo||R.k;R.alvo=null;if(k!==R.k||!R.sujo)carrega(k>D.hoje()?D.hoje():k);else lista()},graficos,calendario,metas,config};
document.addEventListener('cf:page',e=>{const f=PAGS[e.detail];if(f)try{f()}catch(x){console.error(x)}});
ST.on(info=>{const f=PAGS[cur];if(!f)return;try{
  if(cur==='registrar'){if(info&&info.dia===R.k&&!R.sujo)carrega(R.k);else if(info&&info.nuvem){if(info.dias&&info.dias.includes(R.k)&&!R.sujo)carrega(R.k);else{lista();trLista()}}else if(info&&(info.tudo||info.ext))carrega(R.k);else{lista();trLista()}}
  else if(cur==='metas'){if(info&&((info.nuvem&&info.ajustes)||info.ext||info.tudo)&&!M.sujo)metas();else progMetas()}
  else f()}catch(x){console.error(x)}});
/* dia virou com a página aberta (ex.: deixou aberta de um dia para o outro) */
let diaAtual=D.hoje();setInterval(()=>{if(D.hoje()!==diaAtual){diaAtual=D.hoje();$('rData').max=diaAtual;$('mNasc').max=diaAtual;const f=PAGS[cur];if(f&&cur!=='registrar')f()}},60000);
preencheCalc(false);
if(PAGS[cur])PAGS[cur]();
})();
