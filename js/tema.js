/* Aplica o tema salvo antes de a página aparecer (evita piscar). O padrão é o escuro. */
try{var t=localStorage.getItem('cf-theme');document.documentElement.dataset.theme=t==='light'?'light':'dark';if(localStorage.getItem('cf-3d')==='off')document.documentElement.classList.add('lite')}catch(e){}
