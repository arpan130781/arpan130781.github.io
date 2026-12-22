(() => {
  const $=s=>document.querySelector(s);
  const city=$('.city'),port=$('.viewport'),pins=[...city.querySelectorAll('.pin')],bot=$('.traveller');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0;
  function visit(i,scroll=false){
    index=i;
    const p=pins[i];
    bot.style.left=(100*p.offsetLeft/city.offsetWidth)+'%';
    bot.style.top=p.style.getPropertyValue('--y');
    if(scroll)port.scrollTo({left:p.offsetLeft-port.clientWidth/2,behavior:quiet.matches?'instant':'smooth'});
  }
  pins.forEach((p,i)=>{
    p.onfocus=()=>visit(i,p.matches(":focus-visible"));
    p.onpointerenter=e=>{if(e.pointerType==='mouse')visit(i);};
  });
  port.onkeydown=e=>{
    const dx={ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4}[e.key];
    if(dx){
      e.preventDefault();
      const next=e.target===port?index:(index+dx+8)%8;
      pins[next].focus({preventScroll:true});
    }
  };
  document.querySelectorAll('.pan button').forEach((b,i)=>b.onclick=()=>{
    port.scrollBy({left:(i?1:-1)*port.clientWidth,behavior:quiet.matches?'instant':'smooth'});
  });
  const planet=$('.planet-song'),orbit=$('.orbit');
  planet.onclick=()=>orbit.click();
  new MutationObserver(()=>planet.setAttribute('aria-label',orbit.getAttribute('aria-label'))).observe(orbit,{attributes:true,attributeFilter:['aria-label']});
  // Paint small moving details in the same coordinate space as the two maps.
  const c=$('#weather').getContext('2d');
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h);};
  const tau=2*Math.PI;
  function paint(t){
    c.clearRect(0,0,1672,941);
    const night=document.documentElement.dataset.theme==='dark';
    if(night){
      for(let i=0;i<44;i++){
        const x=11+(i*359)%1628,y=4+(i*67)%113;
        c.globalAlpha=.5+.5*Math.sin(t*2.2+i*19);
        rect(x,y,4,4,'#fffdd8');if(i%5===0){rect(x-3,y+1,10,2,'white');rect(x+1,y-3,2,10,'white');}
      }
      c.globalAlpha=1;
      const beam=c.createLinearGradient(1498,0,980,0);
      beam.addColorStop(0,'#ffefacaa');beam.addColorStop(1,'#fff5a600');
      c.save();c.translate(1498,487);c.scale(Math.cos(.73*t),1);c.translate(-1498,-487);
      c.fillStyle=beam;c.beginPath();c.moveTo(1498,487);c.lineTo(968,396);c.lineTo(968,522);c.fill();c.restore();
    }else{
      for(let i=0;i<6;i++){
        const x=(t*34+i*29+80)%1940-160,y=42+Math.sin(t*.8+i*2)*11+i%3*9;
        const dy=Math.round(Math.cos(t*6+i)*4);
        rect(x,y,6,3,'#283565');rect(x-5,y+dy,6,3,'#283565');rect(x+6,y+dy,6,3,'#283565');
      }
    }
    for(let i=0;i<16;i++){
      const p=((t*.21)+i/8)%1;
      c.globalAlpha=(1-p)*.55;
      const x=(i<8?213:262)+50*p+5*Math.sin(p*8+i),y=148-p*116;
      rect(x-6*p,y,8+19*p,7+15*p,night?'#928bb8':'#fff3e6');
    }
    c.globalAlpha=1;
    for(let i=0;i<42;i++){
      const x=(i*213+15*t)%1664,y=855+i*37%83;
      c.globalAlpha=.3+.3*Math.sin(i*57+t*3);
      rect(x,y,6+8*(i%3),3,night?'#ffe2b4':'#ffffff');
    }
    c.globalAlpha=1;
    for(const [x,y] of [[1051,155],[1558,132],[1101,52],[1124,52]])if(Math.sin(t*4)>0)rect(x-3,y-4,7,7,'#ff795a');
    const dx=(t*55)%1870-80;
    if(dx<1670){
      rect(dx,179,45,6,'#233365');rect(dx+6,170,31,8,night?'#ffb248':'#fdf0bf');rect(dx+10,165,10,6,'#e25938');
      for(let i=0;i<3;i++)rect(dx+10+i*8,172,4,3,'#365084');
      rect(dx-22,185,58,2,'#ffeaba9c');
    }
  }
  let stopped=quiet.matches,show=true,frame,last=0,clock=0;
  const button=$('#still');
  function draw(ms){
    if(ms-last>40){clock+=Math.min(70,ms-last)/1000;last=ms;paint(clock);}
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    cancelAnimationFrame(frame);
    city.classList.toggle('stopped',stopped);
    button.textContent=stopped?'▶':'Ⅱ';
    button.title=stopped?'Animate map':'Pause map motion';
    button.setAttribute('aria-label',button.title);
    if(!stopped&&show&&!document.hidden&&!document.querySelector("dialog[open]"))frame=requestAnimationFrame(draw);
    else c.clearRect(0,0,1672,941);
  }
  button.onclick=()=>{stopped=!stopped;sync();};
  quiet.onchange=e=>{stopped=e.matches;sync();};
  document.querySelectorAll('dialog').forEach(dialog=>{
    new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([e])=>{show=e.isIntersecting;sync();}).observe(city);
  sync();
})();
