/* Corpo em Foco · dados
   Tudo fica só neste navegador (localStorage). Nada é enviado para servidores.
   - CF.D: datas sempre em texto "AAAA-MM-DD" no horário local (anos bissextos e
     horário de verão tratados pelo próprio Date, ao meio-dia, sem contas fixas).
   - CF.S: leitura, gravação, validação e migração dos dados (com número de versão).
   - CF.IO: cópia de segurança (.json) e planilha (.csv): exportar e importar. */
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
  {k:'nota',n:'Observação',txt:500,csv:'nota'}];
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
const novo=()=>({v:VERSAO,perfil:{nome:'',sexo:'f',nasc:'',altura:null,atividade:1.375},metas:{peso:null,pesoData:'',agua:null,exSemana:150,refeicoes:null,trSemana:null},dias:{},cfg:{ultBackup:0,criado:Date.now()}});
/* migração: cada versão futura ganha um passo aqui, e cópias antigas continuam abrindo */
function migra(d){if(!d||typeof d!=='object')return novo();
  const n=novo();
  /* v1 → v2: os minutos de exercício viraram treinos (feito em limpaDia, abaixo) */
  const p=d.perfil||{},m=d.metas||{},c=d.cfg||{};
  n.perfil.nome=typeof p.nome==='string'?p.nome.trim().slice(0,30):'';
  n.perfil.sexo=p.sexo==='m'?'m':'f';
  n.perfil.nasc=D.ok(p.nasc)?p.nasc:'';
  n.perfil.altura=numOk(p.altura,{min:50,max:250,dec:1})||null;
  n.perfil.atividade=[1.2,1.375,1.55,1.725].includes(+p.atividade)?+p.atividade:1.375;
  n.metas.peso=numOk(m.peso,{min:20,max:350,dec:1})||null;
  n.metas.pesoData=D.ok(m.pesoData)?m.pesoData:'';
  n.metas.agua=numOk(m.agua,{min:500,max:10000,dec:0})||null;
  const ex=numOk(m.exSemana,{min:0,max:3000,dec:0});n.metas.exSemana=ex==null?150:ex;
  n.metas.refeicoes=numOk(m.refeicoes,{min:1,max:12,dec:0})||null;
  n.metas.trSemana=numOk(m.trSemana,{min:1,max:14,dec:0})||null;
  n.cfg.ultBackup=+c.ultBackup||0;n.cfg.criado=+c.criado||Date.now();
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
function grava(){try{localStorage.setItem(KEY,JSON.stringify(empacota(DADOS)));return true}catch(e){ok=false;aviso('Não consegui salvar neste navegador (memória cheia ou modo privado). Baixe uma cópia em Configurações.');return false}}
function muda(info){grava();fns.forEach(f=>{try{f(info)}catch(e){console.error(e)}})}
function aviso(m){document.dispatchEvent(new CustomEvent('cf:aviso',{detail:m}))}
carrega();
/* outra aba mudou os dados: recarrega */
addEventListener('storage',e=>{if(e.key===KEY){carrega();fns.forEach(f=>{try{f({ext:1})}catch(_){}})}});

const S={
  VERSAO,CAMPOS,DISP,limpaDia,
  get disponivel(){return ok},
  get d(){return DADOS},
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
  cfg(c){Object.assign(DADOS.cfg,c);grava()},
  /* valores calculados a partir do perfil */
  idade(){return D.idade(DADOS.perfil.nasc)},
  metaAgua(){if(DADOS.metas.agua)return DADOS.metas.agua;const p=S.ultimo('peso');return p?Math.round(p.v*35/50)*50:2000},
  metaExDia(){return DADOS.metas.exSemana/7},
  imc(peso){const h=DADOS.perfil.altura;return h&&peso?peso/((h/100)**2):null},
  substitui(nd){DADOS=migra(nd);muda({tudo:1})},
  apaga(){DADOS=novo();muda({tudo:1})},
  tamanho(){try{return (localStorage.getItem(KEY)||'').length}catch(e){return 0}}
};

/* ================= importar e exportar ================= */
const IO={
  json(){return JSON.stringify({app:'corpo-em-foco',versao:VERSAO,exportadoEm:new Date().toISOString(),dados:DADOS},null,1)},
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
  modeloTreinos(){const h=D.hoje();return '\ufeffdata;inicio;fim;duracao_min;tipo;grupos;nome;exercicio;series;repeticoes;carga_kg\r\n'+h+';07:00;08:10;;Musculação;Peito, Tríceps;Treino A;Supino reto;4;10;40\r\n'+h+';07:00;08:10;;Musculação;Peito, Tríceps;Treino A;Tríceps corda;3;12;25\r\n'+h+';19:00;;30;Cardio;Cardio;Corrida;;;;\r\n'},
  modelo(){return '﻿data;peso_kg;cintura_cm;agua_ml;exercicio_min;exercicio_tipo;refeicoes;disposicao;nota\r\n'+D.hoje()+';70,5;82;2000;30;Caminhada;4;4;Exemplo: apague esta linha\r\n'},
  /* lê um arquivo de cópia (.json) ou planilha (.csv) e devolve uma prévia, sem gravar nada */
  analisa(texto,nome){texto=String(texto||'').replace(/^﻿/,'');
    if(texto.length>20e6)return{erro:'Arquivo grande demais (mais de 20 MB).'};
    const t=texto.trim();if(!t)return{erro:'O arquivo está vazio.'};
    if(t[0]==='{'){let o;try{o=JSON.parse(t)}catch(e){return{erro:'Este arquivo .json está danificado e não pôde ser lido.'}}
      const d=desempacota(o&&o.dados&&typeof o.dados==='object'?o.dados:o);
      if(!d||typeof d.dias!=='object')return{erro:'Este arquivo não parece ser uma cópia do Corpo em Foco.'};
      const m=migra(d),total=Object.keys(d.dias||{}).length,validos=Object.keys(m.dias).length;
      return{tipo:'json',dados:m,dias:m.dias,validos,ignorados:total-validos,erros:total-validos?[`${total-validos} dia(s) inválidos ou de antes de ${D.INICIO.slice(0,4)} serão ignorados.`]:[],
        aviso:o.versao>VERSAO?'Esta cópia foi feita por uma versão mais nova do site. O que for reconhecido será importado.':'',exportadoEm:o.exportadoEm||''}}
    return IO.analisaCSV(t)},
  analisaCSV(t){const linhas=t.split(/\r\n|\n|\r/).filter(l=>l.trim());if(linhas.length<2)return{erro:'A planilha precisa de uma linha de títulos e pelo menos um dia.'};
    const h=linhas[0],sep=[';','\t',','].map(s=>[s,h.split(s).length]).sort((a,b)=>b[1]-a[1])[0][0];
    const cel=l=>{const r=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===sep){r.push(c);c=''}else c+=ch}r.push(c);return r.map(x=>x.trim())};
    const nz=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z]/g,'');
    const ALI={data:['data','dia','date'],peso:['pesokg','peso','weight','kg'],cintura:['cinturacm','cintura','waist'],agua:['aguaml','agua','water','aguadia'],ex:['exerciciomin','exercicio','exerciciominutos','atividademin','minutos','exercise'],exTipo:['exerciciotipo','tipo','atividade','tipoexercicio'],ref:['refeicoes','refeicao','meals'],disp:['disposicao','humor','energia','mood'],nota:['nota','observacao','observacoes','obs','notes']};
    const cab=cel(h).map(nz),idx={};
    if(cab.some(c=>['series','repeticoes','reps','carga','cargakg'].includes(c)))return IO.analisaTreinos(linhas,cel,cab);for(const k in ALI){const i=cab.findIndex(c=>ALI[k].includes(c));if(i>=0)idx[k]=i}
    if(idx.data==null)return{erro:'Não achei a coluna "data" na primeira linha da planilha.'};
    if(Object.keys(idx).length<2)return{erro:'Não achei nenhuma coluna conhecida (peso_kg, agua_ml, exercicio_min…). Baixe o modelo em Configurações.'};
    const dias={},erros=[];let ign=0;
    for(let i=1;i<linhas.length;i++){const c=cel(linhas[i]),n=i+1,k=D.ler(c[idx.data]);
      if(!k){ign++;if(erros.length<50)erros.push(`Linha ${n}: data "${(c[idx.data]||'').slice(0,20)}" não reconhecida.`);continue}
      if(k<D.INICIO){ign++;if(erros.length<50)erros.push(`Linha ${n}: ${D.curta(k)} é antes de ${D.INICIO.slice(0,4)}, quando o site começou (ignorada).`);continue}
      const o={},ruins=[];
      for(const f of CAMPOS){if(idx[f.k]==null)continue;const v=c[idx[f.k]];if(v==null||v==='')continue;
        if(f.txt)o[f.k]=v;else{let s=v.replace(/\s/g,'');if(f.dec===0)s=s.replace(/\.(?=\d{3}(\D|$))/g,'');const x=numOk(s,f);if(x==null||x===undefined)ruins.push(f.n.toLowerCase());else o[f.k]=x}}
      if(ruins.length&&erros.length<50)erros.push(`Linha ${n}: ${ruins.join(', ')} fora da faixa aceita (ignorado).`);
      const x=limpaDia(o);if(!x){ign++;continue}
      dias[k]=dias[k]?{...dias[k],...x}:x}
    const validos=Object.keys(dias).length;if(!validos)return{erro:'Nenhuma linha válida encontrada.',erros};
    return{tipo:'csv',dias,validos,ignorados:ign,erros}},
  /* planilha de treinos: junta as linhas do mesmo treino (mesmo dia, horário, tipo, grupos e nome) */
  analisaTreinos(linhas,cel,cab){const T=CF.T,ALI={data:['data','dia','date'],ini:['inicio','horainicio','entrada'],fim:['fim','horafim','saida'],min:['duracaomin','duracao','minutos'],tipo:['tipo'],g:['grupos','grupo','musculos','grupomuscular'],nome:['nome','treino'],n:['exercicio','exercicios'],s:['series'],r:['repeticoes','reps'],kg:['cargakg','carga','peso','kg']};
    const idx={};for(const k in ALI){const i=cab.findIndex(c=>ALI[k].includes(c));if(i>=0)idx[k]=i}
    if(idx.data==null)return{erro:'Não achei a coluna "data" na primeira linha da planilha.'};
    const GN={};T.GRUPOS.forEach(g=>{GN[T.nz(g.n)]=g.k;GN[g.k]=g.k});GN.pernas='pernas';GN.abdominal='abdomen';GN.gluteo='gluteos';GN.ombro='ombros';
    const TP={};T.TIPOS.forEach(t=>{TP[T.nz(t[1])]=t[0];TP[t[0]]=t[0]});
    const dias={},ses={},erros=[];let ign=0;const v=(c,k)=>idx[k]==null?'':(c[idx[k]]||'');
    for(let i=1;i<linhas.length;i++){const c=cel(linhas[i]),n=i+1,k=D.ler(v(c,'data'));
      if(!k){ign++;if(erros.length<50)erros.push(`Linha ${n}: data "${v(c,'data').slice(0,20)}" não reconhecida.`);continue}
      if(k<D.INICIO){ign++;if(erros.length<50)erros.push(`Linha ${n}: ${D.curta(k)} é antes de ${D.INICIO.slice(0,4)}, quando o site começou (ignorada).`);continue}
      let g=[];for(const p of v(c,'g').split(/[,+\/|]/).map(T.nz).filter(Boolean)){const x=GN[p]||GN[p.replace(/s$/,'')];if(x==='pernas')g.push('quadriceps','posterior','gluteos','panturrilha');else if(x)g.push(x);else if(erros.length<50)erros.push(`Linha ${n}: grupo "${p.slice(0,20)}" não reconhecido (ignorado).`)}
      const ch=[k,v(c,'ini'),v(c,'fim'),v(c,'tipo'),g.join(),v(c,'nome')].join('|');
      let t=ses[ch];if(!t){t=ses[ch]={ini:v(c,'ini'),fim:v(c,'fim'),min:v(c,'min'),tipo:TP[T.nz(v(c,'tipo'))]||(v(c,'tipo')?T.tipoDe(v(c,'tipo')):undefined),g,nome:v(c,'nome'),it:[]};(dias[k]=dias[k]||[]).push(t)}
      if(v(c,'n'))t.it.push({n:v(c,'n'),s:v(c,'s'),r:v(c,'r'),kg:v(c,'kg').replace(/\s|kg/gi,'')})}
    const out={};for(const k in dias){const tr=T.limpaTr(dias[k]);if(tr)out[k]={tr}}
    const validos=Object.keys(out).length;if(!validos)return{erro:'Nenhum treino válido encontrado.',erros};
    return{tipo:'treinos',dias:out,validos,ignorados:ign,erros}},
  /* aplica a prévia: "juntar" mantém o que já existe e completa/atualiza os dias importados */
  aplica(an,modo){if(an.tipo==='treinos')modo='juntar';if(modo==='substituir'){const base=an.tipo==='json'?an.dados:{...migra(DADOS),dias:{}};if(an.tipo!=='json')base.dias=an.dias;S.substitui(base);return}
    const nd=migra(DADOS),det=tr=>(tr||[]).some(t=>t.g||t.it||t.ini);
    for(const k in an.dias){const a=nd.dias[k],b=an.dias[k];
      if(!a){nd.dias[k]=b;continue}
      const m={...a,...b};
      /* a planilha geral só tem os minutos: não troca um treino detalhado por um simples */
      if(an.tipo==='csv'&&det(a.tr))m.tr=a.tr;
      nd.dias[k]=m}
    if(an.tipo==='json'){const p=an.dados.perfil,m=an.dados.metas;if(!nd.perfil.altura&&p.altura)nd.perfil=p;if(!nd.metas.peso&&m.peso)nd.metas=m}
    S.substitui(nd)},
  baixa(nome,conteudo,tipo){const b=new Blob([conteudo],{type:tipo+';charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
};
CF.D=D;CF.S=S;CF.IO=IO;
})(window.CF);
