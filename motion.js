(() => {
  'use strict';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const reading=document.createElement('div');
  reading.className='page-line';
  reading.setAttribute('aria-hidden','true');
  document.body.append(reading);
  let scheduled=false;
  function update(){
    scheduled=false;
    const range=document.documentElement.scrollHeight-innerHeight;
    reading.style.transform='scaleX('+(range>0?Math.max(0,Math.min(1,scrollY/range)):0)+')';
  }
  function schedule(){
    if(!scheduled){ scheduled=true;requestAnimationFrame(update); }
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  new ResizeObserver(schedule).observe(document.body);
  schedule();
  // Content stays readable with scripts disabled and when jumping to anchors.
  if('IntersectionObserver' in window){
    const appear=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries) {
        if(!isIntersecting)continue;
        if(!quiet.matches && !target.matches(':target') && target.getBoundingClientRect().top>0){
          target.animate([{opacity:.12,translate:'0 22px'},{opacity:1,translate:'0 0'}],
            {duration:520,easing:'cubic-bezier(.19,.8,.28,1)'});
        }
        appear.unobserve(target);
      }
    },{threshold:0});
    document.querySelectorAll('.lesson,.instrument,.story-copy,.bench,.note-map,.project,.about-grid>div,.contact .wrap,.experiment,.case-content section,.result').forEach(el=>appear.observe(el));
  }
  document.addEventListener('click',e=>{
    if(quiet.matches || !(e.target instanceof Element))return;
    const target=e.target.closest('button,a');
    if(!target||target.disabled)return;
    if(target.closest('dialog')){
      target.animate([{scale:.95},{scale:1}],{duration:180,easing:'ease-out'});
      return;
    }
    const parent=document.body;
    const r=target.getBoundingClientRect();
    const ring=document.createElement('i');
    ring.className='touch-wave';
    ring.setAttribute('aria-hidden','true');
    ring.style.left=(e.detail?e.clientX:r.left+r.width/2)+'px';
    ring.style.top=(e.detail?e.clientY:r.top+r.height/2)+'px';
    parent.append(ring);
    ring.addEventListener('animationend',()=>ring.remove(),{once:true});
    setTimeout(()=>ring.remove(),650);
  },true);

  const court=document.querySelector('.court');
  if(!court)return;
  const ball=court.querySelector('.basketball'), net=court.querySelector('.netting');
  let frame;
  function shoot(){
    cancelAnimationFrame(frame);
    const start=performance.now();
    function move(now){
      const t=Math.min(1,Math.max(0,(now-start)/1010));
      const x=52+272*t;
      // A parabolic shot, then a short drop through the rim.
      const y=145-68*t-305*t*(1-t);
      const tail=Math.min(1,Math.max(0,(now-start-1010)/410));
      ball.setAttribute('transform','translate('+x+' '+(y+86*tail)+') rotate('+(-470*t)+')');
      net.setAttribute('transform','translate(0 '+(Math.sin(tail*Math.PI)*7)+')');
      if(tail<1)frame=requestAnimationFrame(move);
      else {
        ball.setAttribute('transform','translate(52 145)');
        net.removeAttribute('transform');
      }
    }
    if(!quiet.matches)frame=requestAnimationFrame(move);
    else court.querySelector('small').textContent='Swish!';
  }
  court.onclick=shoot;
})();
