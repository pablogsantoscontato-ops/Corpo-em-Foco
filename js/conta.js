/* Corpo em Foco · Minha conta: entrar, criar conta, esqueci a senha, senha nova,
   perfil da conta (sexo e nascimento, 1 mudança por dia), botão da conta no topo. */
'use strict';
(function(){
const C=window.CF,N=C.N,ST=C.S,D=C.D;
const toast=m=>C.toast(m),ask=(...a)=>C.ask(...a);
const ICO={
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/></svg>',
  alerta:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5h.01"/></svg>',
  cad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
const GOOGLE='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const NOMES={google:'Google',azure:'Microsoft',apple:'Apple',github:'GitHub',facebook:'Facebook',discord:'Discord'};
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/* senha forte (para criar conta e senha nova; o login aceita as senhas antigas) */
const REGRAS=[[x=>x.length>=6,'6 caracteres ou mais'],[x=>/\p{L}/u.test(x),'Uma letra'],[x=>/\d/.test(x),'Um número'],[x=>/[^\p{L}\d\s]/u.test(x),'Um caractere especial (! @ # $ % & *)']];
const senhaFalta=x=>{const f=REGRAS.filter(([t])=>!t(x)).map(r=>r[1].toLowerCase().replace(/ \(.*/,''));return f.length?'A senha precisa ter: '+f.join(', ').replace(/, ([^,]*)$/,' e $1')+'.':''};
function sugerirSenha(){const W=['Sol','Lua','Mar','Rio','Flor','Casa','Verde','Azul','Praia','Serra','Pao','Cafe','Gato','Livro','Vento','Ouro'],S='!@#$%&*?',a=new Uint32Array(4);crypto.getRandomValues(a);
  return W[a[0]%W.length]+S[a[1]%S.length]+W[a[2]%W.length].toLowerCase()+(10+a[3]%90)}
const ajudaSenha=id=>`<ul class="ct-regras" id="${id}R" aria-live="polite">${REGRAS.map(r=>`<li>${r[1]}</li>`).join('')}</ul>
  <div class="ct-ex"><span>Exemplo: <code>Maria@1975</code> ou <code>Sol#Praia24</code></span><button type="button" class="btn ghost" id="${id}Sug">Sugerir uma senha</button></div>`;
function ligaSenha(id,ver){const i=$(id),R=$(id+'R');const pinta=()=>REGRAS.forEach(([t],n)=>R.children[n].classList.toggle('ok',t(i.value)));i.addEventListener('input',pinta);pinta();
  $(id+'Sug').onclick=()=>{i.value=sugerirSenha();i.type='text';if(ver){ver.textContent='Esconder';ver.setAttribute('aria-pressed','true')}i.dispatchEvent(new Event('input'));i.focus();
    if(window.CF&&CF.toast)CF.toast('Senha sugerida. Anote num lugar seguro antes de continuar.')}}
const box=()=>$('ctBody');
const params=()=>{const h=location.hash,i=h.indexOf('?');return Object.fromEntries(new URLSearchParams(i<0?'':h.slice(i+1)))};
let des=null,tTrava=0;
function limpa(){if(des){des();des=null}clearInterval(tTrava)}
function cab(t,sub){$('ctT').textContent=t;$('ctSub').textContent=sub}

function montar(){limpa();const p=params(),s=N.estado;
  if(p.nova)return telaNovaSenha();
  if(p.modo==='esqueci')return telaEsqueci(p.email||'');
  if(s.usuario)return telaConta(p);
  if(s.status==='conectando'){cab('Minha conta','Conectando à sua conta…');box().innerHTML='<div class="card ct-card"><p class="sub">Um instante…</p></div>';des=N.assinar(st=>{if(st.status!=='conectando'||st.usuario)montar()});return}
  telaEntrar(p.modo==='criar'?'criar':'entrar')}

/* ---------- visitante: entrar ou criar conta ---------- */
function camposPerfil(p={},travado=false){const hj=D.hoje(),dis=travado?' disabled':'';
  return`<div class="f full"><span class="lab" id="ctSexL">Sexo biológico <small class="op">(para calcular calorias)</small></span><div class="seg" id="ctSex" role="group" aria-labelledby="ctSexL"><button type="button" data-v="f" aria-pressed="${p.sexo==='f'}"${dis}>Feminino</button><button type="button" data-v="m" aria-pressed="${p.sexo==='m'}"${dis}>Masculino</button></div></div>
    <div class="f full"><label for="ctNasc">Data de nascimento <small class="op">(a idade se atualiza sozinha)</small></label><input type="date" id="ctNasc" class="dt" min="1900-01-01" max="${hj}" value="${esc(p.nasc||'')}"${dis}></div>`}
function ligaSexo(){const b=$('ctSex');if(b)b.onclick=e=>{const x=e.target.closest('button');if(!x||x.disabled)return;b.querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',String(y===x)))}}
function lerPerfil(){const s=($('ctSex').querySelector('[aria-pressed=true]')||{}).dataset,n=$('ctNasc').value;
  if(!s||!s.v)return{erro:'Escolha o sexo biológico: feminino ou masculino.',foco:$('ctSex').querySelector('button')};
  if(!D.ok(n)||n<'1900-01-01')return{erro:'Escolha sua data de nascimento.',foco:$('ctNasc')};
  if(n>D.hoje())return{erro:'A data de nascimento não pode ser no futuro.',foco:$('ctNasc')};
  return{sexo:s.v,nasc:n}}

function telaEntrar(modo){limpa();const s=N.estado,p=ST.d.perfil,n=ST.chaves().length,criar=modo==='criar';
  cab(criar?'Criar conta':'Entrar','É opcional e grátis. Com uma conta, seus registros ficam salvos e aparecem em qualquer celular ou computador.');
  box().innerHTML=`<div class="ct-grid">
    <section class="card ct-card">
      <div class="seg ct-abas" role="tablist"><button type="button" role="tab" data-modo="entrar" aria-selected="${!criar}" aria-pressed="${!criar}">Entrar</button><button type="button" role="tab" data-modo="criar" aria-selected="${criar}" aria-pressed="${criar}">Criar conta</button></div>
      ${s.erro?`<p class="ct-erro" role="alert">${esc(s.erro)}</p>`:''}
      <div id="ctProv"></div>
      <form class="form ct-form" id="ctForm" novalidate>
        ${criar?`<div class="f full"><label for="ctNome">Como podemos te chamar? <small class="op">(opcional)</small></label><input id="ctNome" class="txt" autocomplete="given-name" maxlength="30" value="${esc(p.nome||'')}"></div>${camposPerfil({sexo:p.sexo&&p.nasc?p.sexo:'',nasc:p.nasc})}`:''}
        <div class="f full"><label for="ctEmail">E-mail</label><input id="ctEmail" class="txt" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="seuemail@exemplo.com"></div>
        <div class="f full"><label for="ctSenha">Senha</label><div class="ct-senha"><input id="ctSenha" class="txt" type="password" autocomplete="${criar?'new-password':'current-password'}" minlength="6" maxlength="72"><button type="button" class="btn ghost sm" id="ctVer" aria-pressed="false">Mostrar</button></div>${criar?ajudaSenha('ctSenha'):''}</div>
        ${criar?'<label class="ct-aceite"><input type="checkbox" id="ctAceite"><span>Li e concordo com os <a href="#termos" target="_blank" rel="noopener">Termos de uso</a>. Se tenho menos de 18 anos, uso o site com autorização do meu responsável.</span></label>':''}
        <p class="ct-erro" id="ctErro" role="alert" hidden></p>
        <button class="btn pri ct-big" type="submit" id="ctOk">${criar?'Criar minha conta':'Entrar'}</button>
        ${criar?'':'<a class="ct-link" id="ctEsq" href="#conta?modo=esqueci">Esqueci minha senha</a>'}
      </form>
      <div id="ctRes" aria-live="polite"></div>
      <a class="btn ghost ct-big" href="#painel">Continuar sem conta</a>
    </section>
    <aside class="card side-info">
      <h2>Por que criar uma conta?</h2>
      <ul class="fml">
        <li><b>Nada se perde:</b> se trocar de celular, limpar o navegador ou o aparelho estragar, seus registros continuam na conta.</li>
        <li><b>Em qualquer aparelho:</b> registre no celular e veja no computador. É só entrar com o mesmo e-mail.</li>
        <li><b>Sem arquivo para guardar:</b> tudo é salvo sozinho, a cada mudança.</li>
        <li><b>Funciona sem internet:</b> o que fizer sem conexão é enviado quando ela voltar.</li>
        <li><b>Só você vê:</b> ninguém mais tem acesso aos seus dados.</li>
      </ul>
      ${n?`<p class="sub ct-mini">Os ${fm(n)} ${n===1?'dia que você já registrou':'dias que você já registrou'} neste aparelho vão junto para a conta.</p>`:''}
    </aside></div>`;
  box().querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{history.replaceState(null,'',b.dataset.modo==='criar'?'#conta?modo=criar':'#conta');telaEntrar(b.dataset.modo)});
  ligaSexo();
  const senha=$('ctSenha'),erro=t=>{const x=$('ctErro');x.textContent=t;x.hidden=!t};
  $('ctVer').onclick=e=>{const v=senha.type==='password';senha.type=v?'text':'password';e.currentTarget.textContent=v?'Esconder':'Mostrar';e.currentTarget.setAttribute('aria-pressed',String(v))};
  if(criar)ligaSenha('ctSenha',$('ctVer'));
  N.provedoresAtivos().then(l=>{const b=$('ctProv');if(!b)return;if(!l.length){b.remove();return}
    b.innerHTML=l.map(p=>`<button type="button" class="btn ghost ct-big ct-prov" data-prov="${esc(p)}">${p==='google'?GOOGLE:ICO.user}<span>Continuar com ${esc(NOMES[p]||p)}</span></button>`).join('')+'<p class="sub ct-mini">Ao continuar, você concorda com os <a href="#termos" target="_blank" rel="noopener">Termos de uso</a>.</p><p class="ct-ou"><span>ou com e-mail</span></p>';
    b.querySelectorAll('[data-prov]').forEach(x=>x.onclick=async()=>{x.disabled=true;x.querySelector('span').textContent='Abrindo…';const r=await N.entrarCom(x.dataset.prov);if(!r.ok){erro(r.erro);x.disabled=false;x.querySelector('span').textContent='Continuar com '+(NOMES[x.dataset.prov]||x.dataset.prov)}})});
  $('ctForm').onsubmit=async e=>{e.preventDefault();erro('');
    const email=$('ctEmail').value.trim(),sn=senha.value;
    if(!EMAIL.test(email)){erro('Digite um e-mail válido, como seunome@gmail.com.');$('ctEmail').focus();return}
    const fs=criar?senhaFalta(sn):(sn.length<6?'A senha tem pelo menos 6 caracteres. Confira e tente de novo.':'');if(fs){erro(fs);senha.focus();return}
    let pf=null;if(criar){pf=lerPerfil();if(pf.erro){erro(pf.erro);pf.foco&&pf.foco.focus();return}
      if(!$('ctAceite').checked){erro('Para criar a conta, marque que leu e concorda com os Termos de uso.');$('ctAceite').focus();return}}
    const bt=$('ctOk');bt.disabled=true;bt.textContent=criar?'Criando…':'Entrando…';
    if(!criar){const r=await N.entrarComEmail(email,sn);bt.disabled=false;bt.textContent='Entrar';
      if(!r.ok){erro(r.erro);if(/confirmou o e-mail/.test(r.erro))reenvio(email);return}
      toast('Pronto, você entrou! Seus registros estão sendo salvos na sua conta.');location.hash='#conta';return}
    const r=await N.cadastrar($('ctNome').value,email,sn,pf);bt.disabled=false;bt.textContent='Criar minha conta';
    if(!r.ok){erro(r.erro);return}
    if(r.jaExiste){erro('Esse e-mail já tem conta. Toque em "Entrar" (ou em "Esqueci minha senha").');return}
    if(r.confirmar){$('ctForm').hidden=true;const pv=$('ctProv');if(pv)pv.remove();
      $('ctRes').innerHTML=`<div class="ct-aviso">${ICO.ok}<div><b>Falta só confirmar o e-mail</b><p>Enviamos uma mensagem para <b>${esc(email)}</b>. Abra o e-mail e toque no link <b>"Confirm your mail"</b>. Você volta para o site já com a conta pronta.</p><p class="ct-mini">Não chegou? Veja a caixa de spam ou promoções, espere 1 minuto e toque em reenviar.</p></div></div>`;
      reenvio(email);return}
    toast('Conta criada! Seus registros agora ficam salvos nela.');location.hash='#conta'};
  const esq=$('ctEsq');if(esq)esq.onclick=e=>{const em=$('ctEmail').value.trim();if(em){e.preventDefault();location.hash='#conta?'+new URLSearchParams({modo:'esqueci',email:em})}};
  des=N.assinar(st=>{if(st.usuario&&cur==='conta')montar()})}
function reenvio(email){const b0=$('ctRes');if(!b0||$('ctReenv'))return;
  const b=document.createElement('button');b.type='button';b.className='btn ghost ct-big';b.id='ctReenv';b.textContent='Reenviar e-mail de confirmação';
  b.onclick=async()=>{b.disabled=true;const r=await N.reenviarConfirmacao(email);toast(r.ok?'E-mail reenviado. Confira a caixa de entrada e o spam.':r.erro);setTimeout(()=>{b.disabled=false},60000)};
  b0.appendChild(b)}

/* ---------- esqueci minha senha ---------- */
function telaEsqueci(email0){limpa();
  cab('Esqueci minha senha','Sem problema. Vamos mandar um link para o seu e-mail para você criar uma senha nova. Seus registros continuam salvos.');
  box().innerHTML=`<div class="ct-grid">
    <section class="card ct-card">
      <form class="form ct-form" id="eqForm" novalidate>
        <div class="f full"><label for="eqEmail">O e-mail da sua conta</label><input id="eqEmail" class="txt" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="seuemail@exemplo.com" value="${esc(email0)}"></div>
        <p class="ct-erro" id="eqErro" role="alert" hidden></p>
        <button class="btn pri ct-big" type="submit" id="eqOk">Enviar link para criar senha nova</button>
      </form>
      <div id="eqRes" aria-live="polite"></div>
      <a class="btn ghost ct-big" href="#conta">Voltar para Entrar</a>
    </section>
    <aside class="card side-info"><h2>Como funciona</h2>
      <ol class="fml ct-passos"><li>Escreva o e-mail que você usou para criar a conta.</li><li>Abra a mensagem que vai chegar (veja também o spam e as promoções).</li><li>Toque no link: o site abre na tela <b>Criar senha nova</b>.</li><li>Escolha a senha nova e pronto, você já entra.</li></ol>
      <p class="sub ct-mini">Entrou com o Google? Então não tem senha aqui: é só tocar em "Continuar com Google".</p></aside></div>`;
  const er=t=>{const x=$('eqErro');x.textContent=t;x.hidden=!t};
  const enviar=async(email,bt)=>{bt.disabled=true;const t=bt.textContent;bt.textContent='Enviando…';const r=await N.esqueciSenha(email);bt.textContent=t;
    if(!r.ok){bt.disabled=false;er(r.erro);return false}setTimeout(()=>{bt.disabled=false},60000);return true}; // evita vários e-mails seguidos
  $('eqForm').onsubmit=async e=>{e.preventDefault();er('');const email=$('eqEmail').value.trim();
    if(!EMAIL.test(email)){er('Digite um e-mail válido, como seunome@gmail.com.');$('eqEmail').focus();return}
    if(!(await enviar(email,$('eqOk'))))return;
    $('eqForm').hidden=true;
    $('eqRes').innerHTML=`<div class="ct-aviso">${ICO.ok}<div><b>Pronto! Se existir uma conta com ${esc(email)}, o link chega em instantes.</b><p>Abra o e-mail e toque no link para criar a senha nova. Não chegou? Veja o spam, espere 1 minuto e peça de novo.</p></div></div>
      <div class="ct-col"><button type="button" class="btn ghost ct-big" id="eqDeNovo" disabled>Mandar o link de novo</button><button type="button" class="btn ghost ct-big" id="eqOutro">Usar outro e-mail</button></div>`;
    const nv=$('eqDeNovo');setTimeout(()=>{nv.disabled=false},60000);
    nv.onclick=async()=>{if(await enviar(email,nv))toast('Link enviado de novo. Confira a caixa de entrada e o spam.');else toast($('eqErro').textContent)};
    $('eqOutro').onclick=()=>telaEsqueci('')}}

/* ---------- senha nova (veio do link do e-mail) ---------- */
function telaNovaSenha(){limpa();const s=N.estado;cab('Criar senha nova','Escolha a senha que vai usar daqui para frente.');
  if(!s.usuario&&s.status!=='conectando'){
    box().innerHTML=`<section class="card ct-card"><div class="ct-aviso alerta">${ICO.alerta}<div><b>Esse link expirou ou já foi usado</b><p>Por segurança, cada link só funciona uma vez e por pouco tempo. Peça um novo.</p></div></div>
      <a class="btn pri ct-big" href="#conta?modo=esqueci">Pedir um link novo</a><a class="btn ghost ct-big" href="#conta">Voltar para Entrar</a></section>`;
    des=N.assinar(st=>{if(st.usuario)montar()});return}
  box().innerHTML=`<section class="card ct-card"><form class="form ct-form" id="nsForm" novalidate>
    <div class="f full"><label for="ns1">Senha nova</label><input id="ns1" class="txt" type="password" autocomplete="new-password" minlength="6" maxlength="72">${ajudaSenha('ns1')}</div>
    <div class="f full"><label for="ns2">Repita a senha nova</label><input id="ns2" class="txt" type="password" autocomplete="new-password" minlength="6" maxlength="72"></div>
    <p class="ct-erro" id="nsErro" role="alert" hidden></p><button class="btn pri ct-big" type="submit">Salvar senha nova</button></form></section>`;
  ligaSenha('ns1');$('ns1Sug').addEventListener('click',()=>{$('ns2').value=$('ns1').value;$('ns1').type=$('ns2').type='text'});
  $('nsForm').onsubmit=async e=>{e.preventDefault();const a=$('ns1').value,b=$('ns2').value,er=$('nsErro');
    const m=senhaFalta(a)||(a!==b?'As duas senhas estão diferentes.':'');
    if(m){er.textContent=m;er.hidden=false;return}
    const r=await N.trocarSenha(a);if(!r.ok){er.textContent=r.erro;er.hidden=false;return}
    toast('Senha nova salva!');location.hash='#conta'}}

/* ---------- já entrou: a conta ---------- */
function textoStatus(s){const q=s.ultima?new Date(s.ultima).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
  if(s.status==='salvando'){const p=s.progresso;
    if(p&&p.tipo==='enviando'&&p.total>50)return['salvando',`Enviando seus registros para a conta… ${fm(p.feitos)} de ${fm(p.total)}`];
    if(p&&p.tipo==='baixando'&&p.feitos>50)return['salvando',`Trazendo seus registros da conta… ${fm(p.feitos)}`];
    return['salvando','Salvando na sua conta…']}
  if(s.status==='offline')return['offline',`Sem internet agora. O que você fizer fica guardado neste aparelho e vai para a conta quando a conexão voltar${s.pendentes?` (${fm(s.pendentes)} ${s.pendentes===1?'mudança esperando':'mudanças esperando'})`:''}.`];
  if(s.status==='erro')return['erro',`Não deu para salvar agora: ${s.erro} Vamos tentar de novo sozinhos.`];
  if(s.pendentes)return['salvando','Salvando na sua conta…'];
  return['ok',`Tudo salvo na sua conta${q?` (última vez: ${q})`:''}.`]}
const SEXO={f:'Feminino',m:'Masculino'};
/* ---------- seu corpo (opcional): altura, peso, cintura e dias de exercício ----------
   Fica no perfil da conta. O Registrar e a calculadora já trazem esses valores, e a pessoa muda se quiser. */
const corpoIncompleto=()=>!ST.d.perfil.altura||!ST.corpo('peso');
const{mask,lerN,fmtIn}=C.campos||{};
function cartaoCorpo(){const p=ST.d.perfil,pe=ST.corpo('peso'),ci=ST.corpo('cintura'),inc=corpoIncompleto();
  const de=x=>x?`<small class="op ct-de">${x.fonte==='dia'?'Do seu registro de '+D.curta(x.k):'Informado em '+D.curta(x.k)}</small>`:'';
  return `<section class="card ct-card${inc?' ct-destaque':''}" id="ctCorpo">
    <h2>Seu corpo <small class="op">(opcional)</small></h2>
    <p class="sub">${inc?'<b>Conte um pouco sobre você.</b> ':''}Com esses dados o site calcula seu IMC e já preenche peso e cintura quando você for registrar um dia. Sempre dá para mudar.</p>
    <form class="form ct-form" id="crForm" novalidate>
      <div class="f"><label for="crAlt">Altura</label><div class="inp"><input id="crAlt" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="1,70" value="${p.altura?(p.altura/100).toFixed(2).replace('.',','):''}"><span>m</span></div></div>
      <div class="f"><label for="crPeso">Peso atual</label><div class="inp"><input id="crPeso" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="70,5" value="${pe?fmtIn(pe.v,1):''}"><span>kg</span></div>${de(pe)}</div>
      <div class="f"><label for="crCint">Cintura</label><div class="inp"><input id="crCint" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="80" value="${ci?fmtIn(ci.v,1):''}"><span>cm</span></div>${de(ci)}</div>
      <div class="f full"><span class="lab" id="crDiasL">Quantos dias por semana você faz exercício?</span><div class="dias-ex" id="crDias" role="group" aria-labelledby="crDiasL"></div><small class="op dias-ex-t" id="crDiasT"></small></div>
      <p class="ct-erro" id="crErro" role="alert" hidden></p>
      <button class="btn pri ct-big" type="submit" id="crOk">Salvar meus dados</button>
    </form></section>`}
function ligaCorpo(){const f=$('crForm');if(!f)return;mask($('crAlt'),MASK.h);mask($('crPeso'),MASK.w);mask($('crCint'),MASK.w);
  diasEx('crDias',ST.d.perfil.diasEx,()=>{f.dataset.sujo='1'});f.addEventListener('input',()=>{f.dataset.sujo='1'});
  f.onsubmit=e=>{e.preventDefault();const er=$('crErro');er.hidden=true;
    const n=(id,min,max,msg)=>{const v=lerN($(id).value);if(v===null)return{v:null};if(!(v>=min&&v<=max))return{erro:msg,el:$(id)};return{v}};
    const a=n('crAlt',.5,2.5,'Use a altura em metros, entre 0,50 e 2,50 (exemplo: 1,70).'),w=n('crPeso',10,350,'Use um peso entre 10 e 350 kg.'),c=n('crCint',30,250,'Use uma cintura entre 30 e 250 cm.');
    const bad=[a,w,c].find(x=>x.erro);if(bad){er.textContent=bad.erro;er.hidden=false;bad.el.focus();return}
    const pe=ST.corpo('peso'),ci=ST.corpo('cintura'),mudouW=w.v!=null&&(!pe||Math.abs(pe.v-w.v)>.001),mudouC=c.v!=null&&(!ci||Math.abs(ci.v-c.v)>.001);
    const o={diasEx:diasVal('crDias')};if(a.v!=null)o.altura=Math.round(a.v*1000)/10;
    if(mudouW||mudouC){const p=ST.d.perfil;o.peso=mudouW?w.v:(pe?pe.v:p.peso);o.cintura=mudouC?c.v:(ci?ci.v:p.cintura);o.corpoEm=D.hoje()}
    ST.perfil(o);delete f.dataset.sujo;store.set('cf-corpo-depois','');
    toast('Pronto! Seus dados foram salvos na conta. O Registrar já vai trazer seu peso.');telaConta()}}
function telaConta(prm){limpa();const s=N.estado,u=s.usuario,md=u.user_metadata||{};
  const nome=ST.d.perfil.nome||md.nome||md.full_name||'',prov=(u.app_metadata&&u.app_metadata.provider)||'email';
  const foto=typeof md.avatar_url==='string'&&/^https:\/\//.test(md.avatar_url)?md.avatar_url:'';
  const pf=s.perfil||{},trava=N.proximaMudancaPerfil(),inc=N.perfilIncompleto(),ks=ST.chaves(),nTr=ks.reduce((a,k)=>a+((ST.dia(k).tr||[]).length),0);
  const criada=Date.parse(u.created_at||'');
  cab('Minha conta','Seus registros ficam salvos aqui e aparecem em qualquer aparelho em que você entrar.');
  box().innerHTML=`${inc?`<div class="banner ct-completar"><span><b>Complete seu perfil:</b> com o sexo e a data de nascimento, o site calcula calorias e a idade sozinho.</span></div>`:''}
  <div class="ct-grid">
    <section class="card ct-card">
      <div class="ct-perfil"><span class="ct-av">${foto?`<img src="${esc(foto)}" alt="" referrerpolicy="no-referrer">`:nome?esc(nome[0].toUpperCase()):ICO.user}</span>
        <div><b>${esc(nome||'Sua conta')}</b><small>${esc(u.email||'')}</small><small>Entrou com ${prov==='email'?'e-mail e senha':esc(NOMES[prov]||prov)}${isFinite(criada)?' · conta criada em '+D.curta(D.iso(new Date(criada))):''}</small></div></div>
      <div class="ct-status" id="ctSt" role="status" aria-live="polite"></div>
      <div class="cf-info"><div><b>${fm(ks.length)}</b><span>dias registrados</span></div><div><b>${fm(nTr)}</b><span>treinos</span></div></div>
      <div class="ct-col">
        <button class="btn ghost ct-big" id="ctSalvar" type="button">${ICO.sync} Salvar agora</button>
        ${prov==='email'?'<button class="btn ghost ct-big" id="ctSenhaN" type="button">Trocar minha senha</button>':''}
        <button class="btn ghost ct-big" id="ctSair" type="button">Sair da conta</button>
      </div>
    </section>
    <section class="card ct-card" id="ctPerfil">
      <h2>Perfil da conta</h2>
      <dl class="ct-dados"><div><dt>Sexo biológico</dt><dd>${pf.sexo?SEXO[pf.sexo]:'Não informado'}</dd></div><div><dt>Nascimento</dt><dd>${pf.nasc?D.curta(pf.nasc)+' ('+D.idade(pf.nasc)+' anos)':'Não informado'}</dd></div></dl>
      <form class="form ct-form" id="pfForm" novalidate>
        ${camposPerfil(pf,!!trava)}
        <p class="ct-aviso alerta ct-trava" id="pfTrava"${trava?'':' hidden'}>${ICO.cad}<span>Você mudou o perfil há pouco. Para evitar mudanças toda hora, dá para mudar de novo <b id="pfQuando">${trava?N.textoQuando(trava):''}</b>.</span></p>
        <p class="ct-erro" id="pfErro" role="alert" hidden></p>
        <button class="btn pri ct-big" type="submit" id="pfOk"${trava?' disabled':''}>Salvar perfil</button>
        <p class="sub ct-mini">Sexo e nascimento só podem mudar uma vez a cada 24 horas. Nome, altura e atividade mudam quando quiser, em <a href="#metas">Metas e perfil</a>.</p>
      </form>
    </section>
    ${cartaoCorpo()}
    <aside class="card danger-zone ct-card"><h2>Excluir conta</h2><p class="sub">Apaga a conta e todos os registros salvos nela, em todos os aparelhos. Não dá para desfazer.</p><button class="btn danger" id="ctExcluir" type="button">Excluir minha conta</button></aside>
  </div>`;
  ligaSexo();ligaCorpo();
  if(prm&&prm.corpo)setTimeout(()=>{const el=$('ctCorpo');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});const i=el.querySelector('input');i&&i.focus({preventScroll:true})}},350);
  if(prm&&prm.completar&&inc)setTimeout(()=>{const el=$('ctPerfil');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},350);
  const pinta=st=>{const b=$('ctSt');if(!b)return;const[t,x]=textoStatus(st),h=`${t==='ok'?ICO.ok:t==='salvando'?ICO.sync:ICO.alerta}<span>${esc(x)}</span>`;
    if(b.dataset.h!==h){b.className='ct-status st-'+t;b.innerHTML=h;b.dataset.h=h}};
  pinta(s);
  let pfAntes=JSON.stringify(s.perfil);
  des=N.assinar(st=>{if(cur!=='conta'||!$('pfForm'))return;if(!st.usuario){montar();return}pinta(st);
    /* o perfil mudou em outro aparelho: redesenha, a não ser que a pessoa esteja mexendo no formulário */
    if(JSON.stringify(st.perfil)!==pfAntes&&!$('pfForm').dataset.sujo&&!($('crForm')&&$('crForm').dataset.sujo)){pfAntes=JSON.stringify(st.perfil);telaConta()}});
  $('pfForm').addEventListener('input',()=>{$('pfForm').dataset.sujo='1'});$('ctSex').addEventListener('click',()=>{$('pfForm').dataset.sujo='1'});
  /* a trava acaba sozinha, sem recarregar a página */
  if(trava)tTrava=setInterval(()=>{if(cur==='conta'&&!N.proximaMudancaPerfil())telaConta()},30000);
  $('pfForm').onsubmit=async e=>{e.preventDefault();const er=$('pfErro');er.hidden=true;const v=lerPerfil();
    if(v.erro){er.textContent=v.erro;er.hidden=false;v.foco&&v.foco.focus();return}
    const bt=$('pfOk');bt.disabled=true;bt.textContent='Salvando…';const r=await N.salvarPerfil(v);bt.textContent='Salvar perfil';
    if(!r.ok){er.textContent=r.erro;er.hidden=false;bt.disabled=!!r.travado;return}
    toast(r.igual?'Nada mudou no perfil.':'Perfil salvo.');delete $('pfForm').dataset.sujo;pfAntes=JSON.stringify(N.estado.perfil);telaConta()};
  $('ctSalvar').onclick=async()=>{await N.salvarAgora();const st=N.estado;toast(st.status==='salvo'?'Tudo salvo na sua conta.':textoStatus(st)[1])};
  const sn=$('ctSenhaN');if(sn)sn.onclick=()=>{location.hash='#conta?nova=1'};
  $('ctSair').onclick=async()=>{const p=N.estado.pendentes;
    if(!(await ask('Sair da conta?',`Seus registros continuam salvos na conta, mas saem deste aparelho. Para ver de novo, é só entrar com o mesmo e-mail.${p&&!navigator.onLine?' Atenção: há mudanças que ainda não foram enviadas porque está sem internet; elas serão perdidas se sair agora.':''}`,'Sair')))return;
    await N.sair();toast('Você saiu da conta.');location.hash='#painel'};
  $('ctExcluir').onclick=async()=>{
    if(!(await ask('Excluir sua conta?','A conta e todos os registros salvos nela serão apagados para sempre, em todos os aparelhos.','Excluir conta',true)))return;
    if(!(await ask('Tem certeza?','Última confirmação. Isso não pode ser desfeito.','Sim, excluir',true)))return;
    const r=await N.excluirConta();if(!r.ok){toast(r.erro);return}toast('Sua conta foi excluída.');location.hash='#painel'}}

/* ---------- botão da conta no topo ---------- */
const FRASE={salvando:'Salvando…',offline:'Sem internet: salvo neste aparelho',erro:'Não deu para salvar agora',salvo:'Tudo salvo na conta',conectando:'Conectando…'};
function botao(){const b=$('contaB');if(!b)return;const s=N.estado,u=s.usuario;
  const st=u?(s.status==='salvo'&&s.pendentes?'salvando':s.status):'';
  const rot=u?`Minha conta: ${FRASE[st]||FRASE.salvo}`:'Entrar ou criar conta (opcional)';
  if(b.getAttribute('aria-label')!==rot){b.setAttribute('aria-label',rot);b.title=rot}
  if(b.dataset.st!==st)b.dataset.st=st;
  const nome=ST.d.perfil.nome||(u&&u.email||'').split('@')[0];
  const h=u?`<span class="ct-mini-av">${nome?esc(nome[0].toUpperCase()):ICO.user}</span><i class="ct-ponto" aria-hidden="true"></i>`:`${ICO.user}<span class="ct-entrar">Entrar</span>`;
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}} // só troca se mudou (redesenhar igual pisca)
N.assinar(botao);ST.on(i=>{if(i&&(i.perfil||i.tudo||i.nuvem||i.ext))botao()});botao();

document.addEventListener('cf:page',e=>{if(e.detail==='conta')montar();else limpa()});
C.conta={montar,textoStatus,corpoIncompleto};
if(cur==='conta')montar();
})();
