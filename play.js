(() => {
  'use strict';
  const {list,cap}=MumbaiGames;
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('akg.'+key))??fallback;}catch{return fallback;}};
  const save=(key,v)=>{try{localStorage.setItem('akg.'+key,JSON.stringify(v));}catch{}};
  const modes=['Relaxed','Normal','Turbo'];
  const names=['can-control','chronosrt','sensorless-foc','predictive-control','secure-charging','requiem'];
  let records=read('records',{}), sound=read('sound',true),mode=cap(Number(read('speed',1)),0,2);
  const overlay=document.createElement('dialog');
  overlay.className='machine';
  overlay.setAttribute('aria-labelledby','cab-title');
  overlay.innerHTML=`
    <div class="cab-top"><div><small id="cab-project"></small><h2 id="cab-title"></h2></div>
    <div class="cab-menu"><button class="snd"></button><button class="pause">Pause</button><button class="cab-close" aria-label="Close arcade">×</button></div></div>
    <div class="meters" role="status"></div>
    <div class="screen"><canvas width="1280" height="720" aria-label="Arcade playfield"></canvas><div class="feedback"></div></div>
    <div class="gamepad"></div>
    <div class="mission"></div>
    <div class="cab-foot"><span class="key-tip"></span><button class="practice">Practice puzzle</button><button class="retry-run">Restart</button></div>`;
  document.body.append(overlay);
  const view=$('.screen canvas'),pad=$('.gamepad'),bar=$('.meters'),mission=$('.mission'),pause=$('.pause'),feedback=$('.feedback');
  const tiles=$('.tiles');
  const genre=['Lane runner','Survival','Tracking','Strategy','Time management','Rhythm','Sports'];
  if(tiles){
    tiles.innerHTML=list.map((g,i)=>`<button class="cartridge" data-launch="${i}"><canvas width="640" height="360" aria-hidden="true"></canvas><span><small>${genre[i]}</small><b>${g.name}</b></span><i>▶</i></button>`).join('');
    const demos=all('.cartridge').map((el,i)=>{
      let s=list[i].make(()=>.41);
      if(i===0){s.progress=.33;s.hops=2;s.hazard=2;}
      if(i===1){s.history=Array.from({length:85},(_,i)=>35+1.6*Math.sin(i*.18));}
      if(i===2){s.rotor=.15;s.field=1.4;}
      if(i===5)s.t=5.6;
      if(i===6){s.input(4);for(let n=0;n<46;n++)s.tick(1/120);}
      return {i,canvas:el.querySelector('canvas'),s};
    });
    function paint(){demos.forEach(({canvas,i,s})=>MumbaiScreen(canvas,i,s));}
    paint();document.fonts.ready.then(paint);
    // Run one silent preview on hover or keyboard focus. Never touch the score.
    demos.forEach(({canvas,i,s})=>{
      const tile=canvas.parentElement;
      let frame,previous;
      function stop(){
        cancelAnimationFrame(frame);
        MumbaiScreen(canvas,i,s);
      }
      function preview(){
        if(quiet.matches||overlay.open)return;
        stop();
        const run=list[i].make(()=>.41);
        if(i===1)run.input(0);
        if(i===4)[0,1,1,2,2,2].forEach(b=>run.input(b));
        if(i===5)run.t=2;
        if(i===6){run.input(3);run.input(4);}
        previous=performance.now();
        function animate(now){
          if(overlay.open||run.done||document.hidden||quiet.matches||run.t>8)return stop();
          const elapsed=now-previous;
          if(elapsed>=40){
            previous=now;
            if(i===0)run.point(108+212*run.route.indexOf(run.target));
            if(i===2)run.point(320+98*Math.cos(run.target),177+98*Math.sin(run.target));
            if(i===3 && run.t>=run.pos[0]+3 && run.pos[0]<3){
              run.input(run.t===0?0:6);run.input(7);
            }
            if(i===5)run.notes.forEach(n=>{if(!n.gone&&!n.noise&&run.t>=n.at)run.input(n.lane);});
            if(i===6&&!run.flight)run.input(4);
            for(let k=0;k<Math.min(12,Math.round(elapsed*.12));k++)run.tick(1/120);
            MumbaiScreen(canvas,i,run);
          }
          frame=requestAnimationFrame(animate);
        }
        frame=requestAnimationFrame(animate);
      }
      tile.onpointerenter=e=>{if(e.pointerType==='mouse')preview();};
      tile.onpointerleave=tile.onblur=stop;
      tile.onfocus=()=>{if(tile.matches(':focus-visible'))preview();};
    });
    $('.forward').onclick=()=>tiles.scrollBy({left:tiles.firstChild.offsetWidth+18,behavior:quiet.matches?'instant':'smooth'});
    $('.backward').onclick=()=>tiles.scrollBy({left:-tiles.firstChild.offsetWidth-18,behavior:quiet.matches?'instant':'smooth'});
  }
  all('.lab').forEach(lab=>{
    const i=names.indexOf(lab.dataset.model);
    if(i<0)return;
    const launch=document.createElement('button');
    launch.className='full-game';launch.dataset.launch=i;
    launch.innerHTML='<span>Play '+list[i].name+'</span><span>Arcade ↗</span>';
    lab.prepend(launch);
  });
  const key=(id,m=mode)=>id+'-'+(id===3?'turn':m);
  function scores(){
    let n=0;
    list.forEach(({index:i})=>{
      const done=[0,1,2].some(m=>records[key(i,m)]?.win);
      if(done)n++;
      all('[data-launch="'+i+'"]').forEach(el=>el.classList.toggle('beaten',done));
    });
    if($('#cleared'))$('#cleared').textContent=n+' / 7 cleared';
  }
  scores();
  function refresh(){
    records=read('records',records);
    scores();
  }
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',event=>{if(event.key==='akg.records')refresh();});
  let state,game,screen='closed',last=0,frame,bank=0,drag=null;
  let lastMsg='';
  function bell(i){
    if(!sound||!i)return;
    const ctx=soundContext();if(!ctx)return;
    const o=ctx.createOscillator(),a=ctx.createGain(),now=ctx.currentTime;
    o.frequency.value=i<0?115:[261.63,293.66,329.63,392,440,523.25][(i-1)%6];o.type=i<0?'sawtooth':'triangle';
    o.connect(a).connect(ctx.destination);
    a.gain.setValueAtTime(.0001,now);
    a.gain.linearRampToValueAtTime(i<0 ? .03 : .12,now+.009);a.gain.exponentialRampToValueAtTime(.0001,now+.28);
    o.start();o.stop(now+.3);
  }
  function setSound(){
    $('.snd').textContent=sound?'Sound on':'Muted';
    $('.snd').setAttribute('aria-pressed',String(sound));
  }
  $('.snd').onclick=()=>{sound=!sound;save('sound',sound);setSound();bell(2);};
  setSound();
  function draw(){
    const s=state,i=game.index;
    MumbaiScreen(view,i,s);
    const time=t=>Math.max(0,Math.ceil(t-s.t))+'s';
    const third=['Strikes left '+s.lives,Math.ceil(s.health)+'% health',Math.floor(s.locked)+'s / 26s','Power '+s.fuel,'Strikes left '+s.lives,'Mistakes left '+s.lives,s.made+' made'][i];
    const second=['Gate '+Math.min(12,s.hops+1)+'/12',time(50),time(48),'Map '+Math.min(3,s.level+1)+'/3',s.served+' / 10 cars',s.caught+' / 36',s.shots+' / 10 shots'][i];
    const status='<span>'+s.score+' pts</span><span>'+second+'</span><span>'+third+'</span>';
    if(bar.innerHTML!==status)bar.innerHTML=status;
    const hint=s.flash>0?s.hint:'';
    if(hint!==lastMsg){feedback.textContent=lastMsg=hint;feedback.classList.toggle('ouch',!s.good);}
    if(i===3)Array.from(pad.children).forEach((b,j)=>b.classList.toggle('lit',j===s.preview));
    if(i===4)Array.from(pad.children).slice(0,3).forEach((b,j)=>{
      const label=s.cars[j].empty?'Done':(j+1)+' · '+s.cars[j].level*10+' kW';
      if(b.textContent!==label)b.textContent=label;
    });
    if(s.chime){
      bell(s.chime);
      if(!quiet.matches){
        const target=s.good?bar.firstChild:feedback;
        target.animate([{scale:1},{scale:1.12},{scale:1}],{duration:230});
      }
      s.chime=0;
    }
  }
  function update(now){
    if(screen!=='playing')return;
    const rate=game.index===3?1:[.68,1,1.28][mode];
    bank+=Math.min(.1,(now-last)/1000)*rate;last=now;
    while(bank>=1/120&&!state.done){state.tick(1/120);bank-=1/120;}
    draw();
    if(state.done){end();return;}
    frame=requestAnimationFrame(update);
  }
  function setScreen(next){
    screen=next;overlay.dataset.screen=next;
    cancelAnimationFrame(frame);
    drag=null;state.release?.();
    all('.prize').forEach(spark=>spark.remove());
    all('.gamepad button').forEach(b=>{b.disabled=next!=='playing';b.classList.remove('press');});
    pause.hidden=next!=='playing';
    $('.practice').hidden=game.index===6||next==='playing';
    $('.retry-run').hidden=next==='ready'||next==='ended';
    $('.key-tip').textContent=game.keys;
    overlay.scrollTop=0;
  }
  function start(){
    if(sound)soundContext();
    setScreen('playing');mission.replaceChildren();
    last=performance.now();bank=0;frame=requestAnimationFrame(update);
    view.focus({preventScroll:true});
  }
  function action(label,fn,primary=true){
    const el=document.createElement('button');el.textContent=label;
    if(primary)el.className='cab-go';
    el.onclick=fn;mission.append(el);return el;
  }
  function ready(){
    state=game.make(Math.random);setScreen('ready');draw();
    const i=game.index;
    mission.innerHTML='<p>'+game.goal+'</p>';
    if(i!==3){
      const select=document.createElement('select');
      select.setAttribute('aria-label','Game speed');
      select.innerHTML=modes.map(m=>'<option>'+m+'</option>').join('');
      select.selectedIndex=mode;
      select.onchange=()=>{mode=select.selectedIndex;save('speed',mode);record();};
      mission.append(select);
    }
    const best=document.createElement('span');best.className='best';mission.append(best);
    function record(){best.textContent='Best '+(records[key(i)]?.points||0);}
    record();
    action('Start game',start).focus({preventScroll:true});
  }
  function end(){
    setScreen('ended');const id=game.index,k=key(id),old=records[k];
    records[k]={points:Math.max(state.score,old?.points||0),win:state.win||!!old?.win};
    save('records',records);scores();
    mission.innerHTML='<p><strong>'+(state.win?'Cleared':'Run over')+' · '+state.score+' pts</strong> '+state.result+'</p>';
    action('Play again',()=>{ready();start();}).focus({preventScroll:true});
    action('Next game',()=>launch((id+1)%7),false);
    if(id<6){
      const link=document.createElement('a');link.href='project-'+names[id]+'.html';link.textContent='Read guide ↗';mission.append(link);
    }
    if(state.win&&!quiet.matches){
      for(let j=0;j<30;j++){
        const spark=document.createElement('i');
        spark.className='prize';
        spark.style.left=(j*37%100)+'%';
        spark.style.background=['#ffcb53','#74f7d0','#f797b9','#d3beff'][j%4];
        view.parentElement.append(spark);
        const fall=spark.animate([{transform:'translateY(-15px)'},{transform:'translateY(420px) rotate(320deg)'}],
          {duration:950+Math.random()*800,delay:Math.random()*320,easing:'ease-in'});
        fall.onfinish=()=>spark.remove();
      }
    }
    bell(state.win?6:-1);
  }
  function hold(){
    if(screen!=='playing')return;
    setScreen('paused');mission.innerHTML='<p>'+game.goal+'</p>';
    action('Resume',start).focus({preventScroll:true});
  }
  function press(j){
    if(screen!=='playing'||state.done)return;
    state.input(j);
    const b=pad.children[j];
    if(!quiet.matches)b.animate([{transform:'translateY(3px)',background:'#ed9962'},{transform:'translateY(0)'}],{duration:170});
    if(game.index===3||game.index===4)bell(j%4+1);
  }
  function launch(i){
    game=list[i];
    document.dispatchEvent(new Event('arcade-open'));
    all('.lab').forEach(l=>l.stop?.());
    $('#cab-project').textContent=game.project+' / '+genre[i];
    $('#cab-title').textContent=game.name;
    overlay.dataset.id=i;
    if(!overlay.open)overlay.showModal();
    pad.replaceChildren();
    game.buttons.forEach((label,j)=>{
      const b=document.createElement('button');b.textContent=label;
      b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);press(j);};
      b.onlostpointercapture=()=>state.release?.();
      b.onclick=e=>{if(e.detail===0)press(j);};
      pad.append(b);
    });
    ready();
  }
  $('.cab-close').onclick=()=>overlay.close();
  overlay.onclose=()=>{
    if(overlay.open)return;
    screen='closed';cancelAnimationFrame(frame);
    if(location.hash.match(/^#play-[0-6]$/))history.replaceState(null,'',location.pathname+location.search);
  };
  $('.practice').onclick=()=>{
    const id=game.index;
    overlay.close();
    const b=$('.lab[data-model="'+names[id]+'"] [data-play]')||$('.stops [data-play="'+id+'"]');
    if(b)b.click();else location.href='project-'+names[id]+'.html#practice';
  };
  $('.retry-run').onclick=ready;
  pause.onclick=hold;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hold();});
  window.addEventListener('blur',hold);
  window.addEventListener('pagehide',()=>{if(overlay.open)overlay.close();});
  document.addEventListener('keydown',e=>{
    if(!overlay.open||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='p'&&!e.repeat&&['playing','paused'].includes(screen)){
      if(screen==='playing')hold();else start();return;
    }
    if(screen!=='playing')return;
    const j=game.codes.indexOf(e.key.length===1?e.key.toLowerCase():e.key);
    if(j===-1)return;
    e.preventDefault();
    if(!e.repeat||game.index===6)press(j);
  });
  document.addEventListener('keyup',e=>{
    if(screen==='playing'&&game.codes.includes(e.key))state.release?.();
  });
  view.tabIndex=0;
  function pointer(e){
    if(screen!=='playing'||state.done)return;
    const r=view.getBoundingClientRect();
    state.point?.((e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height);
  }
  view.onpointerdown=e=>{
    if(screen!=='playing')return;
    view.setPointerCapture(e.pointerId);drag=e.pointerId;pointer(e);
  };
  view.onpointermove=e=>{if(e.pointerId===drag&&[2,6].includes(game.index))pointer(e);};
  view.onlostpointercapture=()=>drag=null;
  all('[data-launch]').forEach(b=>b.onclick=()=>launch(+b.dataset.launch));
  const surprise=$('#surprise');
  if(surprise)surprise.onclick=()=>launch(Math.floor(Math.random()*7));
  $('.court')?.addEventListener('click',()=>launch(6));
  if(location.hash==='#practice')$('.lab [data-play]')?.click();
  function deepLink(){
    if(location.hash.match(/^#play-[0-6]$/))launch(+location.hash.slice(-1));
  }
  window.addEventListener('hashchange',deepLink);
  deepLink();
})();
