/* Corpo em Foco · demonstrações
   Mostra o site cheio de dados inventados (de 1 mês a 30 anos) para conhecer os
   gráficos, o calendário e o histórico. Os dados ficam só na memória desta aba:
   não são gravados no aparelho nem enviados para a conta, e os seus registros
   continuam guardados, do jeito que estavam. */
'use strict';
(function(CF){
const S=CF.S,D=CF.D,T=CF.T;
const OPCOES=[['1 mês',1/12],['6 meses',.5],['1 ano',1],['5 anos',5],['15 anos',15],['30 anos',30]];
/* números "aleatórios" que se repetem igual (a mesma demonstração ao recarregar a página) */
function sorteio(semente){let a=semente>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const NOTAS=['Dormi bem e acordei com disposição.','Dia corrido no trabalho, mas consegui caminhar.','Comi fora no almoço.','Fiquei com dor nas pernas depois do treino.','Bebi bastante água hoje.','Choveu, fiz alongamento em casa.','Almoço de família no domingo.','Senti mais fome que o normal.','Treino rendeu bem, aumentei a carga.','Dia de descanso.','Acordei cansado, fui mais devagar.','Caminhada no parque com o cachorro.'];
const LONGA='Hoje foi um dia diferente. Acordei cedo, tomei café com calma e fui caminhando até o mercado. No almoço comi arroz, feijão, salada e frango grelhado. À tarde senti um pouco de cansaço, então tirei um cochilo curto. No fim do dia fiz o treino com mais atenção à postura, como o professor pediu, e anotei as cargas. Quero lembrar de beber mais água amanhã e dormir antes das 23h. ';
function gerar(anos){
  const r=sorteio(Math.round(anos*1000)+7),pick=a=>a[Math.floor(r()*a.length)],hoje=D.hoje();
  const inicio=D.add(hoje,-Math.max(29,Math.round(anos*365.25))),dias={},carga={};
  let peso=86+r()*6,alvo=76,div=0;
  for(let k=inicio;k<=hoje;k=D.add(k,1)){
    if(r()<.18)continue; // dias sem registro, como na vida real
    const dw=D.dow(k),o={};
    /* peso: desce devagar até perto da meta e depois oscila */
    if(D.diff(inicio,k)%400===0)alvo=74+r()*6;
    peso+=(alvo-peso)*.004+(r()-.5)*.35;
    if(r()<.65)o.peso=Math.round(peso*10)/10;
    if(dw===1&&r()<.8)o.cintura=Math.round((peso*1.05+r()*2)*10)/10;
    if(r()<.85)o.agua=1250+Math.floor(r()*8)*250;
    if(r()<.7)o.ref=3+Math.floor(r()*3);
    if(r()<.75)o.disp=2+Math.floor(r()*4);
    /* treinos: musculação seg/qua/sex, cardio no sábado, às vezes caminhada */
    const tr=[];
    if([1,3,5].includes(dw)&&r()<.8){const[nome,g]=T.DIV[div++%4],h=6+Math.floor(r()*14),dur=45+Math.floor(r()*35),ini=String(h).padStart(2,'0')+':'+(r()<.5?'00':'30');
      const ex=g.flatMap(x=>(T.GK[x].ex||[]).slice(0,2)).slice(0,5);
      const it=ex.map(n=>{carga[n]=Math.min(200,(carga[n]||10+r()*30)*(1+r()*.004));return{n,s:3+(r()<.4?1:0),r:8+2*Math.floor(r()*3),kg:Math.round(carga[n]*2)/2}});
      tr.push({tipo:'musc',g,nome,ini,fim:T.hhmm(T.hm(ini)+dur),it})}
    if(dw===6&&r()<.6){const km=Math.round((3+r()*5)*10)/10;tr.push({tipo:'cardio',nome:pick(['Corrida','Caminhada','Bicicleta']),min:Math.round(km*(6+r()*4)),km})}
    if([0,2,4].includes(dw)&&r()<.25)tr.push({tipo:'cardio',nome:'Caminhada',min:20+Math.floor(r()*5)*10,obs:r()<.3?'Caminhada leve no bairro.':undefined});
    if(tr.length)o.tr=tr;
    if(r()<.25)o.nota=r()<.04?LONGA.repeat(2).trim():pick(NOTAS);
    dias[k]=o}
  return{inicio,dados:{v:S.VERSAO,perfil:{nome:'Demonstração',sexo:'m',nasc:'1975-06-15',altura:175,diasEx:3},metas:{peso:75,pesoData:'',agua:2500,exSemana:150,refeicoes:4,trSemana:3},dias}}}

function barra(){const b=document.getElementById('demoBar');if(!b)return;const d=S.demo;b.hidden=!d;
  if(d)document.getElementById('demoTxt').textContent=`Você está vendo uma demonstração com ${d.nome} de dados inventados. Nada disso vai para a sua conta.`}
function entrar(i){const[nome,anos]=OPCOES[i]||OPCOES[2],g=gerar(anos);
  S.entrarDemo(g.dados,{inicio:g.inicio,nome,i});barra();document.dispatchEvent(new CustomEvent('cf:demo'))}
function sair(){S.sairDemo();barra();document.dispatchEvent(new CustomEvent('cf:demo'));if(CF.N&&CF.N.logado())CF.N.sincronizar()}
CF.demo={OPCOES,gerar,entrar,sair,barra};
/* recarregou a página no meio de uma demonstração: continua nela */
try{const s=JSON.parse(sessionStorage.getItem('cf-demo')||'null');if(s&&OPCOES[s.i])entrar(s.i)}catch(e){}
document.addEventListener('DOMContentLoaded',barra);
})(window.CF);
