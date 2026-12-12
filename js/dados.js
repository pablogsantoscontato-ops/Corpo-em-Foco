/* Corpo em Foco · dados
   Sem conta, os dados ficam neste aparelho. Com conta, cada mudança vai sozinha
   para a conta (CF.N, em nuvem.js) e este aparelho guarda só uma cópia de trabalho,
   para o site abrir rápido e funcionar sem internet.
   - CF.D: datas sempre em texto "AAAA-MM-DD" no horário local (anos bissextos e
     horário de verão tratados pelo próprio Date, ao meio-dia, sem contas fixas).
   - CF.S: leitura, gravação, validação e migração dos dados (com número de versão).
   - CF.IO: planilhas (.csv) para Excel e Google Planilhas. */
'use strict';
window.CF = window.CF || {};
(function(CF){
const pad=n=>String(n).padStart(2,'0');

/* ================= datas ================= */
const D={
  /* o site começou em 2026 (primeiro commit): nenhum registro antes disso */
  INICIO:'2026-01-01',
  MES:['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],
  MESC:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],
  SEM:['domingo','segunda','terça','quarta','quinta','sexta','sábado'],
  SEMC:['dom','seg','ter','qua','qui','sex','sáb'],
  iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},
  ok(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=D.parse(s);return D.iso(d)===s&&d.getFullYear()>=1900&&d.getFullYear()<=2200},
  parse(s){const p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2],12)},
  hoje(){return D.iso(new Date())},
  add(s,n){const d=D.parse(s);d.setDate(d.getDate()+n);return D.iso(d)},
  addM(s,n){const d=D.parse(s),dia=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);const fim=new Date(d.getFullYear(),d.getMonth()+1,0,12).getDate();d.setDate(Math.min(dia,fim));return D.iso(d)},
  diff(a,b){return Math.round((D.parse(b)-D.parse(a))/864e5)}, /* dias de a até b */
  dow(s){return D.parse(s).getDay()},
  semIni(s){const w=D.dow(s);return D.add(s,-((w+6)%7))}, /* segunda-feira da semana */
  diasMes(y,m){return new Date(y,m+1,0,12).getDate()},
  idade(nasc,ref){if(!D.ok(nasc))return null;const a=D.parse(nasc),b=D.parse(ref||D.hoje());let i=b.getFullYear()-a.getFullYear();if(b.getMonth()<a.getMonth()||(b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()))i--;return i},
  curta(s){const d=D.parse(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()},
  dm(s){const d=D.parse(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)},
  longa(s){const d=D.parse(s);return d.getDate()+' de '+D.MES[d.getMonth()]+' de '+d.getFullYear()},
  rel(s){const n=D.diff(s,D.hoje());if(n===0)return'hoje';if(n===1)return'ontem';const d=D.parse(s);return D.SEM[d.getDay()]+', '+d.getDate()+' de '+D.MES[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' de '+d.getFullYear():'')},
  /* aceita 2026-12-11, 11/12/2026, 11-12-2026 e 11/12/26 */
  ler(t){t=String(t||'').trim();let m;
    if((m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))){const s=m[1]+'-'+pad(m[2])+'-'+pad(m[3]);return D.ok(s)?s:null}
    if((m=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/))){let y=+m[3];if(y<100)y+=y>50?1900:2000;const s=y+'-'+pad(m[2])+'-'+pad(m[1]);return D.ok(s)?s:null}
    return null}
};

/* ================= campos de cada dia ================= */
/* k: chave salva · min/max: faixa aceita · dec: casas decimais · tipo int/num/txt */
const CAMPOS=[
  {k:'peso',n:'Peso',u:'kg',min:10,max:350,dec:1,csv:'peso_kg'},
  {k:'cintura',n:'Cintura',u:'cm',min:30,max:250,dec:1,csv:'cintura_cm'},
  {k:'agua',n:'Água',u:'ml',min:0,max:20000,dec:0,csv:'agua_ml'},
  {k:'ex',n:'Exercício',u:'min',min:0,max:1440,dec:0,csv:'exercicio_min'},
  {k:'exTipo',n:'Tipo de exercício',txt:40,csv:'exercicio_tipo'},
  {k:'ref',n:'Refeições',u:'',min:0,max:20,dec:0,csv:'refeicoes'},
  {k:'disp',n:'Disposição',u:'',min:1,max:5,dec:0,csv:'disposicao'},
  {k:'nota',n:'Observação',txt:2000,csv:'nota'}];
const DISP=['','Muito baixa','Baixa','Normal','Boa','Ótima'];
function numOk(v,c){if(v===''||v==null)return null;const n=typeof v==='number'?v:+String(v).trim().replace(/\s/g,'').replace(',','.');
  if(!isFinite(n)||n<c.min||n>c.max)return undefined;const f=Math.pow(10,c.dec);return Math.round(n*f)/f}
/* devolve um dia limpo (ou null se ficou vazio). Valores inválidos são descartados. */
function limpaDia(o){if(!o||typeof o!=='object')return null;const r={};
  for(const c of CAMPOS){const v=o[c.k];
    if(c.txt){if(typeof v==='string'){const t=v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim().slice(0,c.txt);if(t)r[c.k]=t}}
    else{const n=numOk(v,c);if(n!=null)r[c.k]=n}}
  /* treinos: a lista "tr" manda; "ex" (minutos) e "exTipo" são calculados a partir dela.
     Registros antigos (só minutos e tipo) viram um treino simples. */
  const T=CF.T;let tr=Array.isArray(o.tr)?T.limpaTr(o.tr):(r.ex||r.exTipo?T.limpaTr([{min:r.ex,nome:r.exTipo,tipo:T.tipoDe(r.exTipo)}]):null);
  delete r.ex;delete r.exTipo;
  if(tr){r.tr=tr;const m=tr.reduce((a,t)=>a+(t.min||0),0);if(m)r.ex=Math.min(1440,m);const rs=T.resumo(tr).slice(0,40);if(rs)r.exTipo=rs}
  return Object.keys(r).length?r:null}

/* ================= armazenamento ================= */
const KEY='cf-dados',VERSAO=2;
/* atividade física pelos dias de exercício na semana (0 a 7): vira o fator do gasto diário.
   Vai de 1,2 (sem exercício) a 1,725 (todo dia), como nas tabelas de Mifflin-St Jeor. */
const ATV={
  fator:d=>Math.round((1.2+0.075*Math.max(0,Math.min(7,d|0)))*1000)/1000,
  dias:f=>Math.max(0,Math.min(7,Math.round((+f-1.2)/0.075))),
  nome:d=>d<=0?'Sem exercício':d<=2?'Leve':d<=4?'Moderada':d<=6?'Alta':'Muito alta',
  texto:d=>d<=0?'Não faço exercício':d===1?'1 dia por semana':d+' dias por semana'};
const novo=()=>({v:VERSAO,perfil:{nome:'',sexo:'f',nasc:'',altura:null,atividade:1.35,diasEx:2,peso:null,cintura:null,corpoEm:''},metas:{peso:null,pesoData:'',agua:null,exSemana:150,refeicoes:null,trSemana:null},dias:{},cfg:{criado:Date.now()}});
/* migração: cada versão futura ganha um passo aqui, e cópias antigas continuam abrindo */
function migra(d){if(!d||typeof d!=='object')return novo();
  const n=novo();
  /* v1 → v2: os minutos de exercício viraram treinos (feito em limpaDia, abaixo) */
  const p=d.perfil||{},m=d.metas||{},c=d.cfg||{};
  n.perfil.nome=typeof p.nome==='string'?p.nome.trim().slice(0,30):'';
  n.perfil.sexo=p.sexo==='m'?'m':'f';
  n.perfil.nasc=D.ok(p.nasc)?p.nasc:'';
  n.perfil.altura=numOk(p.altura,{min:50,max:250,dec:1})||null;
  /* dias de exercício na semana (0 a 7); perfis antigos tinham só o fator: vira o dia mais próximo */
  const de=Number.isInteger(+p.diasEx)&&p.diasEx!==''&&p.diasEx!=null&&+p.diasEx>=0&&+p.diasEx<=7?+p.diasEx:(isFinite(+p.atividade)&&+p.atividade>=1.2&&+p.atividade<=1.8?ATV.dias(p.atividade):2);
  n.perfil.diasEx=de;n.perfil.atividade=ATV.fator(de);
  /* "seu corpo" (opcional, informado em Minha conta): peso e cintura de referência e a data em que foram informados */
  n.perfil.peso=numOk(p.peso,{min:10,max:350,dec:1})||null;n.perfil.cintura=numOk(p.cintura,{min:30,max:250,dec:1})||null;
  n.perfil.corpoEm=(n.perfil.peso||n.perfil.cintura)&&D.ok(p.corpoEm)?p.corpoEm:'';
  n.metas.peso=numOk(m.peso,{min:20,max:350,dec:1})||null;
  n.metas.pesoData=D.ok(m.pesoData)?m.pesoData:'';
  n.metas.agua=numOk(m.agua,{min:500,max:10000,dec:0})||null;
  const ex=numOk(m.exSemana,{min:0,max:3000,dec:0});n.metas.exSemana=ex==null?150:ex;
  n.metas.refeicoes=numOk(m.refeicoes,{min:1,max:12,dec:0})||null;
  n.metas.trSemana=numOk(m.trSemana,{min:1,max:14,dec:0})||null;
  n.cfg.criado=+c.criado||Date.now();
  if(d.dias&&typeof d.dias==='object')for(const k of Object.keys(d.dias)){if(!D.ok(k)||k<D.INICIO)continue;const x=limpaDia(d.dias[k]);if(x)n.dias[k]=x}
  return n}
/* formato compacto só para o armazenamento do navegador (cabe 30+ anos de treinos):
   sem os campos calculados (ex, exTipo), nomes de exercícios num dicionário e
   cada exercício como [nome, séries, repetições, carga]. Na memória e na cópia .json
   o formato continua o legível. */
function empacota(d){const nx=[],ix=new Map(),dias={};
  for(const k in d.dias){const x=d.dias[k],o={};for(const f in x)if(f!=='ex'&&f!=='exTipo')o[f]=x[f];
    if(x.tr)o.tr=x.tr.map(t=>t.it?{...t,it:t.it.map(i=>{let n=ix.get(i.n);if(n==null){n=nx.length;nx.push(i.n);ix.set(i.n,n)}const a=[n,i.s||0,i.r||0];if(i.kg!=null)a.push(i.kg);return a})}:t);
    dias[k]=o}
  return{...d,c:1,nx,dias}}
function desempacota(d){if(!d||d.c!==1||!Array.isArray(d.nx)||!d.dias||typeof d.dias!=='object')return d;const nx=d.nx;
  for(const k in d.dias){const x=d.dias[k];if(x&&Array.isArray(x.tr))x.tr=x.tr.map(t=>t&&Array.isArray(t.it)?{...t,it:t.it.map(a=>Array.isArray(a)?{n:nx[a[0]],s:a[1]||null,r:a[2]||null,kg:a.length>3?a[3]:null}:a)}:t)}
  delete d.c;delete d.nx;return d}
let DADOS=null,ok=true;const fns=[];
function carrega(){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){ok=false}
  if(raw){try{DADOS=migra(desempacota(JSON.parse(raw)))}catch(e){
      /* arquivo corrompido: guarda uma cópia antes de recomeçar, para nada se perder */
      try{localStorage.setItem(KEY+'-corrompido-'+Date.now(),raw)}catch(_){}
      DADOS=novo()}}
  else DADOS=novo()}
/* grava só se mudou (regravar igual faz as outras abas recarregarem à toa) */
function grava(){if(DEMO)return true;try{const t=JSON.stringify(empacota(DADOS));if(localStorage.getItem(KEY)!==t)localStorage.setItem(KEY,t);return true}catch(e){ok=false;if(!avisouEspaco){avisouEspaco=true;aviso(CF.N&&CF.N.logado()?'Este aparelho está sem espaço para a cópia local, mas seus registros continuam salvos na sua conta.':'Não consegui salvar neste aparelho (memória cheia ou modo privado). Entre na sua conta para não perder seus registros.')}return false}}
let avisouEspaco=false;
/* avisa a tela; e a conta, se a mudança foi feita aqui (o que veio da conta não volta para ela) */
let silencio=0,DEMO=null;const ganchos=[];
function avisa(info){fns.forEach(f=>{try{f(info)}catch(e){console.error(e)}})}
function muda(info){grava();if(!silencio&&!DEMO)ganchos.forEach(f=>{try{f(info)}catch(e){console.error(e)}});avisa(info)}
/* texto do valor com as chaves em ordem: compara sem ligar para a ordem */
function canon(v){if(Array.isArray(v))return'['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v??null)}
function aviso(m){document.dispatchEvent(new CustomEvent('cf:aviso',{detail:m}))}
carrega();
/* outra aba mudou os dados: recarrega */
addEventListener('storage',e=>{if(e.key===KEY&&e.oldValue!==e.newValue&&!DEMO){carrega();avisa({ext:1})}});

const S={
  VERSAO,CAMPOS,DISP,limpaDia,
  get disponivel(){return ok},
  ATV,
  /* ---- demonstração: troca os dados da tela por dados inventados (só na memória) ---- */
  get demo(){return DEMO},
  entrarDemo(d,info){if(!DEMO)DEMO={inicio:D.INICIO};D.INICIO=info.inicio;DEMO.nome=info.nome;DADOS=migra(d);sessionStorage.setItem('cf-demo',JSON.stringify(info));avisa({tudo:1,demo:1})},
  sairDemo(){if(!DEMO)return;D.INICIO=DEMO.inicio;DEMO=null;try{sessionStorage.removeItem('cf-demo')}catch(e){}carrega();avisa({tudo:1,demo:1})},
  get d(){return DADOS},
  canon,
  /* a conta escuta as mudanças feitas neste aparelho */
  aoGravar(f){ganchos.push(f)},
  on(f){fns.push(f)},
  dia(k){return DADOS.dias[k]||null},
  /* grava o dia inteiro (substitui); devolve o valor anterior para "desfazer" */
  setDia(k,o){if(!D.ok(k)||k<D.INICIO)return false;const antes=DADOS.dias[k]?{...DADOS.dias[k]}:null,x=limpaDia({...o,at:Date.now()});
    if(x)DADOS.dias[k]=x;else delete DADOS.dias[k];muda({dia:k});return{antes}},
  /* junta campos ao dia (ex.: +250 ml de água) */
  somaDia(k,campo,n){const d={...(DADOS.dias[k]||{})};d[campo]=(d[campo]||0)+n;if(d[campo]<=0)delete d[campo];return S.setDia(k,d)},
  delDia(k){const antes=DADOS.dias[k]?{...DADOS.dias[k]}:null;delete DADOS.dias[k];muda({dia:k});return{antes}},
  restaura(k,antes){if(antes)DADOS.dias[k]=antes;else delete DADOS.dias[k];muda({dia:k})},
  chaves(){return Object.keys(DADOS.dias).sort()},
  /* registros (com data) de a até b, em ordem */
  entre(a,b){return S.chaves().filter(k=>k>=a&&k<=b).map(k=>({k,...DADOS.dias[k]}))},
  ultimo(campo,ate){const ks=S.chaves();for(let i=ks.length-1;i>=0;i--){if(ate&&ks[i]>ate)continue;const v=DADOS.dias[ks[i]][campo];if(v!=null)return{k:ks[i],v}}return null},
  primeiro(campo){for(const k of S.chaves()){const v=DADOS.dias[k][campo];if(v!=null)return{k,v}}return null},
  perfil(p){Object.assign(DADOS.perfil,p);DADOS=migra(DADOS);muda({perfil:1})},
  metas(m){Object.assign(DADOS.metas,m);DADOS=migra(DADOS);muda({metas:1})},

  /* valores calculados a partir do perfil */
  idade(){return D.idade(DADOS.perfil.nasc)},
  /* peso ou cintura mais recente até a data "ate": do registro do dia ou do perfil (o que for mais novo) */
  corpo(campo,ate){const u=S.ultimo(campo==='peso'?'peso':'cintura',ate),p=DADOS.perfil,pv=p[campo],pk=p.corpoEm;
    const doPerfil=pv&&pk&&(!ate||pk<=ate)?{k:pk,v:pv,fonte:'perfil'}:null;
    if(u&&(!doPerfil||u.k>=doPerfil.k))return{...u,fonte:'dia'};return doPerfil},
  metaAgua(){if(DADOS.metas.agua)return DADOS.metas.agua;const p=S.corpo('peso');return p?Math.round(p.v*35/50)*50:2000},
  metaExDia(){return DADOS.metas.exSemana/7},
  imc(peso){const h=DADOS.perfil.altura;return h&&peso?peso/((h/100)**2):null},
  /* apaga tudo (na conta também: os dias viram "apagados" em todos os aparelhos) */
  apaga(){const apagou=Object.keys(DADOS.dias);DADOS=novo();muda({tudo:1,apagou})},
  /* ---- usado pela conta (CF.N): aplica o que veio de lá, sem mandar de volta ---- */
  /* vivos: {data: dia}, apagados: [data]. Devolve as datas que mudaram de verdade. */
  aplicarDias(vivos,apagados){const mud=[];
    for(const k in vivos){if(!D.ok(k)||k<D.INICIO)continue;const x=limpaDia(vivos[k]);if(!x){if(DADOS.dias[k]){delete DADOS.dias[k];mud.push(k)}continue}
      if(!DADOS.dias[k]||canon(DADOS.dias[k])!==canon(x)){DADOS.dias[k]=x;mud.push(k)}}
    for(const k of apagados||[])if(DADOS.dias[k]){delete DADOS.dias[k];mud.push(k)}
    if(mud.length){silencio++;try{muda({nuvem:1,dias:mud})}finally{silencio--}}
    return mud},
  /* ajustes: {perfil:{…}, metas:{…}}. Só regrava e redesenha se algo mudou. */
  aplicarAjustes(o){const nd=migra({...DADOS,perfil:{...DADOS.perfil,...(o.perfil||{})},metas:{...DADOS.metas,...(o.metas||{})}});
    const mud=['perfil','metas'].filter(k=>canon(nd[k])!==canon(DADOS[k]));
    if(mud.length){mud.forEach(k=>DADOS[k]=nd[k]);silencio++;try{muda({nuvem:1,ajustes:mud})}finally{silencio--}}
    return mud},
  /* perfil e metas como vão para a conta */
  valorAjuste(k){return k==='perfil'||k==='metas'?{...DADOS[k]}:null},
  /* tem algo além do padrão? (para saber se vale mandar para a conta ao entrar) */
  ajusteMexido(k){const n=novo();return canon(DADOS[k])!==canon(n[k])},
  /* saiu da conta: os dados saem deste aparelho (continuam na conta) */
  limparAparelho(){DADOS=novo();silencio++;try{muda({tudo:1})}finally{silencio--}}
};

/* ================= importar e exportar ================= */
const IO={
  csv(lista){const sep=';',fmtN=(v,c)=>v==null?'':(c.dec?String(v).replace('.',','):String(v));
    const q=s=>/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
    const L=['data;'+CAMPOS.map(c=>c.csv).join(sep)];
    for(const r of lista||S.entre(D.INICIO,'2200-12-31'))L.push(r.k+sep+CAMPOS.map(c=>{const v=r[c.k];if(v==null)return'';return c.txt?q(String(v)):fmtN(v,c)}).join(sep));
    return '﻿'+L.join('\r\n')},
  /* planilha de treinos: uma linha por exercício */
  csvTreinos(){const T=CF.T,q=s=>/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s,L=['data;inicio;fim;duracao_min;tipo;grupos;nome;exercicio;series;repeticoes;carga_kg'];
    for(const r of S.entre(D.INICIO,'2200-12-31'))for(const t of r.tr||[]){const b=[r.k,t.ini||'',t.fim||'',t.min||'',T.TN[t.tipo]||'',q((t.g||[]).map(T.nomeG).join(', ')),q(t.nome||'')].join(';');
      if(!t.it)L.push(b+';;;;');else for(const x of t.it)L.push(b+';'+[q(x.n),x.s||'',x.r||'',x.kg==null?'':String(x.kg).replace('.',',')].join(';'))}
    return '\ufeff'+L.join('\r\n')},
  baixa(nome,conteudo,tipo){const b=new Blob([conteudo],{type:tipo+';charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
};
CF.D=D;CF.S=S;CF.IO=IO;
})(window.CF);
