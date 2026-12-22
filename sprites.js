// A 640 × 360 logical screen shared by the arcade and its playable previews.
const MumbaiScreen=(()=>{
  const navy='#0b1432',white='#fffae4',ice='#bed9fc',mint='#66f7ce',gold='#ffcf5b',red='#ff6d79',blue='#64c5ff',orange='#ff9259';
  const {turn,cap}=MumbaiGames;
  let c;
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function text(str,x,y,size=24,color=white,align='center'){
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.font=size+'px Jersey, monospace';c.fillText(str,Math.round(x),Math.round(y));
  }
  function line(points,color,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke();
  }
  function circle(x,y,r,color,border=0,start=0,end=turn){
    c.beginPath();c.arc(x,y,r,start,end);
    if(border){c.lineWidth=border;c.strokeStyle=color;c.stroke();}
    else{c.fillStyle=color;c.fill();}
  }
  function bar(x,y,w,h,p,color){
    box(x,y,w,h,'#364666');box(x,y,cap(p,0,1)*w,h,color);
  }
  function sky(t,dawn=false){
    const g=c.createLinearGradient(0,0,0,340);
    g.addColorStop(0,dawn?'#444eab':'#111634');g.addColorStop(.8,dawn?'#ff8b72':'#314687');g.addColorStop(1,'#141a39');
    box(0,0,640,360,g);
    for(let i=0;i<78;i++){
      const px=i*263%640,py=i*139%271;
      box(px,py,2,2,Math.sin(t*3+i)>.4?'#c7daff':'#6677ae');
    }
  }
  function coast(t){
    sky(t,true);
    circle(433,126,57,'#ffc381');
    for(let i=0;i<6;i++)box(368,126+i*10,130,1+i,'#d77a96');
    for(let j=0;j<2;j++){
      for(let i=0;i<28;i++){
        const h=32+(i*139+j*11)%86,y=246-h+j*20,x=i*25+j*9-16;
        box(x,y,24,h,j?'#303158':'#534477');box(x+5,y-7,7,8,'#544778');
        for(let k=0;k<h/11-1;k++)for(let p=0;p<3;p++)if((i+p*k+j)%3)box(x+4+6*p,y+6+10*k,3,4,j?'#ffa06b':'#f6b692');
      }
    }
    box(0,250,640,110,'#364c8b');
    for(let i=0;i<110;i++)box((i*183+t*9)%654-14,251+i*43%81,3+i%19,2,i%4===0?'#f5b48c':'#607db3');
  }
  function sprite(rows,x,y,z,colors){
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(colors[v])box(x+i*z,y+j*z,z,z,colors[v]);}));
  }
  const car=['..kkkkkkk..','.kbbbbbbbk.','.kbdddddbk.','kkbdddddbkk','kbbbbbbbbbk','kyybbbbbyyk','kbbwwwwwbbk','kkk.....kkk'];
  function vehicle(x,y,paint=orange){
    sprite(car,x-33,y-24,6,{k:navy,b:paint,y:gold,d:'#4167a3',w:white});
  }
  function runner(s){
    sky(s.t);
    const xs=[108,320,532];
    const y=45+230*s.progress;
    for(let i=0;i<3;i++){
      const x=xs[i],selected=s.lane===i;
      box(x-94,0,188,360,selected?'#243e69':'#162249');
      for(let j=0;j<14;j++){
        const y1=(j*30+s.t*165)%410-36;
        for(const sign of [-1,1])box(x+sign*88-2,y1,4,15,selected?blue:'#3a508c');
      }
      const color=s.hops<3&&s.route[i]===s.target?mint:ice;
      box(x-75,y-24,150,48,navy);box(x-75,y-24,150,4,color);
      box(x-75,y+20,150,4,color);text('0x'+s.route[i],x,y,32,color);
    }
    if(!s.checked&&s.hazard>=0){
      const x=xs[s.hazard],h=y+115;
      for(let i=-2;i<=2;i++)line([[x+24*i-6,h-12],[x+24*i+5,h],[x+24*i-6,h+12]],red,6);
    }
    const ship=108+212*s.position;
    for(let i=0;i<3;i++)box(ship-16+i*13,300,6,10+Math.sin(s.t*23+i)*7,orange);
    sprite(['....mm....','...mwwm...','...mwwm...','..mbbbbm..','.mmkbbkmm.','ommkkkkmmo','ommmmmmmmo','oo.y..y.oo'],ship-40,244,8,{m:mint,w:white,b:blue,k:navy,o:orange,y:gold});
    box(ship-85,311,170,40,navy);text('ID 0x'+s.target,ship,332,29,gold);
  }
  function thermal(s){
    sky(s.t);
    box(26,20,588,314,'#0d1b35');
    for(const x of [37,602])for(const y of [32,322])circle(x,y,4,'#556684');
    const danger=Math.abs(s.reading-35)>2;
    const frozen=s.fault&&!s.backup;
    text(frozen?'SENSOR STUCK':s.backup?'BACKUP ACTIVE':'COOLING LOOP',320,49,26,frozen?red:ice);
    text(s.reading.toFixed(1)+' °C',320,103,69,danger?red:white);
    const y=v=>cap(190-(v-35)*11,140,236);
    box(68,140,504,96,'#142540');box(68,y(37),504,44,'#1e504e');
    for(let i=0;i<11;i++)box(68+i*50,140,1,96,'#365269');
    for(let v=33;v<=37;v+=2){box(68,y(v),504,1,'#489185');text(v,49,y(v),20,ice);}
    if(s.history.length>1)line(s.history.map((v,i)=>[566-5.5*(s.history.length-1-i),y(v)]),gold,3);
    circle(566,y(s.reading),5,gold);
    for(let i=0;i<4;i++){
      box(134+i*34,281,26,22,i<s.load?orange:'#334364');
      box(390+i*34,281,26,22,i<s.power?mint:'#334364');
    }
    text('HEAT',198,264,23,orange);text('FAN',453,264,23,mint);
    for(let i=0;i<3;i++){
      c.save();c.translate(322,283);c.rotate(i*turn/3+s.t*(1+s.fan*1.9));
      box(1,-6,24,12,blue);box(10,5,16,6,blue);c.restore();
    }
    circle(322,283,5,white);
    bar(68,316,504,6,s.health/100,s.health<30?red:mint);
  }
  function rotor(s){
    sky(s.t);
    const x=320,y=177;
    const radial=(r,a)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
    circle(x,y,169,'#1c3152');circle(x,y,165,ice,2);
    for(let i=0;i<48;i++){
      const a=i*turn/48;
      line([radial(128,a),radial(156,a)],i%4===0?orange:'#4a649d',i%4===0?16:6);
    }
    circle(x,y,121,'#0b1530');
    circle(x,y,104,'#415680',2);
    if(!s.blind){
      c.save();c.translate(x,y);c.rotate(s.rotor);
      box(-68,-20,68,40,blue);box(0,-20,68,40,red);
      text('N',46,0,23,navy);text('S',-46,0,23,navy);c.restore();
      circle(x,y,104,mint,13,s.target-.51,s.target+.51);
      line([radial(78,s.target),radial(119,s.target)],mint,2);
    }
    line([[x,y],radial(102,s.field)],gold,5);
    circle(...radial(104,s.field),11,navy);circle(...radial(104,s.field),8,gold);
    circle(x,y,16,navy);circle(x,y,7,white);
    text(s.blind?'BLIND':s.on?'LOCKED':'SEEK',74,146,29,s.blind?gold:s.on?mint:ice);
    text(s.speed>0?'CW':'CCW',74,184,32,blue);
    text('LOCK TIME',564,144,22,ice);
    text(s.locked.toFixed(1)+'s',564,178,36,white);
    bar(511,210,106,10,s.locked/26,mint);
  }
  function vector(s){
    sky(s.t);
    const pos=([a,b])=>[220+51*(a+.5*b),178+44*b];
    const at=(p,x,y)=>p[0]===x&&p[1]===y;
    for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
      if(Math.abs(x+y)>3)continue;
      const [u,v]=pos([x,y]);
      const hex=Array.from({length:7},(_,i)=>[u+27*Math.cos(turn*(i+.5)/6),v+27*Math.sin(turn*(i+.5)/6)]);
      line(hex,'#466094',1.5);
      if(s.rocks.some(p=>at(p,x,y))){
        circle(u,v,17,'#9e4854');text('×',u,v,32,white);
      }
      if(s.cells.some(p=>at(p,x,y))){
        c.save();c.translate(u,v);c.rotate(Math.PI/4);box(-9,-9,18,18,gold);box(-3,-3,6,6,white);c.restore();
      }
      if(at(s.goal,x,y))circle(u,v,17+Math.sin(s.t*4)*2,mint,4);
    }
    const predict=s.predict(),p=pos(s.pos),start=pos(s.from),end=pos(predict.pos);
    if(!predict.warning){
      line([p,end],blue,3);circle(...end,13,blue,3);
    }
    const u=p[0]+(start[0]-p[0])*s.anim,v=p[1]+(start[1]-p[1])*s.anim;
    c.save();c.translate(u,v);const next=pos(s.vel);c.rotate(Math.atan2(next[1]-178,next[0]-220));
    sprite(['ww.....','.wmm...','.wbbmm.','.wbbmm.','.wmm...','ww.....'],-12,-12,4,{w:white,b:navy,m:orange});c.restore();
    box(420,0,220,360,navy);
    const bits=MumbaiGames.bits;
    text('COURSE '+(Math.min(2,s.level)+1)+'/3',530,32,26,gold);
    text('Last   '+bits[s.previous],530,80,23,ice);
    text('Thrust '+bits[s.preview],530,112,26,mint);
    text('Cost   '+predict.cost,530,148,24,white);
    text('Cells left   '+s.cells.length,530,192,24,gold);
    const vel=MumbaiGames.vectors.findIndex(a=>at(a,...s.vel));
    text('Drift  '+['E','NE','NW','W','SW','SE','None'][vel],530,230,25,ice);
    text(predict.warning?'INVALID':s.cells.length?'GET GOLD':'DOCK',530,286,31,predict.warning?red:mint);
    text(predict.warning?predict.warning.split('.')[0]:'Mint ring = dock',530,321,21);
  }
  function charging(s){
    coast(s.t);
    box(0,0,640,148,'#101e3b');
    const bad=s.fault&&!s.checked;
    text('BUILDING '+s.load+' kW',24,27,24,ice,'left');
    text('TOTAL '+s.meter+' / 120 kW',615,27,26,bad?gold:s.total>120?red:mint,'right');
    bar(24,54,592,18,s.meter/120,s.total>120?red:mint);
    text(bad?'METER SUSPECT · VERIFY':s.over>0?'OVERLOAD · REDUCE POWER':'GRID CONNECTED',320,104,28,bad||s.over?gold:mint);
    bar(24,132,592,6,s.over/2,red);
    for(let i=0;i<3;i++){
      const car=s.cars[i],x=112+208*i;
      box(x-95,162,190,193,'#11203af5');
      if(car.empty){text('CLEAR',x,253,25,mint);continue;}
      text('0'+(i+1)+'   '+Math.ceil(car.deadline)+'s',x,190,28,car.deadline<4?red:white);
      vehicle(x,240,[blue,orange,mint][i]);
      for(let j=0;j<car.level;j++)box(x+44+j*9,240+Math.sin(s.t*7+j)*5,5,15,gold);
      bar(x-79,283,158,12,car.charge/car.demand,mint);
      text(car.level*10+' kW',x,324,30,gold);
    }
  }
  function club(s){
    sky(s.t);
    const colors=[mint,gold,'#d7a5ff',blue];
    for(let i=0;i<4;i++){
      const x=89+i*116;
      box(x,0,114,360,s.pressed[i]>0?'#405282':'#1c254a');
      for(let j=0;j<6;j++)box(x,(s.t*110+60*j)%360,114,1,'#36466f');
      box(x,290,114,7,colors[i]);text(['D','F','J','K'][i],x+57,329,35,colors[i]);
      for(let side of [-1,1])for(let k=0;k<8;k++)box(320+side*(248+9*k),280,6,-Math.abs(Math.sin(s.t*(i+3)+k*.5))*100,colors[i]);
    }
    for(const n of s.notes){
      const y=273+(s.t-n.at)*140;if(n.gone||y<-12||y>315)continue;
      const x=146+n.lane*116;
      if(n.noise){box(x-28,y-16,56,32,'#972d4c');text('×',x,y,37,white);}
      else{box(x-41,y-15,82,30,colors[n.lane]);text(['Sa','Re','Ga','Pa'][n.lane],x,y,24,navy);}
    }
    line([[82,273],[558,273]],gold,3);
    text('×'+s.combo,45,120,30,gold);text(s.caught,597,120,30,white);
  }
  function hoops(s){
    coast(s.t);
    for(let i=0;i<14;i++)box(i*50,238,4,70,navy);
    box(0,235,640,5,navy);box(0,305,640,55,'#be573f');box(0,308,640,3,white);
    line([[455,310],[380,360]],white,3);
    const x=s.rim,y=s.high;
    box(x+53,y-31,9,333-y,navy);
    box(x+44,y-98,9,110,white);
    for(let i=0;i<5;i++)line([[x-33+i*16,y],[x-16+i*8,y+44]],white,2);
    for(let i=0;i<4;i++)line([[x-33+i*16,y],[x-8+i*8,y+44]],ice,1);
    if(!s.flight){
      const a=s.angle*Math.PI/180;
      for(let k=1;k<16;k++){
        const t=k*.043;
        const px=94+Math.cos(a)*s.power*t,py=276-Math.sin(a)*s.power*t+450*t*t;
        if(px>x-30)break;
        circle(px,py,3,white);
      }
    }
    if(s.flight)s.trail.forEach(([x,y],i)=>circle(x,y,1+i*.56,'#ffbb776b'));
    circle(s.x,s.y,15,navy);circle(s.x,s.y,13,orange);
    c.save();c.translate(s.x,s.y);c.rotate(s.flight?s.t*8:0);
    line([[-13,0],[13,0]],navy);line([[0,-13],[0,13]],navy);c.restore();
    box(x-36,y-3,81,7,'#ff5429');
    text('ANGLE '+Math.round(s.angle)+'°      POWER '+Math.round(s.power),24,333,24,white,'left');
    text(s.made+' / 5 baskets',617,333,25,gold,'right');
  }
  const render=[runner,thermal,rotor,vector,charging,club,hoops];
  return (canvas,id,state)=>{
    c=canvas.getContext('2d');c.setTransform(canvas.width/640,0,0,canvas.height/360,0,0);
    c.save();render[id](state);c.restore();
  };
})();
