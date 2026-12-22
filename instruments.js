'use strict';

const tau = 2 * Math.PI;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
let audio;

function soundContext() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return null;
  audio ??= new AudioEngine();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

// Draw in CSS pixels so text stays legible across the two layouts.
function paper(canvas) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const c = canvas.getContext('2d');
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, w, h);
  const dark = document.documentElement.dataset.theme === 'dark';
  const ink = dark ? '#f1ede1' : '#202a2c';
  const red = dark ? '#ff9369' : '#c83b14';
  const blue = dark ? '#81cded' : '#145e91';
  const grid = dark ? '#51617d' : '#ccd2c7';
  function line(points, color = ink, width = 1.5, dash = []) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.lineWidth = width;
    c.strokeStyle = color;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }
  function label(value, x, y, color = ink, align = 'left', size = 11) {
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = '500 ' + size + 'px ui-monospace, Menlo, monospace';
    c.fillText(value, x, y);
  }
  function disk(x, y, r, color = ink) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function rect(x, y, width, height, color) {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  }
  return { c, w, h, ink, red, blue, grid, line, label, disk, rect };
}

function synth() {
  const canvas = document.querySelector('#trace');
  const keys = document.querySelector('#keyboard');
  const pitch = document.querySelector('#pitch');
  const pause = document.querySelector('#pause');
  const names = ['Sa','Re','Ga','Ma','Pa','Dha','Ni','Sa′'];
  const notes = ['C4','D4','E4','F4','G4','A4','B4','C5'];
  const steps = [0,2,4,5,7,9,11,12];
  const shortcuts = 'asdfghjk';
  let hz = 261.63, phase = 0, mode = 'phases', frozen = reduced.matches;
  let frame, visible = false, last = 0, currentKey;
  function paint() {
    const {w,h,line} = paper(canvas);
    for (let i = 0; i <= 10; i++) line([[i*w/10,0],[i*w/10,h]],'#354941',1);
    for (let i = 1; i < 8; i++) line([[0,i*h/8],[w,i*h/8]],i===4?'#608073':'#354941',1);
    const colors = mode === 'phases' ? ['#ff9664','#a4ddd6','#f4df83'] : ['#f4df83'];
    colors.forEach((color, i) => {
      const path = [];
      for (let x = 0; x <= w; x++) {
        const t = hz * .01 * x / w + phase + i/3;
        let y = Math.sin(tau*t);
        if (mode === 'triangle') y = 2/Math.PI * Math.asin(y);
        if (mode === 'sawtooth') y = 2*(t - Math.floor(t+.5));
        path.push([x,h*(.5-.372*y)]);
      }
      line(path,color,1.9);
    });
  }
  function tick(time) {
    if (time-last >= 32) {
      phase = (phase + Math.min(60,time-last)*.00016) % 1;
      last = time;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    pause.textContent = frozen ? 'Run trace' : 'Pause trace';
    if (!frozen && visible && !document.hidden) frame = requestAnimationFrame(tick);
    paint();
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  new ResizeObserver(paint).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change', () => { frozen = reduced.matches; sync(); });
  pause.onclick = () => { frozen = !frozen; sync(); };
  const phrase = document.querySelector('#phrase');
  const score = document.querySelector('#score');
  const scale = [0,1,2, 1,2,3, 2,3,4];
  const cues = scale.map((n,i) => {
    const note = document.createElement('span');
    note.textContent = names[n];
    if(i%3===2) note.className='beat';
    return note;
  });
  score.replaceChildren(...cues);
  const planet=document.querySelector('.orbit');
  const lessonStatus=document.querySelector('#lesson-status');
  const heavens=document.querySelector('.starlight');
  let stepTimer, progress=0;
  function setLesson(running) {
    phrase.textContent=running?'Stop exercise':'Play exercise';
    planet.querySelector('span').textContent=running?'Stop music':'Play the stars';
    planet.setAttribute('aria-label',running?'Stop music':'Play a sargam phrase in the sky');
    [planet,phrase].forEach(el=>el.setAttribute('aria-pressed',String(running)));
  }
  function followNote(key) {
    stopLesson();
    if (natural[scale[progress]]===key) progress++;
    else progress=key===natural[0]?1:0;
    cues.forEach((el,j)=>el.setAttribute('aria-current',String(j<progress)));
    if (progress===scale.length) {
      lessonStatus.textContent='You played the whole phrase.';
      progress=0;
    } else lessonStatus.textContent='Next note · '+names[scale[progress]];
  }
  function stopLesson() {
    clearTimeout(stepTimer);
    setLesson(false);
    cues.forEach(el=>el.removeAttribute('aria-current'));
  }
  function runLesson(i) {
    if(i===scale.length || document.hidden) return stopLesson();
    const n=scale[i];
    cues.forEach((el,j)=>el.setAttribute('aria-current',String(i===j)));
    play(natural[n],steps[n],names[n]+' · '+notes[n]);
    stepTimer=setTimeout(()=>runLesson(i+1),i%3===2 ? 680 : 400);
  }
  phrase.onclick=()=>{
    if(phrase.getAttribute('aria-pressed')==='true') return stopLesson();
    setLesson(true);
    progress=0;
    lessonStatus.textContent='';
    runLesson(0);
  };
  planet.onclick=()=>phrase.click();
  document.addEventListener("arcade-open",stopLesson);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopLesson(); });
  function play(key, semitone, name) {
    currentKey?.classList.remove('selected');
    currentKey = key;
    key.classList.add('selected');
    hz = 440 * 2 ** ((semitone-9)/12);
    pitch.textContent = name + ' · ' + hz.toFixed(1) + ' Hz';
    if (!reduced.matches) {
      const spark = document.createElement('i');
      spark.className = 'spark';
      spark.setAttribute('aria-hidden','true');
      spark.style.left = (52+semitone*3.6)+'%';
      spark.style.top = (12+Math.sin(semitone*1.56)*5+semitone%4*3)+'%';
      heavens.append(spark);
      spark.addEventListener('animationend',()=>spark.remove(),{once:true});
    }
    paint();
    const ctx = soundContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = mode === 'phases' ? 'sine' : mode;
    osc.frequency.value = hz;
    osc.connect(gain).connect(ctx.destination);
    const start = ctx.currentTime;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(.095,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+1);
    osc.start();
    osc.stop(start+1);
  }
  function addKey(name, step, position) {
    const key = document.createElement('button');
    key.type = 'button';
    key.setAttribute('aria-label','Play '+name);
    key.onclick = () => { followNote(key); play(key,step,name); };
    if (position) {
      key.className = 'sharp';
      key.style.left = position*12.5+'%';
    } else key.textContent = name.split(' · ')[0];
    keys.append(key);
    return key;
  }
  const natural = names.map((name,i) => addKey(name+' · '+notes[i], steps[i]));
  currentKey = natural[0];
  currentKey.classList.add('selected');
  [1,2,4,5,6].forEach(i => addKey(notes[i-1][0]+' sharp 4',steps[i]-1,i));
  document.addEventListener('keydown', e => {
    if (document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !visible || e.target.matches('input,select,textarea')) return;
    const index = shortcuts.indexOf(e.key.toLowerCase());
    if (index >= 0) natural[index].click();
  });
  const voices = document.querySelectorAll('[data-voice]');
  voices.forEach(button => button.onclick = () => {
    mode = button.dataset.voice;
    voices.forEach(item => item.setAttribute('aria-pressed',String(item===button)));
    paint();
  });
  sync();
}

// Axes and legend for sampled signals. Series hold evenly spaced values.
function chart(p, series, min, max, unit, end) {
  const {w,h,label,line,grid,ink} = p;
  const y = v => h-30-(h-74)*(v-min)/(max-min);
  const x = t => 42+(w-58)*t;
  for (let i=0;i<=4;i++) {
    const value = min+(max-min)*i/4;
    line([[42,y(value)],[w-16,y(value)]],grid,1);
    label(+value.toFixed(1),34,y(value),ink,'right',10);
  }
  for (let i=0;i<=6;i++) line([[x(i/6),44],[x(i/6),h-30]],grid,.7);
  label(unit,13,h-13);
  label('0',42,h-13);
  label(end,w-16,h-13,ink,'right');
  series.forEach(([title,values,color,dash],i) => {
    const left = 12+i*(w-12)/series.length;
    line([[left,19],[left+14,19]],color,2,dash);
    label(title,left+19,19,color,'left',w<345?10:11);
    line(values.map((v,j)=>[x(j/(values.length-1)),y(v)]),color,2,dash);
  });
}

const experiments = {
  'can-control': {
    title:'Send a feeder command',
    controls:[['rpm','Requested speed',0,1000,10,300,' rpm'],['feeder','Feeder',0,19,1,0,'']],
    action:'Send frame',
    draw(p, {rpm,feeder}, progress) {
      const {w,h,line,label,disk,rect,red,blue,grid,ink} = p;
      const bytes = [16,feeder,rpm & 255,rpm >> 8].map(x=>x.toString(16).toUpperCase().padStart(2,'0'));
      const pwm = rpm === 0 ? 0 : Math.round(clamp(rpm<=500 ? rpm*.4 : rpm<=600 ? 200+(rpm-500)*.3 : 230+(rpm-600)*.25,20,255));
      label('M155 L1 D'+feeder+' S'+rpm,15,21,ink,'left',14);
      label('ID 0x101',w-15,21,blue,'right');
      for(const y of [73,83]) line([[48,y],[w-48,y]],blue,1.5);
      for (const [x,name] of [[46,'Teensy'],[w-46,'STM32']]) {
        for(let i=-3;i<=3;i++) rect(x+8*i-2,53,4,50,ink);
        rect(x-34,60,68,36,ink);
        label(name,x,78,grid,'center',13);
      }
      const dx = 85+(w-170)*progress;
      disk(dx,78,6,red);
      label('CAN',w/2,54,blue,'center');
      bytes.forEach((b,i)=>{
        const x = (i+.5)*w/4;
        label(b,x,132,i>1?red:ink,'center',22);
        label(['Start','Channel','Low byte','High byte'][i],x,155,ink,'center',10);
      });
      rect(16,h-22,w-32,6,grid);
      rect(16,h-22,(w-32)*pwm/255,6,red);
      return 'PWM '+pwm+' / 255 · '+(rpm>=700?'The table saturates at 700 rpm.':'The last two bytes carry speed, low byte first.')+' Output uses the prototype lookup table.';
    }
  },
  chronosrt: {
    title:'Test the cooling loop',
    controls:[['heat','Extra heat',5,55,5,25,' W'],['fault','Sensor at 60 s',['Healthy','Frozen','Offline'],1]],
    draw(p,{heat,fault}) {
      // Start in equilibrium. At 35 °C, 10 W escapes passively and 40 W via cooling.
      let temp=35,reading=temp,sum=40/90,peak=temp;
      const actual=[], sensed=[];
      for(let t=0;t<=180;t++){
        if(t<60 || !fault) reading=temp;
        actual.push(temp);
        if(t<60 || fault!==2) sensed.push(reading);
        const error=reading-35;
        const duty=clamp(.07*error+sum,0,1);
        if ((duty<1 && error>0) || (duty>0 && error<0)) sum+=.003*error;
        const effective=t>=60 && fault===2 ? 1 : duty;
        temp+= (25 + 50 + (t>=60?heat:0) - 90*effective - temp)*(1-Math.exp(-.01));
        temp=Math.max(25,temp);
        peak=Math.max(peak,actual[t]);
      }
      const ceiling=Math.max(50,Math.ceil(peak/10)*10);
      chart(p,[['Actual',actual,p.red],['Sensor',fault===2?[]:sensed,p.blue,[5,5]],['Target',[35,35],p.ink,[2,4]]],20,ceiling,'°C','180 s');
      const at=42+(p.w-58)/3;
      p.line([[at,44],[at,p.h-30]],p.ink,1,[3,3]);
      p.label('60',at,p.h-13,p.ink,'center');
      if(fault===2) p.line(sensed.map((v,j)=>[42+(p.w-58)*j/180,p.h-30-(p.h-74)*(v-20)/(ceiling-20)]),p.blue,2,[5,5]);
      return 'Final '+actual[180].toFixed(1)+' °C · Heat rises by '+heat+' W at 60 s. '+[heat>50?'Even at full cooling, the temperature stays above 35 °C.':'Feedback adjusts cooling toward 35 °C.','The sensor still reads 35 °C, so the controller never increases cooling.','Loss of readings triggers full cooling in this demo.'][fault];
    }
  },
  'sensorless-foc': {
    title:'Reconstruct phase A',
    controls:[['bias','Sensor A offset',-4,4,.1,2,' A'],['repair','Feedback',['Measured','Reconstructed'],0]],
    draw(p,{bias,repair}) {
      const truth=[],measured=[],fixed=[];
      for(let i=0;i<=240;i++){
        const angle=i*tau/120;
        const b=4*Math.sin(angle-tau/3), c=4*Math.sin(angle+tau/3);
        truth.push(4*Math.sin(angle));
        measured.push(truth[i]+(i>=60?bias:0));
        fixed.push(-(b+c));
      }
      chart(p,[['Sensor A',measured,p.red],['True A',truth,p.ink,[3,4]],['Used',repair?fixed:measured,p.blue,[7,5]]],-8,8,'A','2 cycles');
      return 'Phase current sum · '+(repair?0:bias).toFixed(1)+' A. '+(repair?'A = −(B + C). This assumes B and C are healthy.':'Offset starts half a cycle in. Switch feedback to see the recovered waveform.');
    }
  },
  'predictive-control': {
    title:'Select an inverter state',
    controls:[['angle','Target angle',0,360,5,100,'°'],['weight','Switching penalty',0,1,.05,.2,'']],
    draw(p,{angle,weight}) {
      const {w,h,line,label,disk,grid,ink,red,blue}=p;
      const rad=angle*tau/360;
      const target=[.82*Math.cos(rad),.82*Math.sin(rad)];
      const states=['000','100','110','010','011','001','101','111'];
      const costs=states.map((bits,i)=>{
        const a=(i-1)*tau/6, magnitude=i===0||i===7 ? 0:1;
        const x=magnitude*Math.cos(a),y=magnitude*Math.sin(a);
        const switches=[...bits].filter((b,j)=>b!=='100'[j]).length;
        return {x,y,cost:(target[0]-x)**2+(target[1]-y)**2+weight*switches,switches};
      });
      const best=costs.reduce((a,b)=>a.cost<=b.cost?a:b);
      const cx=w*.29,cy=h/2,r=Math.min(w*.185,73);
      const xy=({x,y})=>[cx+x*r,cy-y*r];
      const vertices=costs.slice(1,7).map(xy);
      line([...vertices,vertices[0]],grid,2);
      vertices.forEach((v,i)=>{
        line([[cx,cy],v],grid,1);
        disk(...v,3,ink);
        label('V'+(i+1),cx+(v[0]-cx)*1.24,cy+(v[1]-cy)*1.24,ink,'center');
      });
      line([[cx,cy],xy(best)],red,3);
      disk(...xy(best),5,red);
      const aim=xy({x:target[0],y:target[1]});
      line([[cx,cy],aim],blue,2,[4,3]);
      disk(...aim,4,blue);
      label('Target',cx,14,blue,'center');
      label('Cost ↓',w*.62,14);
      costs.forEach((item,i)=>{
        const y=36+i*(h-52)/7;
        label('V'+i,w*.62,y,item===best?red:ink);
        rectBar(item,y);
      });
      function rectBar(item,y){
        p.rect(w*.62+24,y-4,(w*.38-38)*item.cost/6.5,8,item===best?red:grid);
        if(item===best) disk(w-9,y,3,red);
      }
      const winner=costs.indexOf(best);
      return 'V'+winner+' · '+states[winner]+' · '+best.switches+' leg changes from 100. Lowest squared distance + penalty per change wins. Unit vectors approximate current increments.';
    }
  },
  'secure-charging': {
    title:'Balance a 120 kW feeder',
    controls:[['load','Building load',30,115,5,70,' kW'],['demand','EV demand',0,100,5,70,' kW'],['cap','Scheduling',['Meter only','Trusted cap'],0]],
    draw(p,{load,demand,cap}){
      const {w,h,label,rect,line,grid,ink,blue,red}=p;
      const reported=load-25;
      const ev=Math.min(demand,119-(cap?load:reported));
      const x=v=>15+(w-30)*v/160;
      label('120 kW',x(120),16,ink,'center');
      [[reported,'Meter'],[load,'Actual']].forEach(([base,name],i)=>{
        const y=58+i*70;
        label(name,16,y-14);
        label((base+ev)+' kW',w-15,y-14,ink,'right');
        rect(15,y,w-30,24,grid);
        rect(15,y,x(base)-15,blue);
        rect(x(base),y,x(base+ev)-x(base),24,red);
      });
      line([[x(120),28],[x(120),162]],ink,2,[3,3]);
      label('Building',16,h-20,blue);
      label('EVs '+ev+' kW',w-16,h-20,red,'right');
      return (load+ev>120?(load+ev-120)+' kW over limit':(120-load-ev)+' kW spare')+' · '+(demand-ev)+' kW deferred. The meter reads 25 kW low. A trusted reading lets the scheduler reserve 1 kW.';
    }
  }
};


// A repeatable, synthetic test signal lets the waveform and audio share samples.
const sampleRate = 24000;
function makeSignal(noise, cutoff) {
  const dry = new Float32Array(sampleRate * 2);
  const wet = new Float32Array(dry.length);
  const alpha = 1 - Math.exp(-tau * cutoff / sampleRate);
  let low = 0, second = 0, seed = 45;
  const melody = [261.63,293.66,329.63,392,440,392,329.63,261.63];
  for (let i=0; i<dry.length; i++) {
    const t = i/sampleRate;
    const note = melody[Math.floor(t*4)];
    const local = t%.25;
    const envelope = Math.min(1,local*120,(.25-local)*60);
    seed = (1664525*seed + 1013904223) >>> 0;
    const buzz = Math.sin(tau*3800*t)*.55 + seed/4294967296-.5;
    dry[i] = envelope*.14*(Math.sin(tau*note*t)+noise*buzz);
    low += alpha*(dry[i]-low);
    second += alpha*(low-second);
    wet[i] = second;
  }
  return {dry,wet};
}
experiments.requiem = {
  title:'Listen through interference',
  controls:[['noise','Noise level',0,1.5,.05,.85,''],['cutoff','Low-pass cutoff',200,5000,100,900,' Hz']],
  draw(p,{noise,cutoff},progress,lab){
    lab.signal = makeSignal(noise,cutoff);
    const {dry,wet} = lab.signal;
    const segment = samples => Array.from(samples.slice(1200,1681),v=>v*1000);
    chart(p,[['Noisy input',segment(dry),p.red],['Filtered',segment(wet),p.blue]],-400,400,'×10⁻³','20 ms');
    let a=0,b=0;
    for(let i=0;i<dry.length;i++){
      a+=dry[i]**2;
      b+=wet[i]**2;
    }
    return 'Level change '+(10*Math.log10(b/a)).toFixed(1)+' dB. This two-stage filter softens high frequencies in a synthetic melody. REQUIEM uses a learned speech model.';
  }
};

function audioButtons(row,lab,readout) {
  let source;
  const stop = () => {
    if (source) source.stop();
    source = null;
    row.querySelectorAll('[data-track]').forEach(button=>button.textContent=button.dataset.track);
  };
  lab.stop = stop;
  for (const [id,name] of [['dry','Play input'],['wet','Play filtered']]) {
    const button = document.createElement('button');
    button.dataset.track = name;
    button.textContent = name;
    row.append(button);
    button.onclick = () => {
      const wasPlaying = button.textContent === 'Stop';
      stop();
      if (wasPlaying) return;
      const ctx = soundContext();
      if (!ctx) { readout.textContent='Audio playback is unavailable in this browser.'; return; }
      const samples = lab.signal[id];
      const buffer = ctx.createBuffer(1,samples.length,sampleRate);
      buffer.copyToChannel(samples,0);
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      source = node;
      button.textContent = 'Stop';
      node.onended = () => {
        if (node === source) {
          source = null;
          button.textContent = name;
        }
      };
      node.start();
    };
  }
}

function mountLab(lab) {
  const model = experiments[lab.dataset.model];
  const form = document.createElement('form');
  form.setAttribute('aria-label',model.title);
  form.innerHTML = '<div class="lab-head"><strong></strong><button type="reset">Reset</button></div>'+
    '<canvas role="img"></canvas><div class="knobs"></div>'+
    '<div class="lab-actions"></div><p class="report" role="status"></p>';
  lab.append(form);
  form.querySelector('strong').textContent = model.title;
  const canvas = form.querySelector('canvas');
  const controls = form.querySelector('.knobs');
  const row = form.querySelector('.lab-actions');
  const readout = form.querySelector('.report');
  const values = {};
  let frame;
  function draw(progress=1) {
    if (!canvas.clientWidth) return;
    const summary = model.draw(paper(canvas),values,progress,lab);
    canvas.setAttribute('aria-label',model.title+'. '+summary);
    if (readout.textContent!==summary) readout.textContent=summary;
  }
  function refresh() {
    cancelAnimationFrame(frame);
    lab.stop?.();
    for (const [id,,options,,,,unit] of model.controls) {
      const control = form.elements.namedItem(id);
      values[id] = Number(control.value);
      if (!Array.isArray(options)) {
        control.parentNode.querySelector('output').value = control.value+unit;
        control.setAttribute('aria-valuetext',control.value+unit);
      }
    }
    draw();
  }
  for (const [id,title,options,max,step,start] of model.controls) {
    const label = document.createElement('label');
    const text = document.createElement('span');
    text.textContent = title;
    label.append(text);
    const select = Array.isArray(options);
    const input = document.createElement(select?'select':'input');
    input.name = id;
    input.setAttribute('aria-label',title);
    if (select) {
      options.forEach((name,i)=>input.add(new Option(name,i,i===max,i===max)));
    } else {
      input.type='range';
      input.min=options;
      input.max=max;
      input.step=step;
      input.defaultValue=start;
      label.append(document.createElement('output'));
    }
    label.append(input);
    controls.append(label);
  }
  form.addEventListener('input',refresh);
  form.addEventListener('reset',()=>requestAnimationFrame(refresh));
  form.onsubmit = e => e.preventDefault();
  if (model.action) {
    const send=document.createElement('button');
    send.textContent=model.action;
    row.append(send);
    send.onclick=()=>{
      cancelAnimationFrame(frame);
      const start=performance.now();
      function transmit(time){
        const t=reduced.matches?1:clamp((time-start)/750,0,1);
        draw(t);
        if(t<1) frame=requestAnimationFrame(transmit);
        else readout.textContent='Frame delivered in simulation. '+readout.textContent;
      }
      frame=requestAnimationFrame(transmit);
    };
  }
  if (lab.dataset.model==='requiem') audioButtons(row,lab,readout);
  refresh();
  new ResizeObserver(()=>draw()).observe(canvas);
  new MutationObserver(()=>draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}
if (document.querySelector('#trace')) synth();
document.querySelectorAll('.lab').forEach(mountLab);

