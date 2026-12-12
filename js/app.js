/* Corpo em Foco · calculadora, dicas, FAQ, chat da Nina e páginas */
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"'`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const fm=(v,d=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const FX=window.FX||{on:false,set(){},observe(){},redraw(){}};
const S={sex:'f',meals:3,dias:2,last:null,pw:null};

/* ---------- faixas do IMC (OMS, adultos) ---------- */
const CL=[[18.5,'Abaixo do peso','#5b9cf5','menos de 18,5'],[25,'Peso normal','#34c88a','18,5 a 24,9'],[30,'Sobrepeso','#f2b84b','25 a 29,9'],[35,'Obesidade grau I','#f08a4b','30 a 34,9'],[40,'Obesidade grau II','#e5534b','35 a 39,9'],[Infinity,'Obesidade grau III','#c2414f','40 ou mais']];
const cls=b=>CL.find(c=>b<c[0]);
$('rng').innerHTML=CL.map((c,i)=>`<li data-i="${i}"><i style="background:${c[2]}"></i>${c[1]}<span>${c[3]}</span></li>`).join('');

/* ---------- medidor ---------- */
const NS='http://www.w3.org/2000/svg';
function gauge(b,labels){
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 -12 300 172');s.setAttribute('class','gauge');s.setAttribute('aria-hidden','true');
  const cuts=[10,18.5,25,30,35,40],pt=(v,r)=>{const a=Math.PI*(1-(v-10)/30);return[150+r*Math.cos(a),150-r*Math.sin(a)]};
  let h='';
  for(let i=0;i<5;i++){const p1=pt(cuts[i]+(i?.25:0),118),p2=pt(cuts[i+1]-.25,118);h+=`<path class="seg" stroke="${CL[i][2]}" d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A118 118 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}"/>`}
  if(labels)[18.5,25,30,35].forEach(v=>{const p=pt(v,146);h+=`<text class="lb" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle">${String(v).replace('.',',')}</text>`});
  h+='<g class="needle"><path d="M146 150 L150 50 L154 150 Z" fill="currentColor"/><circle cx="150" cy="150" r="10" fill="currentColor"/><circle cx="150" cy="150" r="4" fill="var(--card-s)"/></g>';
  s.innerHTML=h;setNeedle(s,b);return s}
function setNeedle(s,b){const n=s.querySelector('.needle'),c=Math.max(10,Math.min(40,b));requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.transform=`rotate(${((c-10)/30*180-90).toFixed(1)}deg)`}))}

/* medidor de demonstração no topo */
const demoG=gauge(10,false);$('hg').appendChild(demoG);
const DV=[22.4,19.6,26.1,23.5,31.2,24];let di=0;
function demo(){const v=DV[di%DV.length],c=cls(v);di++;setNeedle(demoG,v);$('demo').textContent=fm(v,1);$('demoC').textContent=c[1];$('demoC').style.setProperty('--c',c[2])}
demo();setInterval(()=>{if(!document.hidden&&!$('scene').classList.contains('off'))demo()},2800);

/* ---------- formulário ---------- */
document.querySelectorAll('#sex button').forEach(b=>b.onclick=()=>{S.sex=b.dataset.v;document.querySelectorAll('#sex button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
/* atividade física: dias de exercício por semana (0 a 7), em botões: sem digitar e sem valor impossível */
function diasEx(id,v,onChange){const box=$(id),A=window.CF.S.ATV;
  box.innerHTML=[0,1,2,3,4,5,6,7].map(d=>`<button type="button" data-d="${d}" aria-pressed="${d===v}" aria-label="${A.texto(d)}">${d}</button>`).join('');
  const txt=d=>{$(id+'T').textContent=A.texto(d)+' · atividade '+A.nome(d).toLowerCase()};txt(v);
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=+b.dataset.d;box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));txt(d);onChange&&onChange(d)}}
function diasSet(id,d){$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.d===d)));$(id+'T').textContent=CF.S.ATV.texto(d)+' · atividade '+CF.S.ATV.nome(d).toLowerCase()}
const diasVal=id=>{const b=$(id).querySelector('[aria-pressed=true]');return b?+b.dataset.d:2};
diasEx('act',S.dias,d=>{S.dias=d});
$('meals').innerHTML=[1,2,3,4,5,6,7,8].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===3}" aria-label="${n===8?'8 ou mais':n} refeições">${n===8?'8+':n}</button>`).join('');
$('meals').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.meals=+b.dataset.n;$('meals').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
const num=v=>{const t=String(v).trim().replace(',','.').replace(/\.$/,'');return /^\d+(\.\d+)?$/.test(t)?+t:NaN};
function fieldErr(id,msg){const f=$(id).closest('.f');f.classList.toggle('bad',!!msg);$('e-'+id).textContent=msg||''}
function readForm(){let a=num($('age').value),h=num($('h').value),w=num($('w').value),ok=true;
  if(h>0&&h<3)h=Math.round(h*1000)/10; /* altura em metros */
  if(!(a>=2&&a<=120&&Number.isInteger(a))){fieldErr('age',isNaN(a)?'Digite sua idade em anos.':'Use uma idade entre 2 e 120 anos.');ok=false}else fieldErr('age');
  if(!(h>=50&&h<=250)){fieldErr('h',isNaN(h)?'Digite sua altura, tipo 1,70.':'Use uma altura entre 0,50 e 2,50 m.');ok=false}else fieldErr('h');
  if(!(w>=10&&w<=350)){fieldErr('w',isNaN(w)?'Digite seu peso, tipo 70 ou 70,5.':'Use um peso entre 10 e 350 kg.');ok=false}else fieldErr('w');
  const A=CF.S.ATV,d=diasVal('act');return ok?{a,h,w,sex:S.sex,dias:d,act:A.fator(d),actL:A.nome(d)+' ('+A.texto(d).toLowerCase()+')',meals:S.meals}:null}
function compute(d){const hm=d.h/100,b=d.w/(hm*hm),lo=18.5*hm*hm,hi=24.9*hm*hm,tmb=10*d.w+6.25*d.h-5*d.a+(d.sex==='m'?5:-161),get=tmb*d.act;
  return{...d,b,c:cls(b),lo,hi,tmb,get,agua:d.w*.035,perMeal:get/d.meals,adult:d.a>=18}}

const IC={info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
  warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/></svg>',
  food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 7h3"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>'};
function mealMsg(r){const n=r.meals===8?'8 ou mais':String(r.meals);
  return r.meals<3?`Você faz ${n} ${r.meals===1?'refeição':'refeições'} por dia. Poucas refeições podem aumentar a fome nas seguintes; um nutricionista ajuda a ver o que combina com a sua rotina.`
   :r.meals<=5?`Fazer ${n} refeições por dia está dentro do comum. O que mais importa é a qualidade da comida e o tamanho das porções.`
   :`Você faz ${n} refeições por dia. Tudo bem, desde que as porções sejam ajustadas ao seu gasto diário.`}
/* o que fazer agora, em passos simples, conforme a faixa do IMC */
function conselho(r){
  if(!r.adult)return['Para quem tem menos de 18 anos, quem avalia o peso é o pediatra, com as curvas de crescimento.','Faça refeições em horários regulares, com frutas, legumes, arroz, feijão e proteína.','Brinque, pratique esporte e se movimente pelo menos 1 hora por dia.','Durma bem: crianças e adolescentes precisam de 8 a 10 horas por noite.'];
  const kg=v=>fm(Math.abs(v),1)+' kg';
  if(r.b<17)return['<b>Procure um médico logo.</b> O peso está bem abaixo do esperado e é importante descobrir o motivo.','Faça de 5 a 6 refeições por dia, mesmo que pequenas. Não pule o café da manhã.',`Para chegar à faixa saudável, faltam cerca de <b>${kg(r.lo-r.w)}</b>. Ganhe peso devagar, com acompanhamento.`,'Inclua alimentos nutritivos: ovos, leite, feijão, carnes, pão, castanhas, banana e abacate.'];
  if(r.b<18.5)return[`Você está um pouco <b>abaixo do peso</b>. Faltam cerca de <b>${kg(r.lo-r.w)}</b> para a faixa saudável.`,'Faça de 5 a 6 refeições por dia e capriche nos lanches: iogurte, pão com ovo, frutas, castanhas.','Treino de força (musculação) 2 a 3 vezes por semana ajuda a ganhar peso em músculo, não em gordura.','Se perdeu peso sem querer, converse com um médico ou nutricionista.'];
  if(r.b<25)return['<b>Parabéns!</b> Seu peso está na faixa saudável para a sua altura. O objetivo agora é manter.','Monte o prato com metade de legumes e verduras, um quarto de proteína e um quarto de arroz, batata ou massa.','Mexa o corpo pelo menos <b>150 minutos por semana</b> (30 minutos, 5 dias) e faça força 2 vezes por semana.',`Beba cerca de <b>${fm(r.agua,1)} litros de água</b> por dia e durma de 7 a 9 horas.`];
  if(r.b<30)return[`Você está um pouco <b>acima do peso</b>: cerca de <b>${kg(r.w-r.hi)}</b> acima da faixa saudável.`,'Perder de 0,5 a 1 kg por semana é seguro. Sem dietas radicais: elas costumam trazer o peso de volta.','Troque refrigerante e suco de caixinha por água, coma mais legumes e diminua doces, frituras e salgadinhos.','Caminhe 30 minutos por dia, de preferência todos os dias. Subir escadas e andar a pé também contam.',`Para manter o peso atual você gasta cerca de <b>${fm(r.get)} kcal</b> por dia. Comer um pouco menos que isso faz o peso baixar devagar.`];
  return[`Seu peso está <b>bem acima</b> da faixa saudável (cerca de <b>${kg(r.w-r.hi)}</b> acima). <b>Procure um médico</b> para um check-up: pressão, glicose e colesterol.`,'Comece com metas pequenas: perder só 5% do peso já melhora muito a saúde.','Um nutricionista ajuda a montar um cardápio que caiba na sua rotina e no seu bolso.','Comece a se mexer aos poucos: 10 minutos de caminhada por dia e vá aumentando. Hidroginástica e bicicleta poupam os joelhos.','Evite remédios para emagrecer sem receita: eles podem fazer mal ao coração.']}
function mainMsg(r){
  if(!r.adult)return['warn','Para menores de 18 anos, o IMC é avaliado em <b>curvas de crescimento</b> por idade e sexo, e não nas faixas de adultos. Converse com um pediatra ou médico para interpretar este número.'];
  if(r.b<17)return['warn','Seu IMC está bem abaixo da faixa de referência. Procure um médico para entender o motivo e cuidar disso com segurança.'];
  if(r.b<18.5)return['info',`Seu IMC está abaixo da faixa de referência. Vale conversar com um médico ou nutricionista para ganhar peso de forma saudável, sem pular refeições. Para chegar à faixa, seriam cerca de <b>${fm(r.lo-r.w,1)} kg</b>.`];
  if(r.b<25)return['ok','Seu peso está <b>dentro da faixa de referência</b> para a sua altura. Siga com movimento, boa alimentação e sono em dia.'];
  return['info',`Seu peso está cerca de <b>${fm(r.w-r.hi,1)} kg</b> acima do limite da faixa de referência para a sua altura. Mudanças graduais e acompanhadas por nutricionista ou médico costumam funcionar melhor do que dietas radicais.`]}
function count(node,to,d){const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1200);node.textContent=fm(to*(1-Math.pow(1-p,3)),d);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function render(r){S.last=r;const res=$('res');res.hidden=false;
  const g=$('gauge');g.innerHTML='';g.appendChild(gauge(r.b,true));count($('imc'),r.b,1);
  const cat=$('cat');if(r.adult){cat.textContent=r.c[1];cat.style.background=r.c[2]}else{cat.textContent='Use curvas de crescimento';cat.style.background='#93a9a0'}
  $('result').style.setProperty('--rc',r.adult?r.c[2]:'#93a9a0');
  $('sumtxt').textContent=`${fm(r.w,1)} kg · ${fm(r.h/100,2)} m · ${r.a} anos · ${r.sex==='m'?'masculino':'feminino'} · atividade ${r.actL.toLowerCase()}`;
  document.querySelectorAll('#rng li').forEach(li=>li.classList.toggle('on',r.adult&&+li.dataset.i===CL.indexOf(r.c)));
  const T=r.adult?[['Peso saudável para a sua altura',`${fm(r.lo,1)} a ${fm(r.hi,1)} kg`],['Calorias que o corpo gasta parado',`${fm(r.tmb)} kcal/dia`],['Calorias por dia para manter o peso',`${fm(r.get)} kcal`],['Água por dia',`${fm(r.agua,1)} litros`]]
    :[['IMC calculado',fm(r.b,1)],['Altura',`${fm(r.h/100,2)} m`],['Peso',`${fm(r.w,1)} kg`],['Refeições por dia',r.meals===8?'8 ou mais':String(r.meals)]];
  $('st').innerHTML=T.map((t,i)=>`<div class="t tilt rv" style="--i:${i}"><b>${t[1]}</b><span>${t[0]}</span></div>`).join('');
  const N=[mainMsg(r),['food',mealMsg(r)+(r.adult?` Com seu gasto diário, isso dá cerca de <b>${fm(r.perMeal)} kcal por refeição</b>, em média.`:'')]];
  if(r.a>=65)N.push(['warn','Em pessoas idosas as faixas de IMC costumam ser diferentes. Peça orientação ao seu médico.']);
  N.push(['info','O IMC não diferencia músculo de gordura e não mede saúde sozinho. Use como ponto de partida para uma conversa com um profissional.']);
  $('notes').innerHTML=N.map((n,i)=>`<div class="nt${n[0]==='warn'?' warn':''} rv" style="--i:${i}">${IC[n[0]]}<p>${n[1]}</p></div>`).join('');
  $('passos').innerHTML=`<ol class="passos-l">${conselho(r).map(x=>`<li>${x}</li>`).join('')}</ol><p class="sub ct-mini">Dúvidas? Pergunte para a <b>Nina</b>, no botão verde do canto da tela.</p>`;
  FX.observe(res);setTimeout(()=>res.scrollIntoView({behavior:'smooth',block:'start'}),60)}
function calc(){const d=readForm();if(!d){const b=document.querySelector('.f.bad input');if(b){shake(b);b.focus()}return}render(compute(d))}
$('calcb').onclick=calc;
['age','h','w'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();calc()}}));
/* máscaras: a vírgula entra sozinha, como num CEP */
const MASK={
  age:v=>v.replace(/\D/g,'').slice(0,3),
  h:v=>{const d=v.replace(/\D/g,'').slice(0,3);return d.length<2?d:d[0]+','+d.slice(1)}, /* 1 → 1,7 → 1,70 */
  w:v=>{v=v.replace(/\./g,',').replace(/[^\d,]/g,'');const i=v.indexOf(',');
    if(i>=0)return v.slice(0,i).slice(0,3)+','+v.slice(i+1).replace(/,/g,'').slice(0,1); /* vírgula digitada: 1 casa decimal */
    const d=v.slice(0,4);return d.length===4||(d.length===3&&+d>350)?d.slice(0,-1)+','+d.slice(-1):d}}; /* 705 → 70,5 · 1005 → 100,5 */
['age','h','w'].forEach(id=>$(id).addEventListener('input',()=>{const el=$(id),old=el.value,nv=MASK[id](old);
  if(nv!==old){const back=old.length-(el.selectionEnd??old.length);el.value=nv;const pos=Math.max(0,nv.length-back);try{el.setSelectionRange(pos,pos)}catch(e){}}
  if(el.closest('.f').classList.contains('bad'))fieldErr(id)}));
$('go').onclick=()=>{$('calc').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('age').focus({preventScroll:true}),500)};

/* ---------- dicas ---------- */
const TI={Alimentação:IC.food,Hidratação:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  Movimento:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v5M6 12l3-3.5 4 1 3 3.5 3 .5M11 15l2-5.5"/></svg>',
  Rotina:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  Mentalidade:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6.4 5.3 5.3 0 0 1 21.3 12C19 16.6 12 21 12 21z"/></svg>'};
const TIPS=[['Monte o prato','Alimentação','Metade do prato com legumes e verduras, um quarto com proteína e um quarto com carboidrato de boa qualidade.'],
 ['Coma devagar','Alimentação','Leve cerca de 20 minutos por refeição. O corpo demora um pouco para avisar que está satisfeito.'],
 ['Comida de verdade','Alimentação','Prefira alimentos frescos e pouco processados. Ultraprocessados podem ser exceção, não a base do dia.'],
 ['Água sempre à mão','Hidratação','Deixe uma garrafa por perto e beba ao longo do dia. A sede às vezes se confunde com fome.'],
 ['Mexa-se todo dia','Movimento','Comece com 30 minutos de caminhada na maioria dos dias e aumente aos poucos. Escadas e pausas ativas contam.'],
 ['Treino de força','Movimento','Duas a três vezes por semana ajuda a manter músculos, ossos e o metabolismo.'],
 ['Durma bem','Rotina','Dormir mal desregula fome e saciedade. Mire em 7 a 9 horas por noite, em horários regulares.'],
 ['Compre com lista','Rotina','Ir ao mercado com lista e depois de comer reduz compras por impulso.'],
 ['Evite o tudo ou nada','Mentalidade','Um dia fora do plano não estraga o resto. Retome na próxima refeição, sem culpa.'],
 ['Gentileza consigo','Mentalidade','Fale com você como falaria com um amigo. Mudanças duram mais quando vêm do cuidado, não da cobrança.'],
 ['Pausas de tela','Rotina','Levante a cada hora, alongue e respire. Seu corpo agradece no fim do dia.'],
 ['Hidrate no calor','Hidratação','Em dias quentes ou com treino, beba mais do que o habitual e inclua frutas ricas em água.']];
const CATS=['Todas',...new Set(TIPS.map(t=>t[1]))];
$('filters').innerHTML=CATS.map((c,i)=>`<button type="button" aria-pressed="${i===0}">${c}</button>`).join('');
function drawTips(c){$('tips').innerHTML=TIPS.filter(t=>c==='Todas'||t[1]===c).map((t,i)=>`<button class="tc" type="button" style="animation-delay:${i*60}ms" aria-label="${esc(t[0])}: toque para ver a dica"><div class="in3"><div class="fc"><span class="hint">toque para virar</span><span class="ico">${TI[t[1]]}</span><b>${t[0]}</b><small>${t[1]}</small></div><div class="bc">${t[2]}</div></div></button>`).join('')}
$('filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('filters').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawTips(b.textContent)};
$('tips').onclick=e=>{const b=e.target.closest('.tc');if(b){b.classList.toggle('flip');b.setAttribute('aria-pressed',String(b.classList.contains('flip')))}};
drawTips('Todas');

/* ---------- perguntas frequentes (também usadas pela Nina) ---------- */
const FAQ=[
 ['O que é o IMC?','O Índice de Massa Corporal relaciona peso e altura: <b>peso ÷ altura²</b>. É uma triagem rápida usada no mundo todo para ver se o peso está dentro de uma faixa de referência para a altura.',/o que (e|significa) (o )?imc|imc e o que|^imc\??$|indice de massa/],
 ['O IMC é confiável?','É uma triagem útil, mas tem limites: não separa músculo de gordura e varia com idade e etnia. Atletas podem ter IMC alto com pouca gordura. Para um quadro completo, use também a medida da cintura e uma avaliação profissional.',/confiavel|confiar|limite|musculo|atleta|serve mesmo/],
 ['Qual é a faixa de peso saudável?','É a faixa de peso em que o IMC fica entre <b>18,5 e 24,9</b> para a sua altura. A calculadora mostra esses dois limites em quilos.',/faixa|peso ideal|peso saudavel|peso certo/],
 ['O que é metabolismo basal?','É a energia que o corpo gasta em repouso para se manter funcionando. Usamos a fórmula de <b>Mifflin-St Jeor</b>, que considera peso, altura, idade e sexo. Multiplicado pelo nível de atividade, vira o gasto diário.',/metabolismo|basal|\btmb\b|gasto diario|caloria/],
 ['Quanta água devo beber?','Uma referência comum é cerca de <b>35 ml por kg</b> de peso por dia. Pessoas ativas, em dias quentes ou com orientação médica específica podem precisar de quantidades diferentes.',/agua|hidrat|beber|litro/],
 ['Quantas refeições por dia são ideais?','Não existe um número único. Muitas pessoas se dão bem com 3 refeições principais e 1 a 3 lanches. O melhor é o que você consegue manter, com variedade, fibras e proteínas, respeitando fome e saciedade.',/refei|quantas vezes (devo )?comer|lanche/],
 ['Pular o café da manhã emagrece?','Não há resposta universal. O que pesa no resultado é o total do dia e a qualidade da comida. Se pular a refeição leva a exageros depois, talvez não ajude.',/cafe da manha|pular (a )?refei|jejum intermitente/],
 ['Como perder peso com segurança?','De forma gradual, com mais alimentos naturais, movimento regular, sono em dia e acompanhamento de um nutricionista ou médico. Dietas muito restritivas e remédios sem receita trazem riscos e costumam gerar efeito sanfona.',/perder peso|emagrec|dieta|secar|rapido|em uma semana|em 1 semana/],
 ['Como ganhar peso de forma saudável?','Aumente o número de refeições e inclua alimentos nutritivos, como ovos, leguminosas, castanhas e frutas, junto com treino de força. Procure um profissional para descartar causas médicas.',/ganhar peso|engordar|ganhar massa|muito magr/],
 ['O IMC vale para crianças e idosos?','Para menores de 18 anos, o IMC é avaliado em curvas de crescimento por idade e sexo. Para idosos, as faixas costumam ser diferentes. Nos dois casos, o ideal é a orientação de um profissional.',/crianca|adolescente|idos|menor de idade|filho/],
 ['Meus dados ficam salvos? Alguém vê?','Com uma <b>conta</b> (opcional e grátis, em <b>Minha conta</b>), cada registro é salvo sozinho na hora, num banco de dados protegido: outras pessoas que usam o site não veem nem mudam os seus dados. O responsável pelo site só acessa o banco para manutenção e nunca compartilha nada, e sua senha fica embaralhada (ninguém consegue vê-la). Mesmo se trocar de celular ou limpar o navegador, nada se perde. Sem conta, os registros ficam só neste aparelho.',/privac|meus dados ficam|\bdados\b (ficam|sao)|salva|guarda|segur|envia|alguem ve/],
 ['Como registro e acompanho meu progresso?','Na página <b>Registrar</b> você anota peso, água, exercício, refeições, cintura e disposição de qualquer dia, e pode editar ou excluir depois. O <b>Painel</b> mostra o resumo, os <b>Gráficos</b> mostram a evolução de 7 dias até muitos anos e o <b>Calendário</b> pinta cada dia. Também dá para registrar pelo chat: <b>hoje pesei 70 kg</b>.',/como registr|acompanh|progresso|historico|painel|grafico|calendario/],
 ['Como levo meus dados para outro aparelho?','Crie uma conta em <b>Minha conta</b> (dá para entrar com e-mail e senha). Depois, é só entrar com o mesmo e-mail no outro aparelho: tudo aparece lá, e o que mudar num aparelho aparece no outro. O que você já registrou sem conta vai junto ao entrar.',/outro aparelho|outro celular|outro computador|backup|copia de seguranca|sincroniz|criar (uma )?conta|minha conta|\blogin\b|fazer login/],
 ['Esqueci minha senha. E agora?','Em <b>Minha conta</b>, toque em <b>Esqueci minha senha</b> e escreva o seu e-mail. Chega um link para criar uma senha nova; seus registros continuam salvos.',/esqueci (a |minha )?senha|recuperar (a )?senha|trocar (a )?senha|senha nova/],
 ['Dá para baixar meus registros numa planilha?','Sim. Em <b>Configurações</b> há a planilha geral (.csv) e a planilha de treinos, com uma linha por exercício. As duas abrem no Excel e no Google Planilhas.',/planilha|excel|csv|exportar|baixar (meus )?(dados|registros)/],
 ['Quando procurar ajuda profissional?','Quando o peso gera sofrimento, quando há perda ou ganho rápido sem motivo, quando você evita comer, compensa o que comeu ou sente que perdeu o controle da alimentação. Nutricionista, médico e psicólogo podem trabalhar juntos.',/ajuda profissional|nutricionista|medico|psicolog|quando procurar/]];
$('faqs').innerHTML=FAQ.map((f,i)=>`<details class="card qa tilt rv" data-tilt="3" style="--i:${i%6}"><summary><span class="n">${String(i+1).padStart(2,'0')}</span>${f[0]}</summary><div class="ans"><p>${f[1]}</p></div></details>`).join('');
$('fq').oninput=()=>{const v=norm($('fq').value.trim());let n=0;document.querySelectorAll('#faqs .qa').forEach(d=>{const ok=!v||norm(d.textContent).includes(v);d.hidden=!ok;if(ok){n++;d.classList.add('in')}});$('fq0').hidden=n>0};

/* ---------- Nina (chat) ---------- */
const M=$('msgs');let q=Promise.resolve(),gen=0,busy=0,started=false;
const wait=t=>new Promise(r=>setTimeout(r,t));
const down=()=>{while(M.children.length>80)M.firstChild.remove();M.scrollTop=M.scrollHeight};
function user(t){const d=document.createElement('div');d.className='m u';d.textContent=t;M.appendChild(d);down()}
function bot(html,ms=650){const g=gen;busy++;q=q.then(async()=>{if(g!==gen)return;const d=document.createElement('div');d.className='m b dots';d.innerHTML='<i></i><i></i><i></i>';M.appendChild(d);down();
  await wait(ms);if(g===gen){d.className='m b';d.innerHTML=html;down()}else d.remove()}).catch(e=>console.error(e)).finally(()=>{busy--});return q}
function chips(list){const g=gen;q=q.then(()=>{if(g!==gen)return;$('qr').innerHTML=list.map(c=>`<button class="chip" type="button">${esc(c)}</button>`).join('');down()})}
$('qr').onclick=e=>{const b=e.target.closest('.chip');if(b)say(b.textContent)};
const MENU=()=>S.last?['Meu resultado','O que eu faço?','Calorias por dia','Meu progresso','O que treino hoje?']:['Calcular meu IMC','Meu IMC','O que eu faço?','Como usar o site','Meu progresso','Bebi 500 ml'];
const hello=()=>{const h=new Date().getHours();return h>=5&&h<12?'Bom dia!':h>=12&&h<18?'Boa tarde!':'Boa noite!'};
function start(){gen++;q=Promise.resolve();M.innerHTML='';$('qr').innerHTML='';S.pw=null;$('in').value='';cnt();
  bot(`${hello()} Eu sou a <b>Nina</b>, assistente do Corpo em Foco.`);
  bot('Posso tirar dúvidas, calcular seu IMC e até registrar seu dia. Experimente: <b>70 kg e 1,70 m</b>, <b>hoje pesei 70,5 kg</b>, <b>bebi 500 ml</b> ou <b>caminhei 30 min</b>.',900);chips(MENU())}
const CMDS='Comandos:<br><b>/limpar</b> recomeça a conversa<br><b>/calculadora</b> abre a calculadora<br><b>/painel</b>, <b>/registrar</b>, <b>/graficos</b>, <b>/calendario</b>, <b>/metas</b> e <b>/config</b> abrem essas páginas<br><b>/dicas</b> abre as dicas<br><b>/faq</b> abre as perguntas frequentes<br><b>/sobre</b> abre a página Sobre<br><b>/tema</b> troca entre claro e escuro<br><b>/3d</b> liga ou desliga as animações<br><b>/ajuda</b> mostra esta lista';
const clean=t=>String(t||'').slice(0,500).normalize('NFC').replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤⁦-⁩﻿]/g,' ').replace(/\p{M}{3,}/gu,m=>m.slice(0,2)).replace(/\s+/g,' ').trim();
const BAD=/<[a-z!\/?]|javascript:|data:text|\bon\w+\s*=|\$\{|\{\{|https?:\/\/|www\./i;
const hits=[];function flood(){const n=Date.now();while(hits.length&&n-hits[0]>10000)hits.shift();hits.push(n);return hits.length>8}
function cnt(){const c=$('cnt'),l=$('in').value.length;c.textContent=l?l+'/240':'';c.classList.toggle('w',l>=216)}
function warn(m){const c=$('cnt');c.textContent=m;c.classList.add('w');clearTimeout(c._t);c._t=setTimeout(cnt,2500)}
function shake(el){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}

/* falas de cuidado: sempre têm prioridade */
const CRISIS=/quero morrer|me matar|suicid|tirar (a )?minha (propria )?vida|nao quero (mais )?viver|me machucar|automutil|acabar com tudo/;
const ED=/vomit|laxante|purga|parar de comer|nao comer nada|ficar sem comer|passar fome|jejum de (\d+ )?dias|anorex|bulimi|compulsao|me sinto (muito )?gord|odeio meu corpo|culpa (de|por|depois de) comer|nojo do meu corpo/;
/* peso e altura escritos no chat */
function parsePW(s){const t=s.replace(/(\d),(\d)/g,'$1.$2');let w=null,h=null,m;
  if((m=t.match(/(\d{2,3}(?:\.\d{1,2})?)\s*(?:kg|quilos?|kilos?)\b/)))w=+m[1];else if((m=t.match(/peso\s*(?:de|e|:)?\s*(\d{2,3}(?:\.\d{1,2})?)/)))w=+m[1];
  if((m=t.match(/\b([12]\.\d{1,2})\s*(?:m|metros?)?\b/)))h=+m[1]*100;else if((m=t.match(/\b(\d{3})\s*(?:cm|centimetros?)\b/)))h=+m[1];else if((m=t.match(/altura\s*(?:de|e|:)?\s*(\d{3})/)))h=+m[1];
  if(w!==null&&!(w>=10&&w<=350))w=null;if(h!==null&&!(h>=50&&h<=250))h=null;return{w,h}}
function quick(w,h){const b=w/((h/100)**2),c=cls(b),lo=18.5*(h/100)**2,hi=24.9*(h/100)**2;S.pw={w,h};
  bot(`Com <b>${fm(w,1)} kg</b> e <b>${fm(h/100,2)} m</b>, seu IMC é <b>${fm(b,1)}</b>, na faixa de <b>${catTxt(c)}</b> para adultos. A faixa de peso saudável para essa altura vai de <b>${fm(lo,1)} a ${fm(hi,1)} kg</b>.`);
  bot('Para ver calorias, água e o medidor completo, eu preencho a calculadora para você. Só falta a idade.',800);chips(['Abrir a calculadora com esses dados','O IMC é confiável?','Dicas'])}
function nav(p){if(location.hash==='#'+p)go();else location.hash='#'+p}
function toCalc(){closeChat();nav('inicio');setTimeout(()=>{if(S.pw){$('w').value=String(S.pw.w).replace('.',',');$('h').value=(S.pw.h/100).toFixed(2).replace('.',',')}$('calc').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>($('age').value?$('calcb'):$('age')).focus({preventScroll:true}),500)},cur==='home'?50:500)}
function cmd(c){const w=c.split(/\s+/)[0];
  if(/^(limpar|recomecar|reiniciar|reset)$/.test(w))return start();
  user('/'+c);
  const pg={calculadora:'inicio',inicio:'inicio',painel:'painel',registrar:'registrar',graficos:'graficos',estatisticas:'graficos',calendario:'calendario',metas:'metas',perfil:'metas',conta:'conta',login:'conta',termos:'termos',config:'config',configuracoes:'config',dicas:'dicas',faq:'faq',duvidas:'faq',sobre:'sobre',creditos:'sobre'}[w];
  if(pg){bot('Abrindo! Fecho o chat para você ver a página.');q=q.then(()=>wait(500)).then(()=>{closeChat();nav(pg)});return}
  if(w==='tema'){toggleTheme();return bot('Pronto, tema trocado.')}
  if(w==='3d'||w==='leve'){const v=w==='leve'?false:!FX.on;set3d(v);return bot(v?'Animações 3D ligadas.':'Modo leve ativado: animações 3D desligadas.')}
  bot(w==='ajuda'?CMDS:'Não conheço esse comando. '+CMDS)}
function say(txt){try{say0(txt)}catch(e){console.error(e);bot('Ops, algo deu errado aqui. Quer tentar de novo?');chips(['Limpar conversa'])}}
function say0(txt){txt=clean(txt);if(busy>=3){shake($('in'));return}if(flood()){shake($('in'));warn('Calma, vamos mais devagar.');return}
  if(!txt){shake($('in'));return}if(txt.length>240){shake($('in'));warn('Muito longo! O limite é de 240 caracteres.');return}
  if(BAD.test(txt)){shake($('in'));bot('Por segurança, não aceito códigos nem links aqui. Escreva só texto normal.');return}
  if(txt[0]==='/')return cmd(norm(txt.slice(1)).trim());
  user(txt);reply(norm(txt))}
/* ---------- Nina registra no painel (sempre com confirmação e "Desfazer") ---------- */
const NUMW={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,meia:.5};
function acao(s){const C=window.CF;if(!C||!C.S)return false;const t=s.replace(/(\d),(\d)/g,'$1.$2');
  if(S.act){const a=S.act;
    if(/^(sim|s|pode|confirmo|confirmar|isso|ok|claro|registra|registrar|sim, registrar)\b/.test(t)){S.act=null;fazAcao(a);return true}
    if(/^(nao|n|cancela|cancelar|deixa|esquece)\b/.test(t)){S.act=null;bot('Tudo bem, não registrei nada.');chips(MENU());return true}
    S.act=null}
  if(/^desfazer\b/.test(t)){if(!S.undo){bot('Não tenho nada para desfazer agora.');return true}C.S.restaura(S.undo.k,S.undo.antes);S.undo=null;bot('Pronto, desfiz o último registro.');chips(MENU());return true}
  if(/(letra|texto|fonte)s? (maior|grande|maiores)|aumenta\w* (a |o )?(letra|fonte|texto|tamanho)|nao (consigo|to conseguindo) (ler|enxergar)/.test(t)){setZoom(Math.min(2,zoomAtual()+1));bot('Pronto, aumentei o texto. Se quiser maior ainda, é só pedir de novo ou tocar no botão <b>Aa</b>, no topo.');return true}
  if(/(letra|texto|fonte)s? (menor|normal|pequen)|diminu\w* (a |o )?(letra|fonte|texto)/.test(t)){setZoom(0);bot('Pronto, o texto voltou ao tamanho normal.');return true}
  const D=C.D,k=/\bontem\b/.test(t)?D.add(D.hoje(),-1):D.hoje(),quando=k===D.hoje()?'hoje':'ontem';let m;
  if(/(pesei|estou pesando|to pesando|estou com|meu peso (hoje |agora )?(e|esta|ta)|registr\w* (o |meu )?peso|anot\w* (o |meu )?peso)/.test(t)&&(m=t.match(/(\d{2,3}(?:\.\d)?)\s*(kg|quilos?|kilos?)?/))&&!/\b\d{3}\s*cm|\d\.\d{2}\s*m\b/.test(t)){
    const v=+m[1];if(!(v>=10&&v<=350)){bot('Esse peso parece fora do normal. Pode conferir? Aceito de 10 a 350 kg.');return true}
    return pede({tipo:'peso',k,v,txt:`Registrar <b>${fm(v,1)} kg</b> como seu peso de <b>${quando}</b>?`})}
  if(/\b(bebi|tomei)\b/.test(t)&&/(ml|litro|\bl\b|copo|garrafa)/.test(t)){let ml=0;
    if((m=t.match(/(\d+(?:\.\d+)?)\s*ml/)))ml=+m[1];
    else if((m=t.match(/(\d+(?:\.\d+)?|meio|um|uma|dois)\s*(l|litros?)\b/)))ml=(m[1]==='meio'?.5:NUMW[m[1]]||+m[1])*1000;
    else if((m=t.match(/(\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito)\s*copos?/)))ml=(NUMW[m[1]]||+m[1])*250;
    else if((m=t.match(/(\d+|uma|duas|tres)\s*garrafas?/)))ml=(NUMW[m[1]]||+m[1])*500;
    else if(/\bum copo\b|\bcopo\b/.test(t))ml=250;
    ml=Math.round(ml);if(!(ml>0&&ml<=10000)){bot('Não entendi a quantidade. Tente assim: <b>bebi 500 ml</b> ou <b>bebi 2 copos</b>.');return true}
    return pede({tipo:'agua',k,v:ml,txt:`Somar <b>${fm(ml)} ml</b> de água ao dia de <b>${quando}</b>?`})}
  /* academia: "treinei peito e triceps das 7 as 8:30", "fui na academia das 18h as 19h30, costas e biceps" */
  const T=C.T,GW={peito:['peito'],costas:['costas'],ombro:['ombros'],biceps:['biceps'],triceps:['triceps'],antebraco:['antebraco'],braco:['biceps','triceps','antebraco'],abdomen:['abdomen'],abdominal:['abdomen'],abs:['abdomen'],perna:['quadriceps','posterior','gluteos','panturrilha'],quadriceps:['quadriceps'],posterior:['posterior'],gluteo:['gluteos'],panturrilha:['panturrilha'],cardio:['cardio'],superiores:['peito','costas','ombros','biceps','triceps'],inferiores:['quadriceps','posterior','gluteos','panturrilha']};
  if(/comecar (o )?treino sugerido/.test(t)){const g=S.trS||((C.T.sugestao(C.D.hoje())||{}).g);bot('Abrindo o treino com esses grupos já marcados. É só anotar os exercícios!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();C.treino(C.D.hoje(),null,g?{g,tipo:'musc'}:null)});return true}
  if(/(o que|qual|que) (eu )?(treino|devo treinar|treinar)|sugere? (um )?treino|sugestao de treino|treino de hoje\??$/.test(t)){sugTreino(/amanha/.test(t));return true}
  if(/^(meus treinos|treinos da semana|como estao (meus )?treinos|ultimo treino)/.test(t)){meusTreinos();return true}
  if(/anotar (os )?exercicios|abrir (o )?treino/.test(t)){const u=S.trU;if(!u){bot('Ainda não tenho um treino aberto. Diga, por exemplo: <b>treinei peito das 7 às 8h</b>.');return true}
    bot('Abrindo o treino para você anotar os exercícios.',400);q=q.then(()=>wait(500)).then(()=>{closeChat();C.treino(u.k,u.i)});return true}
  if(/(treinei|malhei|academia|treino de|fiz (treino|musculacao)|musculacao)/.test(t)){
    let g=[];for(const w in GW)if(new RegExp('\\b'+w+'s?\\b').test(t)&&!(w==='perna'&&/\bperna de\b/.test(t)))g.push(...GW[w]);if(/corpo (todo|inteiro)|full ?body/.test(t))g.push('peito','costas','ombros','quadriceps','posterior','abdomen');g=[...new Set(g)];
    const hr=t.match(/\bd?[ae]s?\s*(\d{1,2})(?:\s*[h:]\s*(\d{2}))?\s*h?\s*(?:as|a|ate)\s*(\d{1,2})(?:\s*[h:]\s*(\d{2}))?/);
    let ini='',fim='',min=null;if(hr&&+hr[1]<24&&+hr[3]<24){ini=String(hr[1]).padStart(2,'0')+':'+(hr[2]||'00');fim=String(hr[3]).padStart(2,'0')+':'+(hr[4]||'00')}
    else if((m=t.match(/(\d+(?:\.\d+)?)\s*(h|horas?|hr)\s*(?:e\s*)?(\d{1,2})?\s*(min|minutos?)?|(\d+)\s*(min|minutos?)\b/)))min=m[5]?+m[5]:Math.round(+m[1]*60+(m[3]?+m[3]:0));
    if(g.length||ini){const tr=T.limpaTr([{ini,fim,min,g,tipo:g.length&&g.every(x=>x==='cardio')?'cardio':'musc'}]);
      if(!tr){bot('Não entendi o horário. Tente: <b>treinei peito das 7 às 8h30</b>.');return true}const x=tr[0];
      return pede({tipo:'tr',k,t:x,txt:`Registrar treino${x.g?' de <b>'+T.gruposTxt(x.g)+'</b>':''}${x.ini&&x.fim?` das <b>${x.ini}</b> às <b>${x.fim}</b>`:''}${x.min?' ('+T.durTxt(x.min)+')':''} em <b>${quando}</b>?`})}
    if(/(treinei|malhei|fui (na|pra|para a) academia)/.test(t)&&!/\d/.test(t)){bot('Boa! Me conta o que treinou e o horário, assim: <b>treinei costas e bíceps das 18h às 19h</b>. Também dá para anotar exercícios, séries e cargas na página Registrar.');chips(['O que treino hoje?','Abrir o painel']);return true}}
  const EX={pulei:'Pular corda',caminhei:'Caminhada',corri:'Corrida',pedalei:'Bicicleta',nadei:'Natação',malhei:'Musculação',treinei:'Treino',dancei:'Dança',alonguei:'Alongamento'};
  const vb=t.match(/\b(fiz|treinei|caminhei|corri|pedalei|nadei|malhei|dancei|pratiquei|alonguei|pulei)\b/);
  if(vb&&(m=t.match(/(\d+(?:\.\d+)?)\s*(h|horas?|hr)\s*(?:e\s*)?(\d{1,2})?\s*(min|minutos?)?|(\d+)\s*(min|minutos?)\b/))){
    const min=m[5]?+m[5]:Math.round(+m[1]*60+(m[3]?+m[3]:0));if(!(min>0&&min<=1440)){bot('Não entendi o tempo. Tente: <b>caminhei 30 min</b>.');return true}
    const tipo=EX[vb[1]]||((m=t.match(/\b(caminhada|corrida|musculacao|academia|bicicleta|bike|natacao|yoga|danca|futebol|funcional|pilates)\b/))?{musculacao:'Musculação',academia:'Musculação',bike:'Bicicleta',natacao:'Natação',danca:'Dança'}[m[1]]||m[1][0].toUpperCase()+m[1].slice(1):'');
    const km=(m=t.match(/(\d+(?:\.\d+)?)\s*(km|quilometros?)\b/))?+m[1]:null;
    return pede({tipo:'ex',k,v:min,ex:tipo,km,txt:`Registrar <b>${tipo?tipo.toLowerCase()+' de ':''}${C.T.durTxt(min)}</b>${km?' ('+fm(km,km%1?1:0)+' km)':''} no dia de <b>${quando}</b>?`})}
  if(/(peso|pesei|pesava).*(cada ano|por ano|ano a ano|ano passado|anos? anterior|outros anos)|(compar|evolu)\w* (do |meu )?peso|quanto (eu )?pesava/.test(t)){pesoAno();return true}
  if(/meu progresso|como estou|como (eu )?(to|estou) indo|resumo|minha semana|meus dados|meu painel/.test(t)){progresso();return true}
  if(/quanto falta|minha meta|meta de peso/.test(t)){metaPeso();return true}
  return false}
function pesoAno(){const C=window.CF,L=C.pesoAnos?C.pesoAnos():[];
  if(!L.length){bot('Você ainda não registrou nenhum peso. Diga <b>hoje pesei 70 kg</b> e, a cada ano, eu comparo para você.');return}
  const y=+C.D.hoje().slice(0,4),u=L.slice(-6);
  bot('Seu peso médio de cada ano:<ul class="nina-l">'+u.map((a,i)=>{const ant=i?u[i-1]:L[L.length-u.length-1],d=ant?a.med-ant.med:null;return`<li><b>${a.y}</b>: ${fm(a.med,1)} kg${d==null||Math.abs(d)<.05?'':` (${d>0?'+':'−'}${fm(Math.abs(d),1)} kg)`}</li>`}).join('')+'</ul>'+(L.length>6?`Mostrei os últimos 6 anos de ${L.length}. `:'')+(L.some(a=>a.y===y)?'':`Ainda falta um peso de ${y}. `)+'A tabela completa está em <b>Gráficos</b>.',800);
  chips(['Ver gráficos','Meu progresso'])}
function pede(a){S.act=a;bot(a.txt);chips(['Sim, registrar','Não']);return true}
function fazAcao(a){const C=window.CF,dia={...(C.S.dia(a.k)||{})};
  if(a.tipo==='peso')dia.peso=a.v;else if(a.tipo==='agua')dia.agua=(dia.agua||0)+a.v;
  else{const t=a.tipo==='tr'?a.t:{min:a.v,nome:a.ex,km:a.km,tipo:C.T.tipoDe(a.ex)};dia.tr=[...(dia.tr||[]),t]}
  const r=C.S.setDia(a.k,dia);S.undo={k:a.k,antes:r.antes};
  const d=C.S.dia(a.k)||{},meta=C.S.metaAgua();
  bot(a.tipo==='peso'?`Pronto! Peso de <b>${fm(a.v,1)} kg</b> registrado.`+(C.S.d.perfil.altura?` Seu IMC fica em <b>${fm(C.S.imc(a.v),1)}</b>.`:'')
    :a.tipo==='agua'?`Anotado! Você está com <b>${fm(d.agua)} ml</b> no dia, ${Math.round(d.agua/meta*100)}% da meta de ${fm(meta)} ml.`
    :a.tipo==='tr'?`Treino salvo! São <b>${(d.tr||[]).length}</b> ${(d.tr||[]).length===1?'treino':'treinos'} no dia. Quer anotar os exercícios, séries e cargas?`
    :`Boa! São <b>${d.ex} min</b> de exercício no dia.`);
  if(a.tipo==='tr'){const tr=d.tr||[];S.trU={k:a.k,i:tr.findIndex(x=>JSON.stringify(x)===JSON.stringify(a.t))};if(S.trU.i<0)S.trU.i=tr.length-1;chips(['Anotar exercícios','Desfazer','O que treino amanhã?']);return}
  chips(['Desfazer','Meu progresso','Abrir o painel'])}
function sugTreino(am){const C=window.CF,s=C.T.sugestao(am?C.D.add(C.D.hoje(),1):C.D.hoje());
  if(!s){bot('Ainda não conheço seus treinos. Registre o primeiro (por exemplo: <b>treinei peito e tríceps das 7 às 8h</b>) e eu passo a sugerir o próximo, respeitando o descanso de cada músculo.');chips(['Abrir o painel']);return}
  if(s.descansar){bot('Você treinou todos os grupos nos últimos 2 dias. Hoje vale um <b>cardio leve, alongamento ou descanso</b>: o músculo cresce na recuperação.');chips(['Meus treinos','Abrir o painel']);return}
  const u=C.T.ultimoCom(s.g);
  bot(`Sugiro <b>${s.n}</b>: ${s.dias!=null?`faz <b>${s.dias} dias</b> que você não treina esses músculos`:'você ainda não registrou esse treino'}.`+(u&&u.t.it?` Da última vez (${C.D.dm(u.k)}) você fez: ${u.t.it.slice(0,5).map(x=>esc(x.n)+(x.kg!=null?' '+C.T.fmtKg(x.kg)+' kg':'')).join(', ')}${u.t.it.length>5?'…':''}.`:''));
  S.trS=s.g;chips(am?['Meus treinos','Abrir o painel']:['Começar treino sugerido','Meus treinos'])}
function meusTreinos(){const C=window.CF,D=C.D,T=C.T,h=D.hoje(),l=C.S.entre(D.semIni(h),h),n=l.reduce((a,r)=>a+(r.tr?r.tr.length:0),0),mt=C.S.d.metas.trSemana;
  let u=null;const ks=C.S.chaves();for(let i=ks.length-1;i>=0&&!u;i--){const tr=C.S.dia(ks[i]).tr;if(tr)u={k:ks[i],t:tr[tr.length-1]}}
  if(!u){bot('Você ainda não registrou treinos. Diga <b>treinei pernas das 18h às 19h</b> ou abra Registrar para anotar exercícios e cargas.');return}
  const g=[...new Set(l.flatMap(r=>(r.tr||[]).flatMap(t=>t.g||[])))];
  bot(`Nesta semana: <b>${n} ${n===1?'treino':'treinos'}</b>${mt?' de '+mt+' da meta':''}${g.length?', trabalhando '+T.gruposTxt(g).toLowerCase().split(' + ').join(', ').replace(/, ([^,]*)$/,' e $1'):''}. Último treino: <b>${esc(T.titulo(u.t))}</b> (${D.rel(u.k)}${u.t.ini?', '+T.horaTxt(u.t):''}).`);
  chips(['O que treino hoje?','Ver gráficos'])}
function progresso(){const C=window.CF,D=C.D,h=D.hoje(),ks=C.S.chaves();
  if(!ks.length){bot('Você ainda não tem registros. Que tal começar? Diga <b>hoje pesei 70 kg</b> ou abra a página Registrar.');chips(['Abrir o painel','Calcular meu IMC']);return}
  const p=C.S.ultimo('peso'),p7=p&&C.S.ultimo('peso',D.add(p.k,-7)),hj=C.S.dia(h)||{},meta=C.S.metaAgua();
  const sem=C.S.entre(D.semIni(h),h).reduce((a,r)=>a+(r.ex||0),0),msE=C.S.d.metas.exSemana;
  let txt='';if(p)txt+=`Seu último peso é <b>${fm(p.v,1)} kg</b> (${D.rel(p.k)})`+(p7&&p7.k!==p.k?`, ${p.v-p7.v<0?'menos':'mais'} ${fm(Math.abs(p.v-p7.v),1)} kg em relação a ${D.dm(p7.k)}`:'')+'. ';
  txt+=`Hoje você bebeu <b>${fm(hj.agua||0)} ml</b> de ${fm(meta)} ml. Nesta semana são <b>${sem} min</b> de exercício`+(msE?` de ${msE} min da meta`:'')+'.';
  bot(txt);chips(['Abrir o painel','Ver gráficos','Bebi 500 ml'])}
function metaPeso(){const C=window.CF,mp=C.S.d.metas.peso,p=C.S.ultimo('peso');
  if(!mp){bot('Você ainda não definiu um peso desejado. Dá para fazer isso na página Metas, com calma e, se possível, com orientação de um profissional.');chips(['Abrir metas']);return}
  if(!p){bot(`Sua meta é <b>${fm(mp,1)} kg</b>. Registre seu peso para eu acompanhar.`);return}
  const f=p.v-mp;bot(Math.abs(f)<.05?`Você está na sua meta de <b>${fm(mp,1)} kg</b>. Parabéns pelo cuidado!`:`Faltam <b>${fm(Math.abs(f),1)} kg</b> para a meta de ${fm(mp,1)} kg (último peso: ${fm(p.v,1)} kg). Sem pressa: constância vale mais que velocidade.`)}
let m2=null;
const catTxt=c=>c[1].toLowerCase().replace(/grau (i+)$/,(x,g)=>'grau '+g.toUpperCase());
/* IMC a partir do perfil (altura) e do último peso registrado, quando a calculadora não foi usada */
function doPerfil(){const C=window.CF;if(!C||!C.S)return null;const p=C.S.d.perfil,u=C.S.corpo('peso');if(!p.altura||!u)return null;
  const a=C.S.idade();return compute({a:a!=null?a:30,h:p.altura,w:u.v,sex:p.sexo,dias:p.diasEx,act:p.atividade,actL:C.S.ATV.nome(p.diasEx)+' ('+C.S.ATV.texto(p.diasEx).toLowerCase()+')',meals:C.S.d.metas.refeicoes||3})}
/* ajuda sobre o próprio site: onde fica cada coisa, em palavras simples */
const SITE=[
 [/nao (sei|entendi|entendo|consigo) (como )?(usar|mexer|usa|mexe|funciona|o site|nada)|(me )?(ensina|explica) (a )?(usar|o site)|(to|estou|tou) perdid|primeira vez|por onde (eu )?comec|como (eu )?comec|tutorial|passo a passo|socorro|^ajuda$|nao sei o que fazer/,'Sem problema, é fácil! O principal:<ul class="nina-l"><li><b>Início</b>: digite peso, altura e idade para ver seu <b>IMC</b> e o que fazer.</li><li><b>Registrar</b>: anote seu <b>peso</b> do dia e os treinos. Toque em <b>Salvar o dia</b>.</li><li><b>Painel</b>: resumo de hoje (peso, água e treinos da semana).</li><li><b>Gráficos</b> e <b>Calendário</b>: veja sua evolução.</li><li><b>Metas</b>: seu peso desejado e quantos dias treina.</li><li><b>Mais</b> (as três linhas): conta, dicas, dúvidas e configurações.</li></ul>Dica: você pode me falar direto, como <b>hoje pesei 80 kg</b> ou <b>bebi 2 copos</b>, que eu anoto. O botão <b>Aa</b>, no topo, aumenta a letra.',['Calcular meu IMC','Como registro?','Criar conta']],
 [/(como|onde) (eu )?(uso|usar|funciona)|o que (o site|da pra|dá pra|posso) fazer|como funciona o site|para que serve|me explica o site|tour/,'O Corpo em Foco tem: <b>Início</b> (calculadora de IMC), <b>Painel</b> (resumo do dia), <b>Registrar</b> (peso, água, treinos e como você se sentiu), <b>Gráficos</b>, <b>Calendário</b> e <b>Metas</b>. No botão <b>Mais</b> ficam dicas, perguntas, sua conta e as configurações. E eu estou sempre aqui no canto!',['Calcular meu IMC','Como registro?','Criar conta']],
 [/como (eu )?registr|como anot|onde (eu )?registr|como (salvo|salvar) (o )?(meu )?(dia|peso)/,'Toque em <b>Registrar</b>, escolha o dia e preencha só o que quiser: peso, água, treinos, refeições e uma observação. Depois toque em <b>Salvar o dia</b>. Ou me diga aqui mesmo: <b>hoje pesei 70 kg</b>, <b>bebi 2 copos</b>, <b>caminhei 30 min</b>.',['Abrir o painel']],
 [/(onde|como) (vejo|ver|acho) (os |meus )?(graficos|evolucao)|grafico/,'Os gráficos ficam em <b>Gráficos</b>, no menu. Escolha o período (de 7 dias até "Tudo") e toque nos pontos para ver os valores.',['Ver gráficos']],
 [/calendario/,'No <b>Calendário</b> cada dia ganha uma cor conforme o que você registrou. Toque num dia para ver, editar ou apagar. Dá para ver o mês ou o ano inteiro.',[]],
 [/demonstra|dados de exemplo|exemplo de dados|testar o site/,'Em <b>Configurações</b>, na parte <b>Demonstração</b>, você escolhe ver o site com 1 mês até 30 anos de dados inventados. Eles não vão para a sua conta, e os seus registros voltam quando você toca em <b>Sair da demonstração</b>.',['Abrir configurações']],
 [/(letra|texto|fonte).*(tamanho|grande|pequen)|tema|modo escuro|modo claro|aparencia/,'No botão <b>Aa</b>, no topo, você escolhe o tamanho do texto (Normal, Grande ou Maior), o tema (escuro, claro ou automático) e liga ou desliga as animações. Também posso fazer: diga <b>aumentar a letra</b>.',[]],
 [/(mudar|trocar|alterar) (meu |o )?(sexo|nascimento|data de nascimento|idade)/,'Sexo e data de nascimento ficam em <b>Minha conta</b>, em <b>Perfil da conta</b>. Para evitar mudanças toda hora, eles só podem mudar <b>uma vez por dia</b>. Sem conta, é na página <b>Metas e perfil</b>.',['Minha conta']],
 [/(mudar|trocar|alterar) (minha |a )?(altura|atividade|meta|nome)|atividade fisica|dias de exercicio/,'Em <b>Metas e perfil</b> você muda nome, altura, quantos dias por semana faz exercício e as metas de peso, água e treino. É só tocar e salvar.',['Abrir metas']],
 [/apagar (tudo|meus dados|os dados)|excluir (meus )?dados|zerar/,'Em <b>Configurações</b>, no fim da página, tem <b>Apagar todos os meus dados</b>. Com conta, apaga também na conta, em todos os aparelhos. Para apagar só um dia, abra o dia no <b>Calendário</b> ou em <b>Registrar</b>.',[]],
 [/(excluir|apagar|deletar) (a |minha )?conta/,'Em <b>Minha conta</b>, no fim, tem <b>Excluir minha conta</b>. Ela apaga a conta e todos os registros, em todos os aparelhos. Não dá para desfazer.',['Minha conta']],
 [/(sair|deslogar) (da )?conta|como (eu )?saio/,'Em <b>Minha conta</b>, toque em <b>Sair da conta</b>. Seus registros continuam salvos na conta para quando você entrar de novo.',['Minha conta']],
 [/(criar|fazer|abrir) (uma )?conta|cadastr|como (eu )?entro|fazer login|logar/,'Toque em <b>Entrar</b>, no topo, e depois em <b>Criar conta</b>. Precisa de e-mail, uma senha com 6 caracteres ou mais (letra, número e um especial, como <b>Maria@1975</b>), sexo e data de nascimento. É grátis, e seus registros ficam salvos em qualquer aparelho.',['Criar conta']],
 [/menor de idade|menores|crianca|adolescente|tenho (1[0-7]|[5-9]) anos|responsabil|termos/,'O Corpo em Foco é só informativo e não substitui médico nem profissional de educação física. <b>Menores de 18 anos</b> devem usar o site e treinar apenas com autorização e acompanhamento dos pais ou responsáveis. Os detalhes estão nos <b>Termos de uso</b>, no rodapé.',['Abrir termos']],
 [/sem internet|offline|internet caiu/,'Pode usar sem internet! O que você registrar fica guardado no aparelho e vai para a conta sozinho quando a internet voltar.',[]],
 [/meta de agua|quanta agua (eu )?(tenho|preciso)/,'A meta de água usa 35 ml por kg do seu último peso. Você pode trocar em <b>Metas e perfil</b>.',['Abrir metas']]];
function reply(s){
  if(CRISIS.test(s)){bot('Sinto muito que você esteja passando por isso. Você não precisa passar por esse momento sem apoio. O <b>CVV</b> atende 24 horas, de graça, pelo telefone <b>188</b> ou pelo chat em cvv.org.br. Se estiver em perigo agora, ligue <b>192</b> (SAMU) ou vá a um pronto-socorro.',700);return}
  if(ED.test(s)){bot('Obrigada por compartilhar isso comigo. Sentimentos difíceis com a comida e com o corpo são mais comuns do que parece, e existe ajuda de verdade. Um <b>psicólogo</b>, <b>nutricionista</b> ou <b>médico</b> pode te acompanhar com cuidado e sem julgamento.',700);bot('Se a angústia ficar muito forte, o <b>CVV</b> atende 24 horas pelo <b>188</b>. Você merece cuidado, não cobrança.',900);return}
  if(/limpar conversa|recomec/.test(s))return start();
  if(acao(s))return;
  if(/abrir a calculadora|calculadora com esses|ver resultado completo|abrir calculadora/.test(s)){bot('Vamos lá! Abrindo a calculadora.',400);q=q.then(()=>wait(400)).then(toCalc);return}
  const pw=parsePW(s);
  if(pw.w&&pw.h)return quick(pw.w,pw.h);
  if(pw.w||pw.h){if(pw.w)S.pw={w:pw.w,h:S.pw&&S.pw.h};else S.pw={w:S.pw&&S.pw.w,h:pw.h};
    if(S.pw.w&&S.pw.h)return quick(S.pw.w,S.pw.h);
    return bot(pw.w?'Anotei o peso. E qual é a sua altura? Pode ser tipo <b>1,70 m</b> ou <b>170 cm</b>.':'Anotei a altura. E qual é o seu peso? Tipo <b>70 kg</b>.')}
  if(/calcular (meu )?imc|calcula|quero calcular/.test(s)){bot('Claro! Me diga peso e altura, por exemplo <b>70 kg e 1,70 m</b>. Ou use a calculadora completa, que também mostra calorias e água.');return chips(['Abrir a calculadora','O que é IMC?'])}
  /* sem calculadora aberta: usa o perfil e o último peso registrado */
  const r=S.last||doPerfil();
  if(/(o que|como) (eu )?(fa[cz]o|devo fazer|preciso fazer|posso fazer)|o que fazer|como (emagrec|perder peso|engordar|ganhar peso)|estou (acima|abaixo|gord|magr)|to (acima|abaixo|gord|magr)/.test(s)&&!/registr|site|conta|senha|planilha|demonstra/.test(s)){
    if(!r){bot('Para eu te dizer o que fazer, preciso do seu peso e da sua altura. Escreva, por exemplo: <b>70 kg e 1,70 m</b>.');return chips(['Calcular meu IMC'])}
    bot(`Com IMC <b>${fm(r.b,1)}</b> (${r.adult?catTxt(r.c):'menor de 18 anos'}), minhas sugestões são:<ul class="nina-l">${conselho(r).map(x=>`<li>${x}</li>`).join('')}</ul>`,900);return chips(['Calorias por dia','Água por dia','O que treino hoje?'])}
  if((m2=s.replace(/(\d),(\d)/g,'$1.$2').match(/\bimc\b[^\d]{0,18}?(\d{1,2}(?:\.\d{1,2})?)(?!\s*(kg|cm|m\b|quilo))/))){const b=+m2[1];
    if(!(b>=8&&b<=80)){bot('Esse valor de IMC parece fora do normal. Ele costuma ficar entre 15 e 45.');return}
    const c=cls(b),dica=b<18.5?'está <b>abaixo</b> da faixa saudável. Vale ganhar peso com refeições nutritivas e falar com um médico ou nutricionista.':b<25?'está <b>dentro</b> da faixa saudável. É só manter os bons hábitos!':b<30?'está um pouco <b>acima</b> da faixa saudável. Caminhar todo dia e comer mais legumes e menos doces já ajuda bastante.':'está <b>bem acima</b> da faixa saudável. O ideal é procurar um médico para um check-up e um nutricionista para te ajudar.';
    return bot(`IMC de <b>${fm(b,1)}</b> é <b>${catTxt(c)}</b> para adultos: ${dica}`)}
  if(r&&!S.last&&/meu imc|meu peso (ideal|saudavel)|quanto (eu )?devo pesar|peso certo|peso ideal|minhas calorias|quantas calorias|quanta agua (eu )?devo/.test(s)){
    if(/caloria/.test(s))return bot(`Pelo seu perfil, você gasta cerca de <b>${fm(r.get)} kcal</b> por dia para manter o peso (${fm(r.tmb)} kcal só com o corpo parado). São estimativas.`);
    if(/agua/.test(s))return bot(`Para o seu peso, cerca de <b>${fm(r.agua,1)} litros</b> de água por dia.`);
    return bot(`Pelo seu último peso (<b>${fm(r.w,1)} kg</b>) e altura (<b>${fm(r.h/100,2)} m</b>), seu IMC é <b>${fm(r.b,1)}</b>, ${r.adult?'na faixa de <b>'+catTxt(r.c)+'</b>':'mas abaixo de 18 anos ele é avaliado pelo pediatra'}. ${r.adult?`O peso saudável para a sua altura vai de <b>${fm(r.lo,1)} a ${fm(r.hi,1)} kg</b>.`:''}`),chips(['O que eu faço?','Calorias por dia'])}
  if(/meu imc|quanto (eu )?devo pesar|peso ideal/.test(s)&&!r){bot('Me diga seu peso e sua altura, por exemplo <b>70 kg e 1,70 m</b>, que eu calculo. Se salvar a altura em <b>Metas e perfil</b>, eu passo a lembrar dela.');return chips(['Abrir a calculadora'])}
  if(r&&S.last){
    if(/meu resultado|meu imc|o que deu|explica/.test(s))return bot(r.adult?`Seu IMC é <b>${fm(r.b,1)}</b>, na faixa de <b>${catTxt(r.c)}</b>. ${mainMsg(r)[1]}`:`Seu IMC é <b>${fm(r.b,1)}</b>. ${mainMsg(r)[1]}`);
    if(r.adult&&/faixa|peso ideal|peso saudavel|quanto (eu )?devo pesar|peso certo/.test(s))return bot(`Para a sua altura, a faixa de peso saudável vai de <b>${fm(r.lo,1)} a ${fm(r.hi,1)} kg</b>. Ela corresponde a um IMC entre 18,5 e 24,9.`);
    if(r.adult&&/caloria|gasto|metabolismo|basal|tmb|kcal/.test(s))return bot(`Seu metabolismo basal estimado é de <b>${fm(r.tmb)} kcal</b> por dia. Com atividade ${r.actL.split(' (')[0].toLowerCase()}, o gasto para manter o peso fica perto de <b>${fm(r.get)} kcal</b>, cerca de ${fm(r.perMeal)} kcal por refeição. São estimativas, não metas.`);
    if(r.adult&&/agua|hidrat|beber|litro/.test(s))return bot(`Uma boa referência para você é cerca de <b>${fm(r.agua,1)} litros</b> de água por dia. Em dias quentes ou com treino, um pouco mais.`);
    if(/refei/.test(s))return bot(mealMsg(r))}
  if(/abrir o painel|ver painel/.test(s)){bot('Abrindo o painel!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('painel')});return}
  if(/ver graficos|abrir graficos/.test(s)){bot('Abrindo os gráficos!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('graficos')});return}
  if(/minha conta|^criar conta$|^entrar$/.test(s)){bot('Abrindo sua conta!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav(/criar/.test(s)?'conta?modo=criar':'conta')});return}
  if(/abrir termos/.test(s)){bot('Abrindo os termos!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('termos')});return}
  if(/abrir configurac/.test(s)){bot('Abrindo as configurações!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('config')});return}
  if(/abrir metas/.test(s)){bot('Abrindo as metas!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('metas')});return}
  if(/\bdicas?\b/.test(s)){bot('Abrindo as dicas! Toque nos cartões para virar.',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('dicas')});return}
  for(const[re,t,c]of SITE)if(re.test(s)){bot(t);if(c&&c.length)chips(c);return}
  for(const f of FAQ)if(f[2].test(s))return bot(f[1]);
  if(/\bfaq\b|perguntas frequentes|duvidas/.test(s)){bot('Abrindo as perguntas frequentes!',400);q=q.then(()=>wait(500)).then(()=>{closeChat();nav('faq')});return}
  if(/sono|dormir|dorm/.test(s))return bot('Dormir bem ajuda a regular a fome e a saciedade. A referência para adultos é de <b>7 a 9 horas por noite</b>, em horários parecidos todos os dias.');
  if(/exercicio|treino|academia|caminhada|atividade/.test(s))return bot('Para adultos, a referência é de <b>150 minutos por semana</b> de atividade moderada, como caminhada rápida, mais treino de força duas vezes por semana. Comece no seu ritmo e aumente aos poucos.');
  if(/quem (te )?(criou|fez)|criador|credito|autor|\bclaude\b|anthropic|\bias\b/.test(s))return bot('O Corpo em Foco foi criado por <b>Pablo Santos</b>, com a ajuda do <b>Claude</b> (da Anthropic) e de outras IAs. Veja os créditos na página Sobre.');
  if(/obrigad|valeu|legal|top|show|incrivel|ajudou/.test(s))return bot('Por nada! Fico feliz em ajudar. Se quiser, pergunte mais alguma coisa.');
  if(/^(oi+|ola|opa|e ai|eai|hey|bom dia|boa tarde|boa noite|salve)\b/.test(s))return bot(`${hello()} Em que posso ajudar?`),chips(MENU());
  if(/quem e voce|quem e a nina|voce e/.test(s))return bot('Sou a Nina, uma assistente simples que mora neste site. Não sou médica nem nutricionista, mas explico os números e te ajudo a encontrar informação confiável.');
  if(/ajuda|comando/.test(s))return bot(CMDS);
  bot('Ainda não sei responder isso. Tente com outras palavras, por exemplo: <b>meu IMC</b>, <b>o que eu faço?</b>, <b>como registro?</b> ou <b>bebi 500 ml</b>. Ou toque num destes assuntos:');chips(MENU())}

/* ---------- janela do chat ---------- */
const modal=$('modal'),fab=$('fab');let lastFocus=null;
function openChat(){if(!modal.hidden)return;lastFocus=document.activeElement;modal.hidden=false;document.body.classList.add('lock');
  requestAnimationFrame(()=>requestAnimationFrame(()=>modal.classList.add('open')));if(!started){started=true;start()}down();
  if(matchMedia('(pointer:fine)').matches)setTimeout(()=>$('in').focus({preventScroll:true}),350)}
function closeChat(){if(modal.hidden)return;modal.classList.remove('open');document.body.classList.remove('lock');modal.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
fab.onclick=openChat;
modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeChat()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeChat()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(b){e.preventDefault();openChat()}});
let lastClr=0;$('clr').onclick=()=>{const n=Date.now();if(n-lastClr<600)return;lastClr=n;start()};
$('in').oninput=cnt;
$('send').onclick=()=>{const i=$('in'),v=i.value;i.value='';say(v);cnt()};
$('in').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('send').click()}};

/* ---------- controles ---------- */
/* tema: 'dark', 'light' ou 'system' (segue o aparelho) */
const sysDark=matchMedia('(prefers-color-scheme: dark)');
function setTema(m){store.set('cf-theme',m);const t=m==='system'?(sysDark.matches?'dark':'light'):m;document.documentElement.dataset.theme=t;
  document.querySelector('meta[name=theme-color]').content=t==='light'?'#f4f8f6':'#050b0a';FX.redraw();document.dispatchEvent(new CustomEvent('cf:tema'))}
const temaAtual=()=>{const m=store.get('cf-theme');return m==='light'||m==='system'?m:'dark'};
sysDark.addEventListener&&sysDark.addEventListener('change',()=>{if(temaAtual()==='system')setTema('system')});
function toggleTheme(){setTema(document.documentElement.dataset.theme==='light'?'dark':'light')}
/* tamanho do texto (pensado para quem enxerga menos): 0 normal, 1 grande, 2 muito grande */
const ZN=['normal','grande','muito grande'];
function zoomAtual(){const h=document.documentElement.classList;return h.contains('z2')?2:h.contains('z1')?1:0}
function apSeg(id,v){$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))))}
function setZoom(n){n=[0,1,2].includes(n)?n:0;const h=document.documentElement.classList;h.remove('z1','z2');if(n)h.add('z'+n);store.set('cf-zoom',String(n));
  apSeg('apZoom',n);document.dispatchEvent(new CustomEvent('cf:zoom'));dispatchEvent(new Event('resize'))}
setZoom(zoomAtual());
function set3d(v){FX.set(v);document.dispatchEvent(new CustomEvent('cf:3d'));$('fx3d').checked=FX.on}
/* botão "Aa": tamanho do texto, tema e animações num lugar só (o topo fica limpo) */
const ap=$('ap'),apB=$('apB');
function apOpen(v){ap.hidden=!v;apB.setAttribute('aria-expanded',String(v));if(v){apSeg('apZoom',zoomAtual());apSeg('apTema',temaAtual());$('fx3d').checked=FX.on}}
apB.onclick=e=>{e.stopPropagation();apOpen(ap.hidden)};
document.addEventListener('click',e=>{if(!ap.hidden&&!e.target.closest('.ap-w'))apOpen(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ap.hidden){apOpen(false);apB.focus()}});
$('apZoom').onclick=e=>{const b=e.target.closest('button');if(b)setZoom(+b.dataset.v)};
$('apTema').onclick=e=>{const b=e.target.closest('button');if(b){setTema(b.dataset.v);apSeg('apTema',b.dataset.v)}};
$('fx3d').onchange=()=>set3d($('fx3d').checked);
document.addEventListener('cf:tema',()=>apSeg('apTema',temaAtual()));

/* ---------- páginas com transição 3D ---------- */
const pill=$('pill'),mn=$('main'),navEl=$('nav');let cur=null,navT=0;
const ROUTES={'':'home','#':'home','#inicio':'home','#calculadora':'home','#painel':'painel','#registrar':'registrar','#registro':'registrar','#graficos':'graficos','#estatisticas':'graficos','#calendario':'calendario','#metas':'metas','#perfil':'metas','#conta':'conta','#termos':'termos','#termos-de-uso':'termos','#entrar':'conta','#login':'conta','#criar-conta':'conta','#esqueci-senha':'conta','#config':'config','#configuracoes':'config','#dicas':'dicas','#faq':'faq','#perguntas':'faq','#sobre':'sobre'};
const route=()=>ROUTES[location.hash.split('?')[0]]||'home';
/* atalhos com parâmetros: #esqueci-senha vira #conta?modo=esqueci */
const APELIDOS={'#criar-conta':'#conta?modo=criar','#esqueci-senha':'#conta?modo=esqueci','#entrar':'#conta','#login':'#conta'};
if(APELIDOS[location.hash])history.replaceState(null,'',location.pathname+location.search+APELIDOS[location.hash]);
function pillTo(n){let alvo=null;navEl.querySelectorAll('a').forEach(a=>{const on=a.dataset.p===n&&a.offsetWidth>0;a.classList.toggle('on',on);if(on){a.setAttribute('aria-current','page');alvo=a}else a.removeAttribute('aria-current')});
  const more=$('more');more.classList.toggle('on',!alvo);if(!alvo)alvo=more;
  $('menu').querySelectorAll('a').forEach(a=>a.classList.toggle('on',ROUTES[a.getAttribute('href')]===n));
  const cb=$('contaB');if(cb)cb.classList.toggle('on',n==='conta');
  pill.style.left=alvo.offsetLeft+'px';pill.style.width=alvo.offsetWidth+'px'}
/* menu "Mais" */
const menu=$('menu');
function menuOpen(v){menu.hidden=!v;$('more').setAttribute('aria-expanded',String(v))}
$('more').onclick=e=>{e.stopPropagation();menuOpen(menu.hidden)};
document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('#menu'))menuOpen(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){menuOpen(false);$('more').focus()}});
function show(n){const pg=$('p-'+n);document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===pg));cur=n;pillTo(n);document.title=pg.dataset.title;scrollTo({top:0,behavior:'instant'});document.dispatchEvent(new CustomEvent('cf:page',{detail:n}));FX.observe(pg)}
function go(){if(APELIDOS[location.hash]){location.replace(APELIDOS[location.hash]);return}
  const n=route();if(n===cur){if(n==='conta')document.dispatchEvent(new CustomEvent('cf:page',{detail:n}));scrollTo({top:0,behavior:'smooth'});return}pillTo(n);clearTimeout(navT);
  if(!FX.on||cur===null){show(n);return}
  mn.classList.add('leave');navT=setTimeout(()=>{mn.classList.remove('leave');mn.classList.add('enter');show(n);void mn.offsetWidth;mn.classList.remove('enter')},300)}
addEventListener('hashchange',()=>{menuOpen(false);go()});addEventListener('resize',()=>pillTo(cur));
document.fonts&&document.fonts.ready.then(()=>pillTo(cur));
addEventListener('error',e=>console.error(e.error||e));
$('yr').textContent=new Date().getFullYear();
set3d(FX.on);go();
