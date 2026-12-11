/* Corpo em Foco · treinos (academia e outros exercícios)
   Catálogo de grupos musculares e exercícios, validação de cada treino e
   cálculos usados no painel, nos gráficos e na Nina: volume, recordes,
   última vez de cada exercício e sugestão do próximo treino.
   Cada dia pode ter vários treinos: tr:[{ini:'07:00',fim:'08:15',min:75,tipo:'musc',
   g:['peito','triceps'],nome:'Treino A',it:[{n:'Supino reto',s:4,r:10,kg:60}]}] */
'use strict';
window.CF = window.CF || {};
(function(CF){
const GRUPOS=[
  {k:'peito',n:'Peito',ex:['Supino reto','Supino inclinado','Supino com halteres','Crucifixo','Crossover','Peck deck','Flexão de braço']},
  {k:'costas',n:'Costas',ex:['Puxada frontal','Remada curvada','Remada baixa','Remada unilateral','Barra fixa','Pulldown']},
  {k:'ombros',n:'Ombros',ex:['Desenvolvimento','Elevação lateral','Elevação frontal','Crucifixo inverso','Encolhimento']},
  {k:'biceps',n:'Bíceps',ex:['Rosca direta','Rosca alternada','Rosca martelo','Rosca Scott','Rosca concentrada']},
  {k:'triceps',n:'Tríceps',ex:['Tríceps pulley','Tríceps corda','Tríceps testa','Tríceps francês','Mergulho']},
  {k:'antebraco',n:'Antebraço',ex:['Rosca de punho','Rosca inversa','Farmer walk']},
  {k:'abdomen',n:'Abdômen',ex:['Abdominal','Prancha','Abdominal infra','Elevação de pernas','Abdominal oblíquo']},
  {k:'quadriceps',n:'Quadríceps',ex:['Agachamento','Leg press','Cadeira extensora','Afundo','Agachamento búlgaro','Hack']},
  {k:'posterior',n:'Posterior',ex:['Mesa flexora','Cadeira flexora','Stiff','Levantamento terra']},
  {k:'gluteos',n:'Glúteos',ex:['Elevação pélvica','Glúteo na polia','Cadeira abdutora','Agachamento sumô']},
  {k:'panturrilha',n:'Panturrilha',ex:['Panturrilha em pé','Panturrilha sentado','Panturrilha no leg press']},
  {k:'cardio',n:'Cardio',ex:['Esteira','Bicicleta ergométrica','Elíptico','Escada','Pular corda','Remo ergômetro']}];
const GK={};GRUPOS.forEach(g=>GK[g.k]=g);
const TIPOS=[['musc','Musculação'],['cardio','Cardio'],['func','Funcional'],['esporte','Esporte'],['along','Alongamento'],['outro','Outro']];
const TN={};TIPOS.forEach(t=>TN[t[0]]=t[1]);
/* divisões prontas (atalhos para marcar vários grupos de uma vez) */
const DIV=[['Braços',['biceps','triceps','antebraco']],['Peito + Tríceps',['peito','triceps']],['Costas + Bíceps',['costas','biceps']],['Pernas',['quadriceps','posterior','gluteos','panturrilha']],['Ombros + Abdômen',['ombros','abdomen']],['Superiores',['peito','costas','ombros','biceps','triceps']],['Corpo inteiro',['peito','costas','ombros','quadriceps','posterior','abdomen']]];
const PERNAS=['quadriceps','posterior','gluteos','panturrilha'],BRACOS=['biceps','triceps','antebraco'];
/* registro rápido: atividades comuns além da academia (nome e tipo) */
const ATIV=[['Corrida','cardio',1],['Caminhada','cardio',1],['Pular corda','cardio'],['Bicicleta','cardio',1],['Natação','cardio',1],['Esteira','cardio',1],['Futebol','esporte'],['Dança','esporte'],['Luta','esporte'],['Funcional','func'],['Yoga','along'],['Alongamento','along']];
/* grupos do registro rápido (cada um marca vários músculos) */
const RAP=[['Braços',BRACOS],['Peito',['peito']],['Costas',['costas']],['Pernas',PERNAS],['Ombros',['ombros']],['Abdômen',['abdomen']],['Corpo inteiro',['peito','costas','ombros','quadriceps','posterior','abdomen']]];
/* atividades em que faz sentido anotar a distância */
const comKm=t=>t.tipo==='cardio'&&!/corda|eliptic|escada/i.test(nz(t.nome));

const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const pad=n=>String(n).padStart(2,'0');
/* "7:5", "07:05", "7h05" → minutos do dia (ou null) */
function hm(s){const m=String(s||'').trim().match(/^(\d{1,2})\s*[:h]\s*(\d{2})?$/);if(!m)return null;const h=+m[1],mi=+(m[2]||0);return h<24&&mi<60?h*60+mi:null}
const hhmm=n=>pad(Math.floor(n/60)%24)+':'+pad(n%60);
function num(v,min,max,dec){if(v===''||v==null)return null;const n=typeof v==='number'?v:+String(v).trim().replace(',','.');if(!isFinite(n)||n<min||n>max)return null;const f=10**dec;return Math.round(n*f)/f}
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
/* adivinha o tipo a partir de um texto livre ("Corrida", "musculação"...) */
function tipoDe(t){t=nz(t);if(!t)return'outro';
  if(/muscul|academia|maromb|peso|forca|hipertrof/.test(t))return'musc';
  if(/corr|camin|corda|bike|bicic|pedal|nata|nad|esteira|eliptic|cardio|remo|spinning|trilha/.test(t))return'cardio';
  if(/funcional|crossfit|cross|hiit|circuito|calistenia/.test(t))return'func';
  if(/futebol|volei|basquete|tenis|luta|jiu|boxe|muay|danca|handebol|beach|surf|skate|esporte/.test(t))return'esporte';
  if(/yoga|ioga|along|pilates|mobilidade/.test(t))return'along';
  return'outro'}

/* devolve a lista de treinos validada (ou null se vazia). Nada inválido é guardado. */
function limpaTr(a){if(!Array.isArray(a))return null;const r=[];
  for(const t of a.slice(0,8)){if(!t||typeof t!=='object')continue;const o={};
    const ini=hm(t.ini),fim=hm(t.fim);if(ini!=null)o.ini=hhmm(ini);if(fim!=null)o.fim=hhmm(fim);
    let min=num(t.min,0,1440,0);if(ini!=null&&fim!=null&&fim!==ini){let d=fim-ini;if(d<0)d+=1440;min=d}
    if(min)o.min=min;
    const km=num(t.km,0,1000,2);if(km)o.km=km;
    const ob=typeof t.obs==='string'?t.obs.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim().slice(0,1000):'';if(ob)o.obs=ob;
    const g=Array.isArray(t.g)?[...new Set(t.g.filter(x=>GK[x]))]:[];if(g.length)o.g=g;
    const nm=txt(t.nome,40);if(nm)o.nome=nm;
    const it=[];if(Array.isArray(t.it))for(const x of t.it.slice(0,40)){if(!x||typeof x!=='object')continue;const n=txt(x.n,60);if(!n)continue;const y={n};
      const s=num(x.s,1,50,0),rr=num(x.r,1,1000,0),kg=num(x.kg,0,1000,1);if(s)y.s=s;if(rr)y.r=rr;if(kg!=null)y.kg=kg;it.push(y)}
    if(it.length)o.it=it;
    o.tipo=TN[t.tipo]?t.tipo:(g.length?(g.every(x=>x==='cardio')?'cardio':'musc'):tipoDe(nm));
    if(o.min||o.g||o.it||o.nome||o.ini||o.km||o.obs)r.push(o)}
  r.sort((a,b)=>(a.ini||'99')<(b.ini||'99')?-1:(a.ini||'99')>(b.ini||'99')?1:0);
  return r.length?r:null}

/* textos */
const nomeG=k=>GK[k]?GK[k].n:k;
function gruposTxt(g){if(!g||!g.length)return'';const s=new Set(g);
  const out=[];let resto=g;
  for(const[n,l]of[['Braços',BRACOS],['Pernas',PERNAS]])if(l.every(x=>s.has(x))){out.push(n);resto=resto.filter(x=>!l.includes(x))}
  return out.concat(resto.map(nomeG)).join(' + ')}
const titulo=t=>t.nome||gruposTxt(t.g)||TN[t.tipo]||'Treino';
const resumo=tr=>[...new Set((tr||[]).map(t=>t.nome||gruposTxt(t.g)||TN[t.tipo]))].join(', ');
function durTxt(m){if(!m)return'';const h=Math.floor(m/60),r=m%60;return h?h+'h'+(r?pad(r):''):r+' min'}
const horaTxt=t=>t.ini&&t.fim?t.ini+'–'+t.fim:t.ini?'às '+t.ini:'';
/* ritmo de corrida/caminhada: minutos por km */
const ritmo=t=>t.km&&t.min&&comKm(t)?Math.floor(t.min/t.km)+':'+pad(Math.round(t.min/t.km%1*60)%60)+'/km':'';
const kmTxt=t=>t.km?t.km.toLocaleString('pt-BR',{maximumFractionDigits:2})+' km':'';
const vol=t=>(t.it||[]).reduce((a,x)=>a+(x.s||1)*(x.r||0)*(x.kg||0),0);
const fmtKg=v=>v==null?'':v.toLocaleString('pt-BR',{maximumFractionDigits:1});
const itTxt=x=>[x.s&&x.r?x.s+'×'+x.r:x.s?x.s+' séries':x.r?x.r+' reps':'',x.kg!=null?fmtKg(x.kg)+' kg':''].filter(Boolean).join(' · ');

/* ---------- histórico (usa CF.S, só quando chamado) ---------- */
/* percorre os treinos do mais novo para o mais antigo, antes de "ate" (exclusivo) */
function* pra_tras(ate){const S=CF.S,ks=S.chaves();for(let i=ks.length-1;i>=0;i--){const k=ks[i];if(ate&&k>=ate)continue;const tr=S.dia(k).tr;if(!tr)continue;for(let j=tr.length-1;j>=0;j--)yield{k,t:tr[j],j}}}
/* última vez que o exercício foi feito (antes do dia "ate") */
function ultimaVez(nome,ate){const a=nz(nome);if(!a)return null;for(const{k,t}of pra_tras(ate)){const x=(t.it||[]).find(x=>nz(x.n)===a);if(x)return{k,x}}return null}
/* maior carga já usada no exercício (antes do dia "ate") */
function recorde(nome,ate){const a=nz(nome);let m=null,mk=null;for(const{k,t}of pra_tras(ate))for(const x of t.it||[])if(nz(x.n)===a&&x.kg!=null&&(m==null||x.kg>m)){m=x.kg;mk=k}return m==null?null:{kg:m,k:mk}}
/* último treino que incluiu todos esses grupos */
function ultimoCom(g,ate){for(const r of pra_tras(ate))if(g.every(x=>(r.t.g||[]).includes(x)))return r;return null}
/* dias desde o último treino de cada grupo (null = nunca) */
function descanso(h){const D=CF.D,r={};GRUPOS.forEach(g=>r[g.k]=null);let n=0;
  for(const{k,t}of pra_tras(D.add(h,1))){for(const g of t.g||[])if(r[g]==null)r[g]=D.diff(k,h);if(++n>400)break}return r}
/* sugere a divisão que está há mais tempo sem treinar (respeitando 48 h de descanso) */
function sugestao(h){const ds=descanso(h),tem=Object.values(ds).some(v=>v!=null);if(!tem)return null;
  const op=DIV.slice(0,4).map(([n,g])=>{const v=g.map(x=>ds[x]);const min=Math.min(...v.map(x=>x==null?999:x));return{n,g,min,desc:v.every(x=>x==null)?null:Math.max(...v.filter(x=>x!=null).concat([0]))}}).filter(o=>o.min>=2);
  if(!op.length)return{descansar:true,ds};
  op.sort((a,b)=>b.min-a.min);const o=op[0];return{n:o.n,g:o.g,dias:o.min>=999?null:o.min,ds}}
/* nomes de exercícios já usados (mais frequentes primeiro) + catálogo */
function nomesUsados(){const c={},nome={};for(const{t}of pra_tras()){for(const x of t.it||[]){const a=nz(x.n);c[a]=(c[a]||0)+1;if(!nome[a])nome[a]=x.n}}
  return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(a=>nome[a])}

CF.T={ATIV,RAP,BRACOS,PERNAS,comKm,ritmo,kmTxt,GRUPOS,GK,TIPOS,TN,DIV,nz,hm,hhmm,limpaTr,tipoDe,nomeG,gruposTxt,titulo,resumo,durTxt,horaTxt,vol,itTxt,fmtKg,ultimaVez,recorde,ultimoCom,descanso,sugestao,nomesUsados};
})(window.CF);
