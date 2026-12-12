/* Primeiros passos: na primeira visita, explica o site em 3 passos e recomenda criar uma conta.
   A pessoa pode pular; a tela não aparece de novo neste aparelho. */
(function(){
  const CF=window.CF,N=CF.N,S=CF.S;
  const CHAVE='cf-primeiros-passos';
  const m=document.getElementById('pp');if(!m)return;
  const visto=()=>{try{return!!localStorage.getItem(CHAVE)}catch(e){return true}};
  const marcar=()=>{try{localStorage.setItem(CHAVE,String(Date.now()))}catch(e){}};
  let antes=null;
  function fechar(acao){
    if(m.hidden)return;marcar();
    m.classList.remove('open');document.body.classList.remove('lock');m.hidden=true;
    removeEventListener('keydown',tecla,true);
    if(acao==='criar')location.hash='#conta?modo=criar';
    else if(acao==='entrar')location.hash='#conta';
    else if(antes&&antes.focus)antes.focus({preventScroll:true});
  }
  function tecla(e){
    if(m.hidden)return;
    if(e.key==='Escape'){e.preventDefault();fechar('pular');return}
    if(e.key!=='Tab')return; // mantém o foco dentro da tela
    const f=[...m.querySelectorAll("button")].filter(b=>b.offsetParent);if(!f.length)return;
    const i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
  }
  function abrir(){
    antes=document.activeElement;m.hidden=false;document.body.classList.add('lock');
    void m.offsetWidth;m.classList.add('open');
    addEventListener('keydown',tecla,true);
    m.querySelector('[data-pp="criar"]').focus({preventScroll:true});
  }
  m.addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(b)fechar(b.dataset.pp)});
  CF.primeirosPassos={abrir,visto};
  // só para quem chega pela primeira vez, sem conta e sem estar entrando/na demonstração
  const pular=()=>visto()||N.logado()||N.temSessao()||S.demo||/^#(conta|termos|esqueci|entrar|login|criar)/.test(location.hash);
  if(pular())return;
  setTimeout(()=>{if(!pular())abrir()},600);
})();
