/* Corpo em Foco · conta e nuvem (Supabase)
   - Entrar é OPCIONAL. Sem conta, o site funciona igual, guardando neste aparelho.
   - Com conta, cada mudança vai sozinha para a conta. Este aparelho guarda uma cópia
     de trabalho só para o site abrir rápido e funcionar sem internet; o que for feito
     sem internet é enviado assim que a conexão voltar.
   - A biblioteca do Supabase só é baixada quando a pessoa usa a conta.
   - Segurança: a chave abaixo é pública (feita para ficar no site). Quem protege os
     dados são as regras do banco: cada pessoa só lê e muda as próprias linhas. */
'use strict';
(function(CF){
const S=CF.S,D=CF.D;
const URL_SUPABASE='https://lmhdpyeazszuqswrkldw.supabase.co';
const CHAVE_PUBLICA='sb_publishable_ShawgmyG6ULX2vdVoXv2kA_x5TAJQ1b';
const BIBLIOTECA='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const CHAVE_SESSAO='sb-lmhdpyeazszuqswrkldw-auth-token';
const LOTE=300;              // dias por envio
const PAGINA=1000;           // dias por leitura
const SOBREPOR_MS=2*60000;   // relê 2 min para trás (nada escapa entre duas leituras)
const CHAVES=['perfil','metas'];

/* informações de controle (fora de "cf-dados", para não recarregar outras abas a cada envio) */
const K={perfil:'cf-nuvem:perfil',dono:'cf-nuvem:dono',pend:'cf-nuvem:pendentes',curD:'cf-nuvem:cursor-dias',curA:'cf-nuvem:cursor-ajustes',ultima:'cf-nuvem:ultima',lembrete:'cf-conta-lembrete',lembrada:'cf-conta-lembrada'};
const lerJ=(k,p)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):p}catch(e){return p}};
const gravarJ=(k,v)=>{try{const t=JSON.stringify(v);if(localStorage.getItem(k)!==t)localStorage.setItem(k,t)}catch(e){}};
const tirar=k=>{try{localStorage.removeItem(k)}catch(e){}};

/* ---------- estado ---------- */
const estado={perfil:lerJ(K.perfil,null),usuario:null,status:'visitante',pendentes:0,ultima:lerJ(K.ultima,null),erro:'',progresso:null};
const assinantes=new Set();
const mesmo=(a,b)=>a===b||(a&&b&&typeof a==='object'&&typeof b==='object'&&JSON.stringify(a)===JSON.stringify(b));
/* só avisa a tela se algo mudou de verdade (redesenhar igual faz piscar) */
function mudar(parcial){const m=Object.keys(parcial).filter(k=>!mesmo(estado[k],parcial[k]));if(!m.length)return;Object.assign(estado,parcial);[...assinantes].forEach(fn=>{try{fn(estado)}catch(e){console.error(e)}})}

/* ---------- pendências (o que ainda não chegou na conta) ---------- */
/* d: datas mudadas ou apagadas · a: perfil/metas. O número é a versão da mudança. */
let pend=lerJ(K.pend,null)||{d:{},a:{}};if(!pend.d||!pend.a)pend={d:{},a:{}};
let versao=0;
const contarPend=()=>Object.keys(pend.d).length+Object.keys(pend.a).length;
function salvarPend(){gravarJ(K.pend,pend);mudar({pendentes:contarPend()})}

/* ---------- biblioteca e cliente ---------- */
let cliente=null,carregando=null;
function obterCliente(){
  if(cliente)return Promise.resolve(cliente);
  if(!carregando)carregando=import(BIBLIOTECA).then(({createClient})=>{
    cliente=createClient(URL_SUPABASE,CHAVE_PUBLICA,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    cliente.auth.onAuthStateChange((ev,sessao)=>{
      /* o Supabase pede para não esperar dentro deste aviso: o trabalho roda logo depois */
      setTimeout(()=>{
        if(ev==='PASSWORD_RECOVERY'){location.hash='#conta?nova=1';return}
        if(sessao&&sessao.user&&(!estado.usuario||estado.usuario.id!==sessao.user.id))entrou(sessao.user);
        else if(sessao&&sessao.user)mudar({usuario:sessao.user});
        if(ev==='SIGNED_OUT'&&estado.usuario)saiuDeFora();
      },0)});
    return cliente}).catch(e=>{carregando=null;throw e});
  return carregando}
const temSessaoGuardada=()=>{try{return!!localStorage.getItem(CHAVE_SESSAO)}catch(e){return false}};
const voltandoDoLogin=()=>/[?&](code|error_description)=/.test(location.search);
/* endereço do site, sem # (é para onde o Google e os e-mails devolvem a pessoa) */
const enderecoSite=()=>location.origin+location.pathname;

async function iniciar(){
  S.aoGravar(aoGravarLocal);
  addEventListener('online',()=>{falhas=0;sincronizar()});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sincronizar();else aoSair()});
  addEventListener('pagehide',aoSair);
  setInterval(()=>{if(document.visibilityState==='visible')sincronizar()},3*60000);
  mudar({pendentes:contarPend()});
  if(!temSessaoGuardada()&&!voltandoDoLogin())return;
  mudar({status:'conectando'});
  try{
    const c=await obterCliente();
    const {data,error}=await c.auth.getSession();
    if(voltandoDoLogin()){const q=new URLSearchParams(location.search);
      if(q.get('error_description'))mudar({erro:traduzirErro({message:q.get('error_description')})});
      history.replaceState(null,'',location.pathname+location.hash)} // tira o código do endereço
    if(error)throw error;
    if(data.session&&data.session.user)await entrou(data.session.user);
    else mudar({status:'visitante'});
  }catch(e){
    console.warn('Conta: sem conexão agora',e);
    /* sem internet ao abrir: quem já entrou continua usando o que está neste aparelho */
    mudar({status:lerJ(K.dono,'')?'offline':'visitante'});
  }}

/* ---------- entrar, cadastrar, sair ---------- */
function traduzirErro(e){const m=String((e&&e.message)||e||'').toLowerCase();
  if(!navigator.onLine||/failed to fetch|network|load failed|networkerror/.test(m))return'Sem conexão com a internet. Confira o Wi-Fi ou os dados móveis e tente de novo.';
  if(/invalid login credentials/.test(m))return'E-mail ou senha incorretos. Confira e tente de novo.';
  if(/email not confirmed/.test(m))return'Você ainda não confirmou o e-mail. Abra a mensagem que enviamos (veja também a caixa de spam) e toque no link.';
  if(/already registered|already been registered|user already exists/.test(m))return'Esse e-mail já tem conta. Use "Entrar".';
  if(/password should be at least|password is too short|weak password/.test(m))return'Senha fraca. Use 6 caracteres ou mais, com letra, número e um caractere especial (como @ ou #).';
  if(/rate limit|too many|security purposes/.test(m))return'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if(/invalid email|unable to validate email|email address .* is invalid/.test(m))return'Esse e-mail parece estar escrito errado.';
  if(/signups not allowed|signup.*disabled/.test(m))return'Novos cadastros estão fechados no momento.';
  if(/provider is not enabled|unsupported provider/.test(m))return'Essa forma de entrar ainda não está disponível.';
  if(/same password|different from the old/.test(m))return'A nova senha precisa ser diferente da antiga.';
  if(/expired|invalid.*(token|code|flow)|code verifier/.test(m))return'Esse link expirou ou já foi usado. Peça um novo.';
  if(/session missing|not authenticated|no session/.test(m))return'Esse link expirou ou já foi usado. Peça um novo em "Esqueci minha senha".';
  if(/nascimento_no_futuro/.test(m))return'A data de nascimento não pode ser no futuro.';
  return'Não foi possível concluir agora. Tente de novo em instantes.'}
async function chamar(fn){
  try{const c=await obterCliente();const r=await fn(c);if(r&&r.error)return{ok:false,erro:traduzirErro(r.error),bruto:r.error};return{ok:true,...r}}
  catch(e){return{ok:false,erro:traduzirErro(e)}}}

let provedoresCache=null;
/* formas de entrar ligadas no Supabase (Google etc.) */
async function provedoresAtivos(){
  if(provedoresCache)return provedoresCache;
  try{const r=await fetch(URL_SUPABASE+'/auth/v1/settings',{headers:{apikey:CHAVE_PUBLICA}});const j=await r.json();
    provedoresCache=Object.entries(j.external||{}).filter(([k,v])=>v&&!['email','phone','anonymous_users'].includes(k)).map(([k])=>k)}
  catch(e){return[]}
  return provedoresCache}

const entrarComEmail=(email,senha)=>chamar(c=>c.auth.signInWithPassword({email:email.trim(),password:senha}));
/* cria a conta: sexo e nascimento vão junto e o banco já cria o perfil com eles */
async function cadastrar(nome,email,senha,{sexo,nasc}={}){
  nome=String(nome||'').trim().slice(0,30);
  const r=await chamar(c=>c.auth.signUp({email:email.trim(),password:senha,options:{data:{nome,sexo,nasc},emailRedirectTo:enderecoSite()}}));
  if(!r.ok)return r;
  const p={};if(nome)p.nome=nome;if(sexo==='f'||sexo==='m')p.sexo=sexo;if(D.ok(nasc))p.nasc=nasc;
  if(Object.keys(p).length)S.perfil(p); // o site já se ajusta (IMC, calorias, idade)
  /* sem sessão = falta confirmar o e-mail. Lista de identidades vazia = e-mail que já tinha conta. */
  const u=r.data&&r.data.user,jaExiste=!!(u&&Array.isArray(u.identities)&&u.identities.length===0);
  return{ok:true,confirmar:!(r.data&&r.data.session),jaExiste}}
const reenviarConfirmacao=email=>chamar(c=>c.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:enderecoSite()}}));
const entrarCom=prov=>chamar(c=>c.auth.signInWithOAuth({provider:prov,options:{redirectTo:enderecoSite()}}));
const esqueciSenha=email=>chamar(c=>c.auth.resetPasswordForEmail(email.trim(),{redirectTo:enderecoSite()}));
const trocarSenha=nova=>chamar(c=>c.auth.updateUser({password:nova}));

/* sai da conta: os registros saem deste aparelho, mas continuam na conta */
async function sair(){
  if(contarPend()&&navigator.onLine)await empurrar().catch(()=>{});
  const r=await chamar(c=>c.auth.signOut({scope:'local'}));
  limparAparelho();return r}
/* exclui a conta e tudo o que está nela */
async function excluirConta(){
  const r=await chamar(c=>c.rpc('excluir_minha_conta'));
  if(!r.ok)return r;
  await chamar(c=>c.auth.signOut({scope:'local'}));
  limparAparelho();return{ok:true}}
function limparAparelho(){
  clearTimeout(tEnviar);clearTimeout(tTentar);falhas=0;
  [K.dono,K.pend,K.curD,K.curA,K.ultima,K.perfil].forEach(tirar);
  pend={d:{},a:{}};S.limparAparelho();
  mudar({perfil:null,usuario:null,status:'visitante',pendentes:0,ultima:null,progresso:null})}
function saiuDeFora(){limparAparelho();location.reload()} // conta encerrada em outro lugar

/* ---------- mudanças feitas neste aparelho: vão sozinhas para a conta ---------- */
const ESPERA_MS=400;                          // junta cliques seguidos num envio só
const NOVAS_TENTATIVAS=[3,10,30,60,120];      // segundos entre tentativas, se falhar
let tEnviar=0,tTentar=0,falhas=0;
function aoGravarLocal(info){
  if(!info)return;
  if(info.dia)pend.d[info.dia]=++versao;
  if(info.apagou)info.apagou.forEach(k=>{pend.d[k]=++versao});
  if(info.perfil)pend.a.perfil=++versao;
  if(info.metas)pend.a.metas=++versao;
  if(info.tudo){pend.a.perfil=++versao;pend.a.metas=++versao}
  if(!info.dia&&!info.apagou&&!info.perfil&&!info.metas&&!info.tudo)return;
  salvarPend();
  if(!estado.usuario)return; // visitante: fica neste aparelho até entrar numa conta
  clearTimeout(tEnviar);tEnviar=setTimeout(enviarAgora,ESPERA_MS)}
/* envia o que está pendente. Se cair a internet, tenta de novo sozinho (3 s, 10 s, 30 s…) */
async function enviarAgora(){
  clearTimeout(tEnviar);clearTimeout(tTentar);
  if(!estado.usuario||!contarPend()||S.demo)return;
  if(sincronizando){await sincronizando;if(!contarPend())return}
  mudar({status:'salvando'});
  try{
    for(let i=0;i<5&&contarPend();i++)await empurrar(); // repete se chegarem mudanças durante o envio
    falhas=0;const agora=new Date().toISOString();gravarJ(K.ultima,agora);
    mudar({status:contarPend()?'salvando':'salvo',ultima:agora,erro:'',progresso:null});
    if(contarPend())tEnviar=setTimeout(enviarAgora,ESPERA_MS);
  }catch(e){
    console.warn('Envio para a conta',e);
    mudar({status:semRede(e)?'offline':'erro',erro:traduzirErro(e),progresso:null});
    const s=NOVAS_TENTATIVAS[Math.min(falhas++,NOVAS_TENTATIVAS.length-1)];
    tTentar=setTimeout(enviarAgora,s*1000)}}
const semRede=e=>!navigator.onLine||/failed to fetch|network|load failed|fetch/i.test(String((e&&e.message)||e));
/* fechando ou trocando de aba: envia na hora o que faltar */
function aoSair(){if(estado.usuario&&contarPend())enviarAgora()}

/* ---------- ao entrar ---------- */
async function entrou(usuario){
  mudar({usuario,erro:''});
  if(S.demo)S.sairDemo(); // entrou na conta: sai da demonstração
  const dono=lerJ(K.dono,'');
  if(dono&&dono!==usuario.id){S.limparAparelho();pend={d:{},a:{}};[K.curD,K.curA,K.perfil].forEach(tirar);estado.perfil=null}
  const primeiraVez=dono!==usuario.id;
  if(primeiraVez){
    /* o que já está neste aparelho (registrado sem conta) entra na conta, sem trocar o que a conta já tem */
    S.chaves().forEach(k=>{pend.d[k]=++versao});
    CHAVES.forEach(k=>{if(S.ajusteMexido(k))pend.a[k]=++versao});
    salvarPend()}
  const nome=usuario.user_metadata&&(usuario.user_metadata.nome||usuario.user_metadata.full_name||usuario.user_metadata.name);
  await sincronizar({primeiraVez});
  if(nome&&!S.d.perfil.nome)S.perfil({nome:String(nome).trim().split(/\s+/)[0].slice(0,30)});
  if(primeiraVez&&estado.status!=='offline'&&estado.status!=='erro')gravarJ(K.dono,usuario.id);
  /* conta sem sexo ou nascimento (ex.: entrou pelo Google): pede para completar, uma vez por aparelho */
  if(primeiraVez&&estado.perfil&&perfilIncompleto())location.hash='#conta?completar=1'}

/* ---------- sincronizar ---------- */
let sincronizando=null;
function sincronizar(op={}){
  if(!estado.usuario||S.demo)return Promise.resolve(); // na demonstração, a conta fica parada
  if(sincronizando)return sincronizando;
  sincronizando=(async()=>{
    try{
      /* conferência de fundo (voltar para a aba, a cada 3 min): silenciosa. "Salvando…" só se há algo a enviar */
      if(contarPend()||op.primeiraVez||estado.status!=='salvo')mudar({status:'salvando'});
      await puxar(op);await empurrar();await carregarPerfil();
      const agora=new Date().toISOString();gravarJ(K.ultima,agora);
      mudar({status:'salvo',ultima:agora,erro:'',progresso:null});
    }catch(e){
      console.warn('Sincronização',e);
      mudar({status:semRede(e)?'offline':'erro',erro:traduzirErro(e),progresso:null});
    }finally{
      sincronizando=null;
      if(estado.usuario&&contarPend()&&estado.status==='salvo'){clearTimeout(tEnviar);tEnviar=setTimeout(enviarAgora,ESPERA_MS)}
    }})();
  return sincronizando}
const falhou=r=>{if(r.error)throw r.error;return r.data};

/* traz da conta o que mudou desde a última vez */
async function puxar({primeiraVez=false}={}){
  const c=await obterCliente(),uid=estado.usuario.id;
  /* perfil e metas */
  const curA=lerJ(K.curA,null);
  let qa=c.from('ajustes').select('chave,valor,atualizado_em').eq('user_id',uid);
  if(curA&&!primeiraVez)qa=qa.gte('atualizado_em',new Date(Date.parse(curA)-SOBREPOR_MS).toISOString());
  const ajustes=falhou(await qa),rec={};let maxA=curA;
  for(const a of ajustes){if(!maxA||a.atualizado_em>maxA)maxA=a.atualizado_em;
    if(pend.a[a.chave]&&!primeiraVez)continue; // mudança deste aparelho ainda não enviada: ela vale
    rec[a.chave]=a.valor}
  if(Object.keys(rec).length){
    if(rec.perfil&&estado.perfil){rec.perfil={...rec.perfil};delete rec.perfil.sexo;delete rec.perfil.nasc} // quem manda nesses dois é o perfil da conta
    S.aplicarAjustes(rec);
    for(const k of Object.keys(rec))delete pend.a[k]; // na primeira vez, o que a conta já tinha vale
    salvarPend()}
  if(maxA)gravarJ(K.curA,maxA);
  /* dias, em páginas (contas com muitos anos de registros) */
  let cur=primeiraVez?null:lerJ(K.curD,null);
  const desde=cur?new Date(Date.parse(cur.t)-SOBREPOR_MS).toISOString():null;
  let chave=null,lidas=0;
  for(;;){
    let q=c.from('dias').select('data,valor,apagado,atualizado_em').eq('user_id',uid).order('atualizado_em',{ascending:true}).order('data',{ascending:true}).limit(PAGINA);
    if(chave)q=q.or(`atualizado_em.gt."${chave[0]}",and(atualizado_em.eq."${chave[0]}",data.gt."${chave[1]}")`);
    else if(desde)q=q.gte('atualizado_em',desde);
    const linhas=falhou(await q);
    if(!linhas.length)break;
    const vivos={},apagados=[];
    for(const l of linhas){
      if(pend.d[l.data]&&!primeiraVez)continue; // mudança deste aparelho ainda não enviada
      if(primeiraVez)delete pend.d[l.data];     // o dia que a conta já tem vale
      if(l.apagado)apagados.push(l.data);else vivos[l.data]=l.valor}
    S.aplicarDias(vivos,apagados);
    lidas+=linhas.length;const u=linhas[linhas.length-1];chave=[u.atualizado_em,u.data];
    if(!cur||u.atualizado_em>cur.t)cur={t:u.atualizado_em};
    if(lidas>=PAGINA)mudar({progresso:{tipo:'baixando',feitos:lidas}}); // só contas grandes mostram andamento
    if(linhas.length<PAGINA)break}
  if(primeiraVez)salvarPend();
  if(cur)gravarJ(K.curD,cur)}

/* envia para a conta o que foi mudado neste aparelho */
let empurrando=null;
function empurrar(){
  if(!estado.usuario)return Promise.resolve();
  if(empurrando)return empurrando;
  empurrando=(async()=>{
    const c=await obterCliente(),uid=estado.usuario.id,total=contarPend();let feitos=0;
    for(;;){
      const ks=Object.keys(pend.d).slice(0,LOTE);if(!ks.length)break;
      const snap=ks.map(k=>pend.d[k]);
      /* dia que não existe mais vai como "apagado", para os outros aparelhos também apagarem */
      const linhas=ks.map(k=>{const d=S.dia(k);return d?{user_id:uid,data:k,valor:d,apagado:false}:{user_id:uid,data:k,valor:{},apagado:true}});
      falhou(await c.from('dias').upsert(linhas,{onConflict:'user_id,data'}));
      ks.forEach((k,i)=>{if(pend.d[k]===snap[i])delete pend.d[k]});
      salvarPend();feitos+=ks.length;
      if(total>LOTE)mudar({progresso:{tipo:'enviando',feitos,total}})}
    const ch=Object.keys(pend.a);
    if(ch.length){const snap=ch.map(k=>pend.a[k]);
      const linhas=ch.filter(k=>CHAVES.includes(k)).map(k=>({user_id:uid,chave:k,valor:S.valorAjuste(k)}));
      if(linhas.length)falhou(await c.from('ajustes').upsert(linhas,{onConflict:'user_id,chave'}));
      ch.forEach((k,i)=>{if(pend.a[k]===snap[i])delete pend.a[k]});salvarPend()}
  })().finally(()=>{empurrando=null});
  return empurrando}

/* ---------- perfil da conta: sexo e data de nascimento (1 mudança por dia) ---------- */
const DIA_MS=864e5;
const perfilIncompleto=()=>!estado.perfil||!estado.perfil.sexo||!estado.perfil.nasc;
/* quando sexo e nascimento podem mudar de novo (null = já pode) */
function proximaMudancaPerfil(){const t=Date.parse((estado.perfil&&estado.perfil.alterado_em)||'');return isFinite(t)&&t+DIA_MS>Date.now()?new Date(t+DIA_MS):null}
function aplicarPerfil(p){
  /* o perfil da conta manda no sexo e no nascimento usados nos cálculos */
  const q={};if(p&&p.sexo&&S.d.perfil.sexo!==p.sexo)q.sexo=p.sexo;if(p&&p.nasc&&S.d.perfil.nasc!==p.nasc)q.nasc=p.nasc;
  if(Object.keys(q).length)S.aplicarAjustes({perfil:q});
  if(mesmo(estado.perfil,p)&&lerJ(K.perfil,null))return; // nada mudou
  gravarJ(K.perfil,p);mudar({perfil:p})}
const CAMPOS_PERFIL='sexo,nasc,alterado_em,criado_em';
/* lê o perfil da conta (se não existir, cria um vazio) */
async function carregarPerfil(){
  if(!estado.usuario)return;
  const c=await obterCliente();
  let p=falhou(await c.from('perfis').select(CAMPOS_PERFIL).eq('user_id',estado.usuario.id).maybeSingle());
  if(!p)p=falhou(await c.from('perfis').insert({user_id:estado.usuario.id}).select(CAMPOS_PERFIL).single());
  aplicarPerfil(p)}
const atualizarPerfil=()=>carregarPerfil().then(()=>({ok:true}),e=>({ok:false,erro:traduzirErro(e)}));
/* muda sexo e nascimento. O banco só deixa uma mudança a cada 24 horas. */
async function salvarPerfil({sexo,nasc}){
  if(!estado.usuario)return{ok:false,erro:'Entre na sua conta para mudar o perfil.'};
  if(sexo!=='f'&&sexo!=='m')return{ok:false,erro:'Escolha o sexo biológico.'};
  if(!D.ok(nasc)||nasc>D.hoje()||nasc<'1900-01-01')return{ok:false,erro:'Escolha sua data de nascimento.'};
  const p=estado.perfil;
  if(p&&p.sexo===sexo&&p.nasc===nasc)return{ok:true,igual:true};
  const r=await chamar(c=>c.from('perfis').update({sexo,nasc}).eq('user_id',estado.usuario.id).select(CAMPOS_PERFIL).single());
  if(!r.ok){
    if(/perfil_um_por_dia/.test((r.bruto&&r.bruto.message)||'')){
      const quando=new Date(r.bruto.hint||Date.now()+DIA_MS);
      await carregarPerfil().catch(()=>{});
      return{ok:false,travado:true,liberaEm:quando,erro:`Você já mudou seu perfil nas últimas 24 horas. Poderá mudar de novo ${textoQuando(quando)}.`}}
    return r}
  aplicarPerfil(r.data);return{ok:true}}
/* "hoje às 14:30", "amanhã às 09:05" ou "em 12/12 às 09:05" */
function textoQuando(d){const hora=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  const dia=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),dif=Math.round((dia(d)-dia(new Date()))/DIA_MS);
  return dif<=0?`hoje às ${hora}`:dif===1?`amanhã às ${hora}`:`em ${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})} às ${hora}`}

/* ---------- lembrete para entrar (visitante) ---------- */
const DIAS_LEMBRETE=[3,7,15,30];
const diasLembrete=()=>{const v=lerJ(K.lembrete,7);return v===0?0:DIAS_LEMBRETE.includes(v)?v:7};
function deveLembrarConta(){
  if(estado.usuario||temSessaoGuardada())return false;
  const dias=diasLembrete();if(!dias)return false; // a pessoa escolheu "não lembrar"
  const ult=lerJ(K.lembrada,0);if(!ult){gravarJ(K.lembrada,Date.now());return false} // conta a partir do primeiro uso
  return Date.now()-ult>=dias*DIA_MS}
const adiarLembreteConta=()=>gravarJ(K.lembrada,Date.now());
const mudarLembrete=d=>{gravarJ(K.lembrete,d);gravarJ(K.lembrada,Date.now())};

CF.N={
  get estado(){return estado},
  logado:()=>!!estado.usuario,
  temSessao:()=>temSessaoGuardada()||voltandoDoLogin(),
  assinar(fn){assinantes.add(fn);return()=>assinantes.delete(fn)},
  iniciar,traduzirErro,provedoresAtivos,entrarComEmail,cadastrar,reenviarConfirmacao,entrarCom,esqueciSenha,trocarSenha,
  sair,excluirConta,sincronizar,salvarAgora:()=>sincronizar(),
  perfilIncompleto,proximaMudancaPerfil,atualizarPerfil,salvarPerfil,textoQuando,
  DIAS_LEMBRETE,diasLembrete,deveLembrarConta,adiarLembreteConta,mudarLembrete,
  /* usado só nos testes automáticos (simula o servidor sem criar contas de verdade) */
  _teste:{usarCliente(c){cliente=c;carregando=Promise.resolve(c)},entrou:u=>entrou(u),aoSair:()=>aoSair()}
};
iniciar();
})(window.CF);
