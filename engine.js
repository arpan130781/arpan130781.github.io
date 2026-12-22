// Game rules. One fixed simulation tick is 1/120 second. No DOM or wall clock here.
const MumbaiGames=(()=>{
  const turn=Math.PI*2, cap=(v,l,h)=>Math.max(l,Math.min(h,v));
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function base(){
    return {t:0,score:0,combo:0,lives:3,done:false,hint:'',flash:0,
      feedback(msg,good=true,pitch=0){
        this.hint=msg;this.flash=1.25;this.good=good;this.chime=good?pitch+1:-1;
      },
      hit(points,msg,pitch){
        this.combo++;this.score+=points+Math.min(10,this.combo-1)*5;
        this.feedback(msg,true,pitch);
      },
      miss(msg){
        this.combo=0;this.lives--;this.feedback(msg,false);
        if(this.lives<=0)this.finish(false,msg);
      },
      finish(win,msg){
        if(this.done)return;
        this.done=true;this.win=win;this.result=msg;
        if(win)this.score+=this.lives*50;
      },
      tick(dt){
        if(this.done)return;
        this.t+=dt;this.flash=Math.max(0,this.flash-dt);this.update(dt);
      }
    };
  }
  // Decode each target header. Gate order changes, but its address never does.
  function relay(rand){
    const ids=['101','102','103'];
    const s={...base(),
      lane:1,position:1,ids,progress:0,hops:0,delivered:0,route:[],change:0,
      renew(){
        this.route=ids.slice();
        for(let i=2;i>0;i--){const j=Math.floor(rand()*(i+1));[this.route[i],this.route[j]]=[this.route[j],this.route[i]];}
        let dest=Math.floor(rand()*3);
        if(dest===this.lane)dest=(dest+1+Math.floor(rand()*2))%3;
        this.target=this.route[dest];
        this.hazard=this.hops<3?-1:(dest+1)%3;
        this.checked=false;
        this.flipped=false;
      },
      input(i){this.lane=cap(this.lane+i*2-1,0,2);},
      point(x){this.lane=cap(Math.floor(x*3/640),0,2);},
      update(dt){
        this.position+=(this.lane-this.position)*(1-Math.exp(-dt*19));
        const old=this.progress;
        this.progress+=dt/(3.15-this.hops*.115);
        if(!this.checked&&this.progress>=.50){
          this.checked=true;
          if(this.hazard!==-1 && Math.abs(this.position-this.hazard)<.43)this.miss('Interference! Avoid the red burst halfway.');
        }
        if(this.done)return;
        if(this.hops>=7 && !this.flipped && this.progress>=.34){
          this.flipped=true;
          const d=this.route.indexOf(this.target);
          const j=(d+2)%3;
          [this.route[d],this.route[j]]=[this.route[j],this.route[d]];
          this.hazard=-1;
          this.feedback('Gate swap! Follow the ID.');
        }
        if(old<1&&this.progress>=1){
          if(Math.abs(this.position-this.route.indexOf(this.target))<.46){
            this.delivered++;
            this.hit(100,'Frame accepted · 0x'+this.target,2);
          } else this.miss('Wrong address. Match all three digits.');
          if(this.done)return;
          if(++this.hops===12)return this.finish(true,this.delivered+' delivered out of 12. CAN receivers filter frames by identifier. The lanes represent those filters.');
          this.progress=0;this.renew();
        }
      }
    };s.renew();return s;
  }
  // First-order heat balance with fan inertia and a stuck primary sensor.
  function heat(rand){
    const loads=[2,1,3,1,2,4,2,1,3,2];
    if(rand()>.5)loads.splice(1,5,3,1,4,2,1);
    return {...base(),
      temp:35,power:2,fan:2,load:2,fault:false,backup:false,frozen:0,
      safe:0,health:100,history:[35],next:0,
      get reading(){return this.fault&&!this.backup?this.frozen:this.temp;},
      input(i){
        if(i===1){
          if(!this.fault){this.feedback('Both sensors agree. Main online.');return;}
          if(!this.backup){this.backup=true;this.hit(75,'Backup active. Check your cooling.',3);}
        } else this.power=cap(this.power+(i===0?-1:1),0,4);
      },
      update(dt){
        const section=Math.min(9,Math.floor(this.t/5));
        this.load=loads[section];
        const fault=section===3||section===7;
        if(fault&&!this.fault){this.frozen=this.temp;this.backup=false;this.feedback('Signal stuck! Switch to backup.',false);}
        if(!fault)this.backup=false;
        this.fault=fault;
        this.fan+=(this.power-this.fan)*dt*2.4;
        this.temp+=(1.23*(this.load-this.fan)-.08*(this.temp-35))*dt;
        const error=Math.abs(this.temp-35);
        if(error<=2 && (!fault||this.backup))this.safe+=dt;
        if(error>2)this.health-=dt*(5+Math.min(15,4*(error-2)));
        if(fault&&!this.backup)this.health-=dt*8;
        this.health=cap(this.health,0,100);
        if(this.t>=this.next){
          this.next+=.2;this.history.push(this.reading);
          if(this.history.length>90)this.history.shift();
          this.score+=Math.max(0,5-Math.round(error*2));
        }
        if(this.health<=0)return this.finish(false,'The enclosure tripped. Match the heat level first, then correct any remaining drift.');
        if(this.t>=50)this.finish(this.safe>=32,Math.floor(this.safe)+' seconds in range. Cooling takes time to respond. Switch to backup whenever the sensor stalls.');
      }
    };
  }
  function lock(rand){
    const start=rand()>.5?1:-1;
    return {...base(),
      speed:.9*start,rotor:-Math.PI/2,field:0,held:0,aim:null,locked:0,
      blind:false,on:true,streak:0,mark:0,
      get target(){return this.rotor+Math.PI/2;},
      input(i){this.held=i?1:-1;this.aim=null;},
      release(){this.held=0;},
      point(x,y){if(Math.hypot(x-320,y-177)>25)this.aim=Math.atan2(y-177,x-320);},
      update(dt){
        const t=this.t, part=Math.floor(t/8);
        this.speed=start*[.9,1.35,-1.03,1.45,-1.6,1.8][Math.min(5,part)]*(1+.15*Math.sin(t*1.1));
        this.rotor+=this.speed*dt;
        const change=this.aim===null?this.held*3.9*dt:cap(delta(this.aim,this.field),-dt*5,dt*5);
        this.field+=change;
        this.blind=t>12&&t%6>4.6;
        this.on=Math.abs(delta(this.target,this.field))<.51;
        this.streak=this.on?this.streak+dt:0;
        if(this.on)this.locked+=dt;
        if(t>=this.mark){
          this.mark+=.2;
          if(this.on)this.score+=(this.blind?14:6)+Math.min(6,Math.floor(this.streak));
        }
        if(t>=48)this.finish(this.locked>=26,Math.floor(this.locked)+' seconds locked. The field produces maximum torque near a right angle to the rotor in this idealised motor.');
      }
    };
  }
  // Six unit voltage vectors and a zero state. Axial coordinates become a hex lattice.
  const vectors=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1],[0,0]];
  const bits=['100','110','010','011','001','101','000'];
  const distance=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[0]+a[1]-b[0]-b[1]));
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const routes=[
    {start:[-3,0],goal:[3,0],rocks:[[0,1],[1,-1],[-2,2]],cells:[[0,0]],max:13},
    {start:[-3,1],goal:[3,-2],rocks:[[-1,1],[0,0],[1,-2],[2,0]],cells:[[-1,0],[1,-1]],max:23},
    {start:[-2,3],goal:[2,-3],rocks:[[0,0],[0,1],[2,-1],[-2,1],[0,-2]],cells:[[-1,2],[2,0],[1,-2]],max:35}
  ];
  function pilot(){
    const s={...base(),
      level:0,preview:0,previous:6,anim:0,
      start(){
        const r=routes[this.level];
        this.pos=r.start;this.from=this.pos;this.vel=[0,0];this.cells=r.cells.slice();
        this.goal=r.goal;this.rocks=r.rocks;this.fuel=r.max;this.previous=6;this.preview=0;this.anim=0;
      },
      predict(i=this.preview){
        const vel=add(this.vel,vectors[i]),pos=add(this.pos,vel);
        const cost=1+[...bits[i]].filter((v,k)=>bits[this.previous][k]!==v).length;
        const outside=distance(pos,[0,0])>3,fast=distance(vel,[0,0])>1;
        const blocked=this.rocks.some(p=>same(p,pos));
        return {vel,pos,cost,warning:fast?'Too fast. Brake or steer.':outside?'Off the grid. Brake or turn.':blocked?'Rock ahead. Pick a different vector.':''};
      },
      input(i){
        if(i<7){this.preview=i;this.flash=0;return;}
        if(i===8){this.start();this.feedback('Course reset.');return;}
        const step=this.predict();
        if(step.warning){this.feedback(step.warning,false);return;}
        if(step.cost>this.fuel)return this.finish(false,'Out of energy. Use 000 to coast and avoid unnecessary changes.');
        this.from=this.pos;this.pos=step.pos;this.anim=1;this.vel=step.vel;this.previous=this.preview;
        this.fuel-=step.cost;
        const index=this.cells.findIndex(p=>same(p,this.pos));
        if(index>=0){this.cells.splice(index,1);this.feedback('Energy cell collected.',true,3);}
        if(same(this.pos,this.goal)&&!this.cells.length&&same(this.vel,[0,0])){
          this.hit(300+10*this.fuel,'Docked! Next course.',4);
          if(++this.level===routes.length)return this.finish(true,'Three clean landings. Predicting the next state lets you plan for momentum and switching costs.');
          this.start();return;
        }
        if(!this.fuel)return this.finish(false,'No energy left. Try coasting with 000 between turns.');
        const viable=vectors.some((v,j)=>{const p=this.predict(j);return !p.warning&&p.cost<=this.fuel;});
        if(!viable)this.finish(false,'Not enough energy left for another safe move. Try coasting more often.');
      },
      update(dt){this.anim=Math.max(0,this.anim-dt*5);}
    };s.start();return s;
  }
  // Discrete power allocation in real time. One occupied bay per queue.
  function grid(rand){
    const s={...base(),
      cars:[],sent:0,served:0,load:50,over:0,clock:0,fault:false,checked:false,
      get total(){return this.cars.reduce((n,c)=>n+c.level*10,this.load);},
      get meter(){return this.total-(this.fault&&!this.checked?30:0);},
      spawn(k){
        if(this.sent>=10){this.cars[k]= {level:0,empty:true};return;}
        const demand=12+Math.floor(rand()*6);
        const deadline=this.sent<3?[10,15,20][k]:12+Math.floor(rand()*6);
        this.cars[k]={level:0,charge:0,deadline,demand,id:++this.sent};
      },
      input(i){
        if(i===3){
          if(this.fault&&!this.checked){this.checked=true;this.hit(35,'Verified meter connected.',1);}
          else this.feedback('Meter checked. No discrepancy.');
          return;
        }
        const car=this.cars[i];if(!car.empty)car.level=(car.level+1)%4;
      },
      update(dt){
        this.load=[50,70,60,80,40,70,50][Math.floor(this.t/6)%7];
        const fault=this.t%18>=10;
        if(!fault)this.checked=false;
        if(!this.fault&&fault)this.feedback('Meter suspect. Verify the load.',false);
        this.fault=fault;
        if(this.total>120)this.over+=dt;else this.over=Math.max(0,this.over-dt*2);
        if(this.over>=2){
          this.cars.forEach(c=>c.level=0);this.over=0;
          this.miss('Breaker tripped! Reconnect each car.');
          if(this.done)return;
        }
        for(let i=0;i<3;i++){
          const car=this.cars[i];if(car.empty)continue;
          car.deadline-=dt;car.charge+=car.level*dt;
          if(car.charge>=car.demand||car.deadline<=0){
            if(car.charge>=car.demand){this.served++;this.hit(80+Math.floor(car.deadline)*4,'Car '+car.id+' ready.',i+1);}
            else this.miss('Car '+car.id+' left short. Prioritise low timers.');
            if(this.done)return;
            this.spawn(i);
          }
        }
        if(this.cars.every(c=>c.empty))this.finish(this.served>=8,this.served+' of 10 charged. Allocating power before departure matters as much as avoiding overload.');
      }
    };
    for(let i=0;i<3;i++)s.spawn(i);
    return s;
  }

  function song(rand){
    const score=[0,1,2,1,2,3,2,3,1,2,1,0, 3,2,3,1,2,0,1,2,3,1,0,2, 0,2,3,1,0,1,2,3,2,1,2,0];
    let at=2.6;
    const notes=[];
    score.forEach((lane,i)=>{
      notes.push({lane,at,noise:false});
      if(i%3===2){
        notes.push({lane:(lane+1+Math.floor(rand()*3))%4,at:at+.26,noise:true});
      }
      at+=i<12 ? .72 : i<24 ? .57 : .46;
    });
    return {...base(),
      notes,lives:8,perfect:0,caught:0,pressed:[0,0,0,0],
      input(i){
        this.pressed[i]=.16;
        const n=this.notes.find(n=>!n.gone&&n.lane===i&&Math.abs(n.at-this.t)<.195);
        if(!n){if(this.t>2)this.miss('Off beat. Tap at the bright line.');return;}
        n.gone=true;
        if(n.noise){this.miss('Noise leak! Let the red crosses pass.');return;}
        const perfect=Math.abs(n.at-this.t)<.09;
        this.caught++;if(perfect)this.perfect++;
        this.hit(perfect?140:80,perfect?'Perfect':'Good',i);
      },
      point(x){this.input(cap(Math.floor((x-88)/116),0,3));},
      update(dt){
        this.pressed=this.pressed.map(v=>Math.max(0,v-dt));
        for(const n of notes){
          if(!n.gone&&this.t>n.at+.195){
            n.gone=true;
            if(!n.noise)this.miss('Missed note. Watch the line.');
            if(this.done)return;
          }
        }
        if(this.t>=at+.6)this.finish(true,this.caught+' of 36 notes, '+this.perfect+' perfect. You picked out the melody while letting the noise pass. My speech project tackles the same problem with recorded audio.');
      }
    };
  }
  function hoops(rand){
    const s={...base(),
      shots:0,made:0,x:94,y:276,r:13,angle:55,power:665,flight:false,trail:[],bucket:false,
      rim:473,high:163,vx:0,vy:0,
      aim(x,y){
        const dx=x-94,dy=276-y;
        this.angle=cap(Math.atan2(dy,dx)*180/Math.PI,22,82);
        this.power=cap(Math.hypot(dx,dy)*3.8,350,840);
      },
      point(x,y){if(!this.flight)this.aim(x,y);},
      input(i){
        if(this.flight)return;
        if(i===0||i===1)this.angle=cap(this.angle+(i===0?-2:2),22,82);
        if(i===2||i===3)this.power=cap(this.power+(i===2?-12:12),350,840);
        if(i===4){
          this.shots++;this.flight=true;this.bucket=false;this.trail=[];
          this.vx=Math.cos(this.angle*Math.PI/180)*this.power;
          this.vy=-Math.sin(this.angle*Math.PI/180)*this.power;
          this.since=0;
        }
      },
      update(dt){
        if(!this.flight)return;
        const old=this.y,oldX=this.x;
        this.since+=dt;
        this.x+=this.vx*dt;
        this.y+=this.vy*dt+450*dt*dt;
        this.vy+=900*dt;
        this.trail.push([this.x,this.y]);if(this.trail.length>14)this.trail.shift();
        const wall=this.rim+44-this.r;
        if(this.x>wall&&oldX<=wall&&this.y>this.high-98&&this.y<this.high+10){
          this.x=wall;this.vx=-this.vx*.66;
        }
        for(const x of [this.rim-33,this.rim+33]){
          const d=Math.hypot(this.x-x,this.y-this.high);
          if(d<16&&d>0){
            const nx=(this.x-x)/d,ny=(this.y-this.high)/d,dot=nx*this.vx+ny*this.vy;
            this.x=x+nx*16;this.y=this.high+ny*16;
            if(dot<0){this.vx-=1.63*dot*nx;this.vy-=1.63*dot*ny;}
          }
        }
        if(!this.bucket&&old<=this.high&&this.y>this.high&&Math.abs(this.x-this.rim)<19){
          this.made++;this.bucket=true;this.vx*=.1;this.vy*=.65;this.hit(120,'Swish! '+this.made+' baskets',4);
        }
        if(this.y>380||this.x>660||this.x<0||this.since>3){
          if(!this.bucket){this.combo=0;this.feedback('Missed. Adjust your arc and power.',false);}
          if(this.shots===10)return this.finish(this.made>=5,this.made+' baskets in ten shots. The same launch angle needs more speed as the hoop moves away.');
          if(this.bucket||this.shots%3===0){this.rim=380+rand()*170;this.high=137+rand()*75;}
          this.flight=false;this.x=94;this.y=276;this.trail=[];
        }
      }
    };return s;
  }
  const list=[
    ['CAN Runner','CAN motion control',relay,'Steer a packet through 12 gates. Match the ID below your courier. Dodge red bursts halfway down the track and watch for late gate swaps. Three misses end the run.','← → or tap a lane',['← Left','Right →'],['ArrowLeft','ArrowRight']],
    ['Heatwave','ChronosRT',heat,'Keep the enclosure between 33 and 37 °C for 32 of 50 seconds. Match the fan to the heat, then correct the drift. When the sensor freezes, switch to backup.','← → fan · B for backup',['− Fan','Backup','+ Fan'],['ArrowLeft','b','ArrowRight']],
    ['Phase Chase','Sensorless FOC',lock,'Hold the gold pointer in the mint arc for 26 of 48 seconds. Keep the field 90° from the rotor. Follow it through reversals and predict its path when the sensor goes dark.','Drag around the motor or hold ← →',['↶ Left','Right ↷'],['ArrowLeft','ArrowRight']],
    ['Vector Pilot','Predictive motor control',pilot,'Collect gold cells and dock at the mint ring at zero speed. Choose an arrow and press Move. Use 000 to keep drifting, then thrust in reverse to stop. Each move costs 1 plus the bits you change.','1–6 thrust · 0 coast · Space to move',['100 →','110 ↗','010 ↖','011 ←','001 ↙','101 ↘','000','Move','Reset'],['1','2','3','4','5','6','0',' ','r']],
    ['Grid Rush','Secure smart charging',grid,'Charge at least 8 of 10 cars before their timers expire. Tap a bay to cycle 0, 10, 20, 30 kW. Staying above 120 kW for two seconds trips the line. Verify suspect readings. Three strikes end the shift.','1–3 bays · V to verify',['Bay 1','Bay 2','Bay 3','Verify'],['1','2','3','v']],
    ['Signal Club','REQUIEM',song,'Catch 36 falling notes on the gold line. Let the red crosses pass. Each hit plays a note from the synthesizer. The tempo speeds up twice. Eight mistakes end the set.','D F J K or tap the four lanes',['D · Sa','F · Re','J · Ga','K · Pa'],['d','f','j','k']],
    ['Seaside Hoops','Junior NBA',hoops,'Sink five of ten shots on the seafront court. Drag towards the hoop to set your shot or adjust the angle and power below. The dotted path predicts the first part of the flight.','← → angle · ↓ ↑ power · Space to shoot',['− Aim','+ Aim','− Pwr','+ Pwr','Shoot'],['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' ']]
  ].map(([name,project,make,goal,keys,buttons,codes],index)=>({index,name,project,make,goal,keys,buttons,codes}));
  return {list,turn,bits,vectors,routes,cap};
})();
if(typeof module!=='undefined')module.exports=MumbaiGames;
