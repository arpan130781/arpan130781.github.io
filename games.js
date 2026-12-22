// Six short games. Only completed rounds are stored, locally, on this device.
(() => {
  'use strict';
  const $ = (sel, root=document) => root.querySelector(sel);
  const all = (sel, root=document) => [...root.querySelectorAll(sel)];
  const storageKey = 'arpan.games.1';
  const icons = [
    '<rect x="9" y="9" width="22" height="22" rx="3"/><path d="M13 4v5m7-5v5m7-5v5M13 31v5m7-5v5m7-5v5M4 13h5m-5 7h5m-5 7h5m22-14h5m-5 7h5m-5 7h5M13 20h4l3-5 3 10 2-5h2"/>',
    '<circle cx="20" cy="22" r="14"/><path d="M16 3h8m-4 0v5m11 4 3-3M10 24h5l3-7 4 12 3-8 2 3h3"/>',
    '<path d="M3 19Q8 -7 15 19T27 19T38 19M3 22Q9 44 15 22T27 22T38 22"/><circle cx="20" cy="20" r="16" stroke-dasharray="1 4"/>',
    '<path d="M20 3 35 11.5v17L20 37 5 28.5v-17zM5 11.5 20 20v17M20 20l15-8.5"/><path d="m20 20 7-11m-5 2 5-2 1 5"/>',
    '<path d="M5 27h30l-2-10-5-8H12l-5 8zM7 17h26M9 27v5h5v-5m12 0v5h5v-5M10 22h4m12 0h4"/><path d="M21 3 17 10h6l-4 7"/>',
    '<path d="M4 17v6m5-12v18m5-23v28m6-21v14m6-19v24m5-19v14m5-10v6"/>'
  ];
  const icon = i => '<svg class="game-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[i]+'</svg>';
  const notes = ['Sa','Re','Ga','Ma','Pa','Dha'];
  const games = [
    ['can-control','CAN motion control','Send the right bytes',can,
      'That’s the byte order I used in Kanpur. The STM32 reads the low byte first. A correct request still needs a motor driver and feedback to guarantee the speed.'],
    ['chronosrt','ChronosRT','Keep it at 35°',thermal,
      'A stuck sensor can keep sending perfectly ordinary numbers. In my ChronosRT tests I check whether a reading makes sense as the enclosure heats up.'],
    ['sensorless-foc','Sensorless FOC','Find the missing phase',phase,
      'You used the two healthy readings to reconstruct the third. In my motor test I added a 2 A error to phase A. You can see the handover at two seconds in the guide.'],
    ['predictive-control','Predictive motor control','Pick the next vector',vector,
      'My controller compares all eight switch combinations in a simulated 50 microseconds. You just made that choice by hand, balancing accuracy against switching.'],
    ['secure-charging','Secure smart charging','Share the last kilowatts',charge,
      'A charger can follow its schedule perfectly and still overload the line if the meter is wrong. My simulation also checks how much energy drivers miss out on.'],
    ['requiem','REQUIEM','Rescue the melody',mix,
      'The hum and Re shared a channel. Turning one down affected both. In REQUIEM, I use a trained model to separate speech from noise when their frequencies overlap.']
  ].map(([id,project,title,create,story],i)=>({id,project,title,create,story,i}));
  const loadScore = () => {
    let data;
    try { data=JSON.parse(localStorage.getItem(storageKey)); } catch {}
    return games.map(({i})=>[1,2,3].includes(data?.[i])?data[i]:0);
  };
  let scores=loadScore();
  const count=()=>scores.filter(x=>x===3).length;
  const modal=document.createElement('dialog');
  modal.className='arcade';
  modal.setAttribute('aria-labelledby','arc-title');
  modal.setAttribute('aria-describedby','arc-goal');
  modal.innerHTML=`
    <div class="arc-top"><span id="arc-label"></span><button class="arc-close" aria-label="Close game">×</button></div>
    <div class="arc-body"><div class="arc-heading"><h2 id="arc-title" tabindex="-1"></h2><small id="arc-round"></small></div>
    <p id="arc-goal"></p><div class="arc-stage"></div>
    <p id="arc-msg" role="status" aria-live="polite"></p>
    <div class="arc-foot"><button class="arc-reset">Restart</button><button class="arc-hint">Hint</button><button class="arc-submit"></button></div>
    </div>`;
  document.body.append(modal);
  const stage=$('.arc-stage'), message=$('#arc-msg'), submit=$('.arc-submit'), hint=$('.arc-hint'), reset=$('.arc-reset');
  let current, round, scene, passed=false, finished=false;
  let players=[], tuneTimer;
  function stopAudio() {
    clearTimeout(tuneTimer);
    for(const node of players) { try {node.stop();} catch {} }
    players=[];
    all('.listening').forEach(b=>{b.classList.remove('listening');b.textContent=b.dataset.caption;});
  }
  document.addEventListener('arcade-open',stopAudio);
  function listen(button,events) {
    const active=button.classList.contains('listening');
    stopAudio();
    if(active)return;
    const ctx=soundContext();
    if(!ctx){ button.textContent='Audio unavailable';return; }
    button.dataset.caption=button.textContent;
    button.classList.add('listening');
    button.textContent='Stop';
    let duration=0;
    for(const [hz,start,length,level=.072,type='sine'] of events) {
      const voice=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+start+.02;
      voice.type=type;
      voice.frequency.value=hz;
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(level,t+.015);
      amp.gain.exponentialRampToValueAtTime(.0001,t+length);
      voice.connect(amp).connect(ctx.destination);
      voice.start(t);voice.stop(t+length+.01);
      players.push(voice);
      duration=Math.max(start+length,duration);
    }
    tuneTimer=setTimeout(stopAudio,duration*1000+60);
  }
  const pitches=[261.63,293.66,329.63,349.23,392,440,493.88,523.25];
  function reward(e){
    const melody=count()===6?[0,1,2,1,2,3,2,3,4,3,4,5,4,5,6,7,4,2,0]:games.filter(g=>scores[g.i]===3).map(g=>g.i);
    listen(e.currentTarget,melody.map((i,k)=>[pitches[i],k*.22,k===melody.length-1 ? .85 : .43,.095,'triangle']));
  }
  const work=$('#work');
  if(work){
    const map=document.createElement('div');
    map.className='note-map';
    map.innerHTML='<div class="collection"><strong>Practice puzzles</strong><span id="tally"></span></div><div class="stops">'+games.map(g=>'<button data-play="'+g.i+'" title="'+g.project+'">'+icon(g.i)+'<span>'+notes[g.i]+'</span></button>').join('')+'</div><button class="hearnotes"></button>';
    $('.section-heading',work).after(map);
    $('.hearnotes').onclick=reward;
  }
  all('.lab').forEach(lab=>{
    const game=games.find(g=>g.id===lab.dataset.model);
    const launch=document.createElement('button');
    launch.type='button';
    launch.className='launch-game';
    launch.dataset.play=game.i;
    launch.innerHTML=icon(game.i)+'<span><small>'+'Practice · '+game.project+'</small><b>'+game.title+'</b></span><span class="play-label"></span>';
    lab.prepend(launch);
  });
  function refreshScores(){
    all('[data-play]').forEach(b=>{
      const g=games[+b.dataset.play],score=scores[g.i];
      const word=score===3?'Replay':score?'Resume':'Try';
      b.setAttribute('aria-label',word+' '+g.title+' · '+g.project);
      b.setAttribute('aria-haspopup','dialog');
      b.classList.toggle('earned',score===3);
      if($('.play-label',b)) $('.play-label',b).textContent=word;
    });
    if(!work)return;
    $('#tally').textContent=count()+' of 6 notes earned';
    const hear=$('.hearnotes');
    hear.disabled=!count();
    if(!hear.classList.contains('listening')) hear.textContent=count()===6?'Play full tune':count()?'Play my notes':'Win a note to listen';
  }
  refreshScores();
  addEventListener('pageshow',e=>{
    if(e.persisted) {
      const saved=loadScore();
      scores=scores.map((n,i)=>Math.max(n,saved[i]));
      refreshScores();
    }
  });
  addEventListener('storage',e=>{if(e.key===storageKey){scores=loadScore();refreshScores();}});
  all('[data-play]').forEach(b=>b.addEventListener('click',()=>open(games[+b.dataset.play])));
  function open(game,fromStart=false){
    stopAudio();
    document.dispatchEvent(new Event('arcade-open'));
    all('.lab').forEach(l=>l.stop?.());
    current=game;
    round=fromStart||scores[game.i]===3?0:scores[game.i];
    if(!modal.open)modal.showModal();
    stageRound();
  }
  function say(text,kind=''){
    message.textContent=text;
    message.className=kind;
  }
  function stageRound(){
    stopAudio();
    passed=finished=false;
    stage.className='arc-stage';
    stage.replaceChildren();
    scene=current.create(round);
    $('#arc-label').innerHTML=icon(current.i)+current.project;
    $('#arc-title').textContent=current.title;
    $('#arc-round').textContent='Round '+(round+1)+' / 3';
    $('#arc-goal').textContent=scene.goal;
    submit.textContent=scene.action;
    hint.hidden=false;reset.textContent='Restart';
    say(scene.tip);
    modal.scrollTop=0;
    $('#arc-title').focus({preventScroll:true});
  }
  function award(){
    const saved=loadScore();
    scores=scores.map((s,i)=>Math.max(s,saved[i],i===current.i?round+1:0));
    try {localStorage.setItem(storageKey,JSON.stringify(scores));} catch {}
    refreshScores();
  }
  function win(){
    finished=true;
    stopAudio();
    $('#arc-title').textContent=notes[current.i]+' earned';
    $('#arc-round').textContent=count()+' / 6 notes';
    $('#arc-goal').textContent=current.story;
    stage.className='arc-stage collected';
    stage.innerHTML='<div class="won-note">'+icon(current.i)+'</div><button class="listen">'+(count()===6?'Play the full tune':'Play earned notes')+'</button>';
    $('.listen',stage).onclick=reward;
    say('');
    message.innerHTML='<a class="under" href="project-'+current.id+'.html#overview">'+current.project+' · Read the guide →</a>';
    reset.textContent='Play again';hint.hidden=true;
    const next=games.find(g=>scores[g.i]<3);
    submit.textContent=next?'Next game':'Done';
    modal.scrollTop=0;
    $('#arc-title').focus({preventScroll:true});
  }
  hint.onclick=()=>say(scene.hint());
  reset.onclick=()=>open(current,true);
  submit.onclick=()=>{
    if(finished){
      const next=games.find(g=>scores[g.i]<3);
      if(next)open(next);else modal.close();
      return;
    }
    if(passed){
      if(round===2)win();
      else{round++;stageRound();}
      return;
    }
    const [ok,why]=scene.check();
    say(why,ok?'right':'retry');
    if(!ok)return;
    passed=true;
    award();
    stage.classList.add('solved');
    all('button,input,select',stage).forEach(el=>{if(!el.classList.contains('listen'))el.disabled=true;});
    hint.hidden=true;
    submit.textContent=round===2?'See reward':'Next round';
  };
  $('.arc-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  });
  modal.addEventListener('close',()=>{stopAudio();refreshScores();});
  message.addEventListener('click',e=>{if(e.target.closest('a'))modal.close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});
  window.addEventListener('pagehide',()=>{stopAudio();if(modal.open)modal.close();});
  const signed=n=>n>0?'+'+n:String(n);
  const hex=n=>n.toString(16).padStart(2,'0').toUpperCase();
  const panel=content=>'<div class="readings">'+content+'</div>';
  const svg=(content,label)=>'<svg class="display-game" role="img" viewBox="0 0 480 125" aria-label="'+label+'">'+content+'</svg>';
  function can(r){
    const [channel,rpm]=[[3,300],[7,520],[5,665]][r];
    const lo=rpm%256,hi=Math.floor(rpm/256);
    const values=[channel,lo,hi], selected=[];
    const choices=[[hi,channel,lo],[lo,hi,channel],[lo,hi,channel]][r];
    const update=()=>{
      all('.byte-slot',stage).forEach((el,i)=>el.textContent=selected[i]==null?'__':hex(choices[selected[i]]));
      all('.byte-picker button',stage).forEach((el,i)=>el.disabled=selected.includes(i));
      const [d,l,h]=selected.map(i=>choices[i]);
      $('.decoder',stage).textContent=d==null?'Choose the feeder first':('Feeder '+d+' · '+(l==null?'Add the low byte':l+' + 256 × '+(h??'?')+(h==null?'':' = '+(l+h*256)+' rpm')));
      $('.undo',stage).disabled=!selected.length;
    };
    stage.innerHTML=panel('<b>Feeder '+channel+'</b><b>'+rpm+' rpm</b>')+
      '<div class="bytes"><span>Start<b>10</b></span>'+['Feeder','Low','High'].map(n=>'<span>'+n+'<b class="byte-slot"></b></span>').join('')+'</div>'+
      '<div class="wire"><i></i></div><div class="decoder"></div><div class="byte-picker">'+choices.map((v,i)=>'<button aria-label="Byte '+(i+1)+', hex '+hex(v)+'">'+hex(v)+'<small>value '+v+'</small></button>').join('')+'<button class="undo">Undo</button></div>';
    all('.byte-picker button',stage).forEach((btn,i)=>btn.onclick=()=>{
      if(i===3)selected.pop();else selected.push(i);
      update();
    });
    update();
    return {goal:'Build my feeder command. Tap the three bytes in order. Start is already in place.',action:'Send frame',
      tip:'Speed = low + 256 × high. The smaller text shows each byte’s decimal value.',
      hint:()=>rpm+' = '+lo+' + 256 × '+hi+'. Pick '+channel+', then '+lo+', then '+hi+'.',
      check(){
        if(selected.length<3)return [false,'Fill all three spaces first. Use Undo to take a byte back.'];
        const k=selected.findIndex((n,i)=>choices[n]!==values[i]);
        if(k===0)return [false,'That command goes to the wrong feeder. Undo back to the first slot.'];
        if(k>0)return [false,'Right feeder, wrong speed. Swap the last two bytes using Undo.'];
        return [true,'Delivered to feeder '+channel+'. The STM32 reads '+hex(lo)+' '+hex(hi)+' as '+rpm+' rpm, low byte first.'];
      }};
  }

  function thermal(r){
    const [start,rise,reading]=[[34,3,34],[37,2,37],[38,3,35]][r];
    let cooling=0;
    stage.innerHTML=panel('<span>Sensor <b>'+reading+' °C</b></span><span>Backup <b>'+start+' °C</b></span>')+
      '<div class="thermometer"></div><label class="adjust">Cooling this tick <output></output><input type="range" min="0" max="8" step="1" value="0" aria-label="Cooling in degrees"></label>';
    function draw(){
      cooling=+$('.adjust input',stage).value;
      const end=start+rise-cooling;
      const x=t=>25+(t-28)*28;
      $('.thermometer',stage).innerHTML=svg(
        '<rect x="25" y="51" width="420" height="14" rx="7" fill="#354a69"/><rect x="'+(x(35)-7)+'" y="39" width="14" height="40" rx="5" fill="#a1e3c8"/>'+
        Array.from({length:16},(_,i)=>'<path d="M'+x(i+28)+' 67v8" stroke="currentColor"/>'+(i%2===0?'<text x="'+x(i+28)+'" y="95">'+(28+i)+'</text>':'')).join('')+
        '<circle cx="'+x(end)+'" cy="58" r="10" fill="#ffa875" stroke="#111d32" stroke-width="2"/><text x="240" y="23">Next temperature · '+end+' °C</text>','Forecast '+end+' degrees. Target 35.');
      $('output',stage).textContent=(cooling?'−':'')+cooling+' °C';
    }
    $('.adjust input',stage).oninput=draw;draw();
    return {goal:(r===2?'The main sensor froze. Use the backup reading. ':'Keep my enclosure at 35 °C. ')+'The next heat pulse adds '+rise+' °C. Set cooling to land on 35 °C.',
      action:'Run one tick',tip:'Orange is the forecast. Mint marks 35 °C. This game uses one simplified time step.',
      hint:()=>start+' + '+rise+' = '+(start+rise)+' °C before cooling. Remove '+(start+rise-35)+' °C.',
      check:()=>{
        const error=start+rise-cooling-35;
        return error?[false,Math.abs(error)+' °C too '+(error>0?'warm. Increase cooling.':'cold. Ease off the cooling.')]:[true,r===2?'The backup caught a frozen sensor. Trusting 35 °C would have left you 3 °C too warm.':'On target. You cancelled the heat pulse and corrected the starting error.'];
      }};
  }
  function phase(r){
    const [b,c]=[[-3,1],[3,1],[-2,-3]][r];
    let a=0;
    stage.innerHTML=panel('<b>Phase B · '+signed(b)+' A</b><b>Phase C · '+signed(c)+' A</b>')+
      '<div class="phase-chart"></div><div class="trim"><button aria-label="Subtract one amp">−</button><output></output><button aria-label="Add one amp">+</button></div>';
    function draw(){
      const sum=a+b+c;
      $('.phase-chart',stage).innerHTML=svg('<path d="M65 8V117M240 8V117M415 8V117" stroke="#435674" stroke-dasharray="3 3"/>'+
        [a,b,c,sum].map((n,i)=>{
          const y=17+i*30,w=Math.abs(n)*15;
          return '<text x="34" y="'+(y+5)+'">'+['A','B','C','Sum'][i]+'</text><rect x="'+(n<0?240-w:240)+'" y="'+(y-7)+'" width="'+Math.max(2,w)+'" height="14" rx="3" fill="'+(i===0?'#ffa875':i===3&&n?'#ff9693':'#a1e3c8')+'"/><text x="450" y="'+(y+5)+'">'+signed(n)+'</text>';
        }).join(''),'Phase current sum '+sum+' amps');
      $('output',stage).textContent='A = '+signed(a)+' A';
      $('.trim button',stage).disabled=a<=-6;
      $('.trim button:last-child',stage).disabled=a>=6;
    }
    all('.trim button',stage).forEach((el,i)=>el.onclick=()=>{a=clamp(a+(i?1:-1),-6,6);draw();});
    draw();
    return {goal:'Phase A’s sensor has failed. Use + or − to rebuild its reading so all three currents add up to zero.',
      tip:'A positive current flows in. A negative one flows out. This motor has no neutral wire.',
      action:'Test balance',hint:()=>'B and C add up to '+signed(b+c)+' A. Set A to the opposite value.',
      check:()=>a+b+c===0?[true,'Balanced. A = −(B + C) = '+signed(a)+' A. This works while B and C stay healthy.']:[false,'The total is '+signed(a+b+c)+' A. '+(a+b+c>0?'Reduce':'Increase')+' A by '+Math.abs(a+b+c)+' amp'+(Math.abs(a+b+c)===1?'':'s')+'.']};
  }
  function vector(r){
    const [angle,penalty]=[[60,0],[170,.1],[41,.5]][r];
    const states=['000','100','110','010','011','001','101','111'];
    const costs=states.map((s,i)=>{
      const delta=(angle-(i-1)*60)*Math.PI/180;
      const switches=[...s].filter((v,k)=>v!=='100'[k]).length;
      const distance=(i===0||i===7) ? .82**2 : 1+.82**2-1.64*Math.cos(delta);
      return distance+switches*penalty;
    });
    const best=costs.indexOf(Math.min(...costs));
    let bits=r===2?'110':'100';
    const xy=(theta,radius)=>[114+radius*Math.cos(theta*Math.PI/180),62-radius*Math.sin(theta*Math.PI/180)];
    const target=xy(angle,46);
    stage.innerHTML='<div class="vectors"></div><div class="toggles">'+['A','B','C'].map(l=>'<button aria-label="Toggle switch '+l+'">'+l+' <b></b></button>').join('')+'</div>';
    function draw(){
      const pick=states.indexOf(bits);
      const selected=xy((pick-1)*60,pick===0||pick===7?0:56);
      const score=costs[pick].toFixed(2);
      const points=Array.from({length:6},(_,i)=>xy(i*60,56));
      $('.vectors',stage).innerHTML=svg(
        '<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#4d6484"/>'+
        points.map(([x,y],i)=>'<line x1="114" y1="62" x2="'+x+'" y2="'+y+'" stroke="#485d7e"/><text x="'+(x+(x>114?23:-23))+'" y="'+(y+5)+'">'+states[i+1]+'</text>').join('')+
        '<line x1="114" y1="62" x2="'+selected[0]+'" y2="'+selected[1]+'" stroke="#ffa875" stroke-width="4"/><circle cx="'+selected[0]+'" cy="'+selected[1]+'" r="5" fill="#ffa875"/>'+
        '<circle cx="'+target[0]+'" cy="'+target[1]+'" r="7" fill="#a1e3c8" stroke="#0e1426" stroke-width="2"/>'+
        '<text x="351" y="26" fill="#a1e3c8">Target '+angle+'°</text><text x="351" y="58" fill="#ffa875">State '+bits+'</text>'+
        '<text x="351" y="90">Cost '+score+'</text><text x="351" y="114">Best '+costs[best].toFixed(2)+'</text>','Target '+angle+' degrees. State '+bits+', cost '+score+', minimum '+costs[best].toFixed(2));
      all('.toggles button',stage).forEach((el,i)=>{$('b',el).textContent=bits[i];el.setAttribute('aria-pressed',String(bits[i]==='1'));});
    }
    all('.toggles button',stage).forEach((el,i)=>el.onclick=()=>{
      bits=bits.slice(0,i)+(bits[i]==='0'?'1':'0')+bits.slice(i+1);draw();
    });
    draw();
    return {goal:'Flip the three switches to get the lowest cost. Aim the orange line at the mint dot. Each switch that differs from 100 costs '+penalty.toFixed(1)+' extra.',
      tip:r===2?'The previous state was 100. This time, switching is expensive.':'Read each corner as A, B, C. Both 000 and 111 give zero output.',
      action:'Apply state',hint:()=>'Try '+states[best].split('').map((bit,i)=>'ABC'[i]+' = '+bit).join(', ')+'.',
      check:()=>states[best]===bits?[true,r===2?'Keeping 100 wins. Switching to 110 would be more accurate, but the improvement is smaller than the penalty.':'Lowest cost. The controller compares this error and switching cost for all eight states.']:[false,'That costs '+(costs[states.indexOf(bits)]-costs[best]).toFixed(2)+' above the minimum. '+(r===2?'Try keeping the previous state.':'Check the three bits near the mint target.')]};
  }
  function charge(r){
    const [load,needA,needB,bias]=[[60,35,25,0],[80,25,30,0],[75,30,35,25]][r];
    const cap=120-load;
    let a=0,b=0;
    stage.innerHTML=panel('<span>Meter <b>'+(load-bias)+' kW</b></span><span>Verified <b>'+load+' kW</b></span>')+
      '<div class="road"><i></i><i></i><i></i></div><output class="power"></output>'+
      [needA,needB].map((n,i)=>'<label class="adjust">'+(i?'Car B':'Car A')+' · wants '+n+' kW<output></output><input aria-label="Car '+(i?'B':'A')+' power" type="range" min="0" step="5" max="'+n+'" value="0"></label>').join('');
    const sliders=all('input',stage);
    function draw(){
      [a,b]=sliders.map(s=>+s.value);
      all('.road i',stage).forEach((bar,i)=>bar.style.width=[load,a,b][i]/1.2+'%');
      all('.adjust output',stage).forEach((o,i)=>o.textContent=[a,b][i]+' kW');
      $('.power',stage).textContent=(load+a+b)+' / 120 kW · '+(a+b>cap?(a+b-cap)+' over limit':(cap-a-b)+' spare');
      $('.road',stage).classList.toggle('over',a+b>cap);
    }
    sliders.forEach(s=>s.oninput=draw);draw();
    return {goal:'Share a 120 kW line with a building. Car A leaves first, so fill its request. Give B as much as you can without crossing the limit.',
      tip:bias?'The meter is 25 kW low. The verified building load is the one to trust.':'The grey part is building demand. Orange is car A and mint is car B.',
      action:'Charge cars',hint:()=> '120 − '+load+' leaves '+cap+' kW. Give A '+needA+' kW, leaving '+(cap-needA)+' kW for B.',
      check:()=>{
        if(a+b>cap)return [false,'Overload. Take '+(a+b-cap)+' kW off the chargers.'];
        if(a!==needA)return [false,'Car A needs '+(needA-a)+' kW more. It leaves before B.'];
        if(b<cap-a)return [false,'You still have '+(cap-a-b)+' kW available for B.'];
        return [true,bias?'You caught the false reading and kept the real load at 120 kW.':'Both cars share the available capacity. '+(needB-b)+' kW of B’s request has to wait.'];
      }};
  }
  function mix(r){
    // In the third mix, one channel contains both Re and a low hum.
    const shared=r===2;
    const tracks=[
      [0,1,-1,3,4],
      [-1,1,2,-2,4],
      [0,1,2,3,-1]
    ][r];
    const on=tracks.map(()=>1);
    const labels=tracks.map(n=>n<0?(n===-1?'Buzz':'Hum'):notes[n]);
    stage.innerHTML='<div class="mixer">'+labels.map((name,i)=>'<button aria-pressed="true" aria-label="Toggle '+name+'"><span class="fader"><i style="height:'+(38+((i*27+17*r)%58))+'%"></i></span><b>'+name+'</b><small>On</small></button>').join('')+'</div><div class="audition"><button class="listen">Hear original</button><button class="listen">Hear my mix</button></div>';
    all('.mixer button',stage).forEach((el,i)=>el.onclick=()=>{
      stopAudio();
      if(shared&&i===1)on[i]=on[i]===1 ? .5 : on[i]===.5 ? 0 : 1;
      else on[i]=1-on[i];
      el.setAttribute('aria-pressed',on[i]===.5?'mixed':String(!!on[i]));
      $('small',el).textContent=on[i]===.5?'Half':on[i]?'On':'Muted';
    });
    all('.audition button',stage).forEach((el,i)=>el.onclick=()=>{
      const events=[];
      let t=0;
      tracks.forEach((n,k)=>{
        const gain=i===0?1:on[k];
        if(gain)events.push(n>=0?[pitches[n],t,.45,.1*gain,'triangle']:[n===-1?1760:110,0,1.8,.04*gain,'sawtooth']);
        if(shared&&k===1&&gain)events.push([110,0,1.8,.05*gain,'sawtooth']);
        if(n>=0)t+=.35;
      });
      if(!events.length){say('Everything is muted. Bring the notes back.');stopAudio();return;}
      listen(el,events);
    });
    return {goal:shared?'The hum now shares a channel with Re. Cut it by at least half, keep at least half of Re and mute the buzz. Keep the other notes on.':'Keep '+labels.filter((_,i)=>tracks[i]>=0).join(', ')+' in my synth phrase. Tap the unwanted sounds to mute them. Compare both versions if you like.',
      tip:shared?'Tap Re to cycle through On, Half and Muted. Listen for the compromise between noise and music.':'The labels let you play with sound off. This is a simplified mixer, separate from the REQUIEM speech model.',
      action:'Check mix',hint:()=>shared?'Set Re to Half and Buzz to Muted. Both sounds in the Re channel change together.':'Mute '+labels.filter((_,i)=>tracks[i]<0).join(' and ')+'. Keep all the musical notes on.',
      check:()=>{
        if(shared&&on[1]===1)return [false,'The full hum is still there. Tap Re to lower both signals together.'];
        if(shared&&!on[1])return [false,'You silenced the hum, but Re disappeared too. Bring the channel back up to Half.'];
        if(tracks.some((n,i)=>n>=0&&!on[i]))return [false,'Part of the tune went missing. Switch the muted musical notes back on.'];
        if(tracks.some((n,i)=>n<0&&on[i]))return [false,'There’s still interference. Look for a sound outside the note names.'];
        return [true,shared?'You halved the hum and kept Re audible. Try the two versions and listen to the second note.':'All the notes survived. Try Hear my mix to listen without the interference.'];
      }};
  }
})();
