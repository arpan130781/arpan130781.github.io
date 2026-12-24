(() => {
  const key='arpan-portfolio-theme';
  const preference=matchMedia('(prefers-color-scheme: dark)');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const html=document.documentElement;
  let saved,transition,cleanup;
  try{saved=localStorage.getItem(key);}catch{}
  const valid=v=>v==='light'||v==='dark';
  let explicit=valid(saved);
  let theme=explicit?saved:(preference.matches?'dark':'light');
  function apply(){
    html.dataset.theme=theme;
    html.style.colorScheme=theme;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=theme==='dark'?'#10171f':'#f8fafb';
    document.querySelectorAll('.theme-toggle').forEach(button=>{
      button.title=theme==='dark'?'Light theme':'Dark theme';
      button.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme');
      button.setAttribute('aria-pressed',String(theme==='dark'));
    });
  }
  function change(next){
    if(next===theme)return;
    theme=next;
    transition?.skipTransition();
    clearTimeout(cleanup);
    if(quiet.matches||document.hidden){apply();return;}
    if(document.startViewTransition){
      const current=transition=document.startViewTransition(apply);
      current.finished.then(()=>{if(transition===current)transition=null;});
    }else{
      html.classList.add('shifting');
      void html.offsetWidth;
      apply();
      cleanup=setTimeout(()=>html.classList.remove('shifting'),1050);
    }
  }
  apply();
  document.addEventListener('DOMContentLoaded',()=>{
    apply();
    document.querySelectorAll('.theme-toggle').forEach(b=>b.onclick=()=>{
      explicit=true;change(theme==='dark'?'light':'dark');
      try{localStorage.setItem(key,theme);}catch{}
    });
  });
  preference.addEventListener('change',e=>{if(!explicit)change(e.matches?'dark':'light');});
  window.addEventListener('storage',e=>{
    if(e.key!==key)return;
    explicit=valid(e.newValue);change(explicit?e.newValue:preference.matches?'dark':'light');
  });
})();
