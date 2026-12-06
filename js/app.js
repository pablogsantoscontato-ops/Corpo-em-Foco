(function(){
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function go(n){document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("on",v.id==="v-"+n)});document.querySelectorAll(".tab").forEach(function(t){t.classList.toggle("on",t.getAttribute("data-go")===n)});window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){go(b.getAttribute("data-go"))})});
$("theme").addEventListener("click",function(){var d=document.documentElement,c=d.getAttribute("data-theme");var dark=c?c==="dark":matchMedia("(prefers-color-scheme:dark)").matches;d.setAttribute("data-theme",dark?"light":"dark")});
$("start").onclick=function(){$("calc").scrollIntoView({behavior:"smooth"});$("age").focus({preventScroll:true})};
var dv=[22.4,18.9,26.1,24.0],di=0;setInterval(function(){di=(di+1)%dv.length;$("demo").textContent=String(dv[di]).replace(".",",")},2200);
/* calculadora */
var sex="f",meals=3,last=null;
document.querySelectorAll("#sex button").forEach(function(b){b.onclick=function(){sex=b.getAttribute("data-v");document.querySelectorAll("#sex button").forEach(function(x){x.classList.toggle("on",x===b)})}});
for(var i=1;i<=8;i++){(function(n){var b=el("button","",n===8?"8+":String(n));b.type="button";if(n===meals)b.classList.add("on");b.setAttribute("aria-label",n+" refeições");b.onclick=function(){meals=n;document.querySelectorAll("#meals button").forEach(function(x){x.classList.toggle("on",x===b)})};$("meals").appendChild(b)})(i)}
var fm=function(n,d){return n.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})};
var CL=[[18.5,"Abaixo do peso","#3b82f6"],[25,"Peso normal","#12b886"],[30,"Sobrepeso","#f5a623"],[35,"Obesidade grau I","#ff7a3d"],[40,"Obesidade grau II","#e5484d"],[99,"Obesidade grau III","#b3263a"]];
function cls(b){for(var i=0;i<CL.length;i++)if(b<CL[i][0])return CL[i]}
function gauge(b){
 var ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg");s.setAttribute("viewBox","0 0 300 175");s.setAttribute("class","gauge");s.setAttribute("role","img");s.setAttribute("aria-label","Medidor de IMC");
 var cuts=[10,18.5,25,30,35,40],cols=["#3b82f6","#12b886","#f5a623","#ff7a3d","#e5484d"];
 function pt(v,r){var a=Math.PI*(1-(v-10)/30);return[150+r*Math.cos(a),150-r*Math.sin(a)]}
 for(var i=0;i<5;i++){var p1=pt(cuts[i],120),p2=pt(cuts[i+1],120),p=document.createElementNS(ns,"path");p.setAttribute("d","M"+p1[0]+" "+p1[1]+" A120 120 0 0 1 "+p2[0]+" "+p2[1]);p.setAttribute("stroke",cols[i]);p.setAttribute("stroke-width","22");p.setAttribute("fill","none");s.appendChild(p)}
 var g=document.createElementNS(ns,"g");g.setAttribute("class","needle");g.innerHTML='<polygon points="146,150 154,150 150,44" fill="currentColor"/><circle cx="150" cy="150" r="9" fill="currentColor"/>';s.appendChild(g);
 var cl=Math.max(10,Math.min(40,b));setTimeout(function(){g.style.transform="rotate("+(((cl-10)/30)*180-90)+"deg)"},60);return s}
function count(node,to,d){var t0=null;function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1200);node.textContent=fm(to*(1-Math.pow(1-p,3)),d);if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
function calc(){
 var a=+$("age").value,h=+$("h").value,w=+$("w").value,out=$("out");out.innerHTML="";
 if(!(a>=5&&a<=100&&h>=100&&h<=250&&w>=20&&w<=300)){var e=el("div","warn pop","Confira os dados: idade de 5 a 100 anos, altura de 100 a 250 cm e peso de 20 a 300 kg.");out.appendChild(e);return}
 var hm=h/100,b=w/(hm*hm),c=cls(b);
 var box=el("div","card pop"),r=el("div","res"),L=el("div"),R=el("div");
 L.appendChild(gauge(b));
 var big=el("div","big","0");R.appendChild(el("small","","Seu IMC"));R.appendChild(big);count(big,b,1);
 var tg=el("span","tag",c[1]);tg.style.background=c[2];R.appendChild(tg);
 r.appendChild(L);r.appendChild(R);box.appendChild(r);
 var lo=18.5*hm*hm,hi=24.9*hm*hm,tmb=10*w+6.25*h-5*a+(sex==="m"?5:-161),get=tmb*(+$("act").value),agua=w*0.035;
 var st=el("div","stats"),it=[["Faixa de peso saudável",fm(lo,1)+" a "+fm(hi,1)+" kg"],["Metabolismo basal (estimado)",fm(tmb,0)+" kcal/dia"],["Gasto diário para manter o peso",fm(get,0)+" kcal"],["Água por dia (referência)",fm(agua,1)+" litros"]];
 it.forEach(function(x,i){var d=el("div");d.style.animationDelay=i*120+"ms";d.appendChild(el("span","",x[0]));d.appendChild(el("strong","",x[1]));st.appendChild(d)});box.appendChild(st);
 var msg;
 if(a<18)msg="Para menores de 18 anos o IMC deve ser avaliado em curvas de crescimento por idade e sexo. Converse com um pediatra ou médico para interpretar este número.";
 else if(b<18.5)msg="Seu IMC está abaixo da faixa de referência. Vale conversar com um médico ou nutricionista para entender o motivo e ganhar peso de forma saudável, sem pular refeições.";
 else if(b<25)msg="Seu peso está dentro da faixa de referência para a sua altura. Mantenha rotina de movimento, boa alimentação e sono.";
 else{var ex=w-hi;msg="Seu peso está cerca de "+fm(ex,1)+" kg acima do limite da faixa de referência para a sua altura. Mudanças graduais e acompanhadas por nutricionista ou médico costumam funcionar melhor do que dietas radicais.";}
 box.appendChild(el("div","msgbox",msg));
 var ml=meals<3?"Você faz "+meals+" refeição(ões) por dia. Poucas refeições podem aumentar a fome nas seguintes; um nutricionista ajuda a ver o que combina com sua rotina.":(meals<=5?"Fazer "+(meals===8?"8 ou mais":meals)+" refeições por dia está dentro do comum. O que mais importa é a qualidade e o tamanho das porções.":"Você faz "+(meals===8?"8 ou mais":meals)+" refeições por dia. Tudo bem, desde que as porções sejam ajustadas ao seu gasto diário.");
 box.appendChild(el("div","msgbox",ml));
 if(a>=65)box.appendChild(el("div","warn","Em pessoas idosas as faixas de IMC costumam ser diferentes. Peça orientação ao seu médico."));
 box.appendChild(el("div","warn","O IMC não diferencia músculo de gordura e não mede saúde por si só. Use como ponto de partida para uma conversa com um profissional."));
 out.appendChild(box);if(b>=18.5&&b<25&&a>=18)confetti();box.scrollIntoView({behavior:"smooth",block:"nearest"});
}
$("calcb").onclick=calc;
/* perguntas */
var FAQ=[["O IMC é confiável?","É uma triagem rápida, mas tem limites: não separa músculo de gordura e varia com idade e etnia. Atletas podem ter IMC alto com pouca gordura. Para um quadro completo, use também circunferência da cintura e avaliação profissional."],["Quantas refeições por dia são ideais?","Não existe um número único. Muitas pessoas se dão bem com 3 refeições principais e 1 a 3 lanches. O melhor é o que você consegue manter, com variedade, fibras e proteínas, respeitando fome e saciedade."],["Pular o café da manhã emagrece?","Não há resposta universal. O que pesa no resultado é o total do dia e a qualidade da comida. Se pular a refeição leva a exageros depois, talvez não ajude. Um nutricionista pode adaptar à sua rotina."],["Como perder peso com segurança?","De forma gradual, com mais alimentos naturais, movimento regular, sono em dia e acompanhamento de um nutricionista ou médico. Dietas muito restritivas e remédios sem receita trazem riscos e costumam gerar efeito sanfona."],["Beber água ajuda a emagrecer?","Ajuda na saciedade e no funcionamento do corpo, mas sozinha não faz emagrecer. A referência de cerca de 35 ml por kg de peso é um ponto de partida; pessoas ativas e em dias quentes precisam de mais."],["Como ganhar peso de forma saudável?","Aumente a quantidade de refeições e inclua alimentos densos em nutrientes, como pasta de amendoim, ovos, leguminosas e frutas, junto com treino de força. Procure um profissional para descartar causas médicas."],["Quando procurar ajuda profissional?","Quando o peso gera sofrimento, quando há perda ou ganho rápido sem motivo, quando você evita comer, compensa o que comeu ou sente que perdeu o controle da alimentação. Nutricionista, médico e psicólogo podem trabalhar juntos."]];
FAQ.forEach(function(f){var q=el("div","q"),b=el("button","",f[0]);b.type="button";b.setAttribute("aria-expanded","false");b.appendChild(el("i","","+"));var a=el("div","ans"),w=el("div");w.appendChild(el("p","",f[1]));a.appendChild(w);q.appendChild(b);q.appendChild(a);b.onclick=function(){var o=!q.classList.contains("open");q.classList.toggle("open",o);b.setAttribute("aria-expanded",o)};$("faq").appendChild(q)});
/* dicas */
var TIPS=[["🥗","Monte o prato","Alimentação","Metade do prato com legumes e verduras, um quarto com proteína e um quarto com carboidrato de boa qualidade."],["🍽️","Coma devagar","Alimentação","Leve cerca de 20 minutos por refeição. O corpo demora um pouco para avisar que está satisfeito."],["💧","Água sempre à mão","Hidratação","Deixe uma garrafa por perto e beba ao longo do dia. A sede às vezes se confunde com fome."],["🚶","Mexa-se todo dia","Movimento","Comece com 30 minutos de caminhada na maioria dos dias e aumente aos poucos. Escadas e pausas ativas contam."],["🏋️","Treino de força","Movimento","Duas a três vezes por semana ajuda a manter músculos, ossos e o metabolismo."],["😴","Durma bem","Rotina","Dormir mal desregula fome e saciedade. Mire em 7 a 9 horas por noite, em horários regulares."],["🛒","Compre com lista","Rotina","Ir ao mercado com lista e depois de comer reduz compras por impulso."],["🧠","Evite o tudo ou nada","Mentalidade","Um dia fora do plano não estraga o resto. Retome na próxima refeição, sem culpa."]];
var cats=["Todas"].concat(TIPS.map(function(t){return t[2]}).filter(function(v,i,a){return a.indexOf(v)===i}));
function drawTips(c){$("tips").innerHTML="";TIPS.filter(function(t){return c==="Todas"||t[2]===c}).forEach(function(t,i){var b=el("button","tc");b.type="button";b.style.animation="pop .5s "+i*80+"ms backwards";var w=el("div"),f=el("div","f2"),k=el("div","k");f.appendChild(el("span","e",t[0]));f.appendChild(el("b","",t[1]));f.appendChild(el("small","",t[2]));k.appendChild(el("span","",t[3]));w.appendChild(f);w.appendChild(k);b.appendChild(w);b.onclick=function(){b.classList.toggle("flip")};$("tips").appendChild(b)})}
cats.forEach(function(c){var b=el("button","btn",c);b.type="button";b.onclick=function(){drawTips(c)};$("filters").appendChild(b)});drawTips("Todas");

/* efeitos */
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
(function(){var h=document.querySelector("#v-inicio h1"),n=0;if(!h||RM)return;
 function wrap(node){Array.prototype.slice.call(node.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p))}else{var w=document.createElement("span");w.className="w";w.style.animationDelay=(n++*90)+"ms";w.textContent=p;f.appendChild(w)}});node.replaceChild(f,c)}else if(c.nodeType===1)wrap(c)})}
 wrap(h);var sp=h.querySelector("span");if(sp)sp.style.display="block"})();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});
function rv(){document.querySelectorAll(".calc,.q,.tc,.feat,.mq").forEach(function(x){if(!x.classList.contains("rv")){x.classList.add("rv");io.observe(x)}})}
rv();new MutationObserver(rv).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".cta");if(!b)return;var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height),p=document.createElement("span");p.className="rp";p.style.cssText="width:"+d+"px;height:"+d+"px;left:"+(e.clientX-r.left-d/2)+"px;top:"+(e.clientY-r.top-d/2)+"px";b.appendChild(p);setTimeout(function(){p.remove()},700)});
var cur=$("cur"),dial=document.querySelector(".dial");
document.addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;cur.style.opacity=1;cur.style.left=e.clientX+"px";cur.style.top=e.clientY+"px";
 if(dial&&!RM){var r=dial.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;dial.style.transform="perspective(700px) rotateY("+x*14+"deg) rotateX("+(-y*14)+"deg)"}});
/* partículas */
var cv=$("fx"),cx=cv.getContext("2d"),P=[],W,H,dpr=Math.min(devicePixelRatio||1,2);
function rs(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}rs();addEventListener("resize",rs);
var cols=["#12b886","#3b82f6","#ff8a3d"];
for(var i=0;i<(W<700?24:46);i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*3+1,vx:(Math.random()-.5)*.3,vy:-Math.random()*.5-.15,c:cols[i%3],o:Math.random()*.4+.15});
function tick(){cx.clearRect(0,0,W,H);P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}cx.globalAlpha=p.o;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.3);cx.fill()});requestAnimationFrame(tick)}
if(!RM)tick();
/* confete */
function confetti(){if(RM)return;var c=$("cf"),x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;
 var a=[],k=["#12b886","#3b82f6","#ff8a3d","#f5d742","#ff5d8f"];
 for(var i=0;i<140;i++)a.push({x:innerWidth/2,y:innerHeight*.55,vx:(Math.random()-.5)*16,vy:-Math.random()*16-4,s:Math.random()*8+4,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:k[i%5]});
 var t=0;(function f(){x.clearRect(0,0,c.width,c.height);a.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++t<150)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})()}
})();
