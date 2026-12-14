let keys={},cruiseDist=0,cruiseRoad=0,hit=0,best=0,lastSkid=0,skids=[],smoke=[],camIn=0,count=0,gearPop=0;
try{best=Number(localStorage.getItem('hoshimi:time'))||0}catch{}
function byDistance(r,d){
 let lo=0,hi=r.length-1;
 while(lo<hi){let m=(lo+hi+1)>>1;if(r[m].d>d)hi=m-1;else lo=m}
 let p=r[lo],t=clamp((d-p.d)/p.len),a=p.next;
 return {x:mix(p.x,a.x,t),z:mix(p.z,a.z,t),y:mix(p.y,a.y,t),yaw:p.yaw+wrap(a.yaw-p.yaw)*t,grade:mix(p.grade,a.grade,t),p,dist:d,t,off:0,ds:0}
}
function beginAuto(){
 if(trial){toast('请先结束计时挑战');return}
 driveAuto=!driveAuto;started=true;
 if(driveAuto){cruiseDist=nearest.dist;cruiseRoad=nearest.p.id;v=clamp(v,0,36);slip=0;orbit=0;tilt=0;heading=followYaw=nearest.yaw}
 else toast('已交还驾驶控制')
}
function clockText(t){return Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')}
function runTrial(){
 if(trial){trial=null;toast('已退出计时挑战');return}
 spawn(0);started=true;camera=0;skids=[];trial={time:-3,gate:1,finish:false};toast('按顺序通过八座光门')
}
function physics(dt){
 let gas=!!(keys.KeyW||keys.ArrowUp),brake=!!(keys.KeyS||keys.ArrowDown),slide=!!keys.Space,turn=+(keys.KeyD||keys.ArrowRight||false)-Number(keys.KeyA||keys.ArrowLeft||false),before=v;
 if(trial){
  trial.time+=dt;
  if(trial.time<0){v=0;return}
  let goal=main[places[trial.gate%8]];
  if(hypot(playerX-goal.x,playerZ-goal.z)<10&&abs(wrap(heading-goal.yaw))<1.5){
   trial.gate++;
   if(trial.gate>8){let old=best;if(!best||trial.time<best){best=trial.time;try{localStorage.setItem('hoshimi:time',best)}catch{}}
    toast((!old||trial.time<old?'新纪录  ':'环湾完赛  ')+clockText(trial.time));trial=null
   }else toast('通过光门  '+(trial.gate-1)+' / 8')
  }
 }
 if(gas||brake||turn||slide){driveAuto=false;started=true}
 hit=max(0,hit-dt);
 if(driveAuto){
  let r=roads[cruiseRoad],future=byDistance(r,min(r.lengthM-.01,cruiseDist+41)),curvature=wrap(future.yaw-heading);
  v=ease(v,31-13*min(1,abs(curvature)*1.5),.94,dt);
  cruiseDist+=v*dt;
  if(cruiseDist>=r.lengthM){
   if(cruiseRoad){let p=links[cruiseRoad-1].at(-1);let i=keyPoints.indexOf(p);cruiseRoad=0;cruiseDist=main.find(q=>q.k===i).d;r=main}
   else cruiseDist-=r.lengthM
  }
  nearest=byDistance(r,cruiseDist);playerX=ease(playerX,nearest.x,16,dt);playerZ=ease(playerZ,nearest.z,16,dt);
  heading=nearest.yaw;steer=ease(steer,clamp(curvature*1.4,-1,1),6,dt);drifting=false;braking=false;boosting=false;
 }else{
  let speed=abs(v),limit=model.top/3.6;
  braking=brake&&v>0||slide;
  boosting=!!(gas&&(keys.ShiftLeft||keys.ShiftRight)&&boost>.01&&v>3);
  boost=clamp(boost+(boosting?-.29:keys.ShiftLeft||keys.ShiftRight?0:.082)*dt);
  if(brake&&gas)v=Math.sign(v)*max(0,speed-24*dt);
  else if(gas)v+=(v<0?22:model.acc*(1-.76*clamp((speed/limit)**1.43))+(boosting?13:0))*dt;
  else if(brake)v-=(v>0?25:6)*dt;
  else v=Math.sign(v)*max(0,speed-dt*(2.09+speed*.053));
  if(slide)v=Math.sign(v)*max(0,abs(v)-dt*(turn?8.8:21));
  v=clamp(v,-15,boosting?limit*1.15:max(limit,before-9*dt));
  steer=ease(steer,turn,turn?7.8:12,dt);
  drifting=slide&&abs(steer)>.12&&abs(v)>5;
  let steerPower=model.grip*clamp(speed/6)*mix(1.72,.69,clamp(speed/73))*(drifting?1.67:1);
  heading=wrap(heading+steer*steerPower*dt*Math.sign(v));
  slip=ease(slip,steer*(drifting?.57:.043+snow*.069+rain*.021)*clamp(speed/13),drifting?5:7,dt);
  let dir=heading-slip*Math.sign(v);
  let target=nearest.yaw;
  if(cos(heading-target)<0)target+=PI;
  let err=wrap(target-heading);
  if(!turn&&!slide&&abs(err)<.48&&speed>4&&!nearest.p.junction){
   heading=wrap(heading+err*clamp(2.6*dt))
  }
  playerX+=sin(dir)*v*dt;playerZ+=cos(dir)*v*dt;
  nearest=findRoad(playerX,playerZ);let edge=nearest.p.width-.93;
  if(nearest.ds>edge){
   let t=edge/nearest.ds;
   playerX=mix(nearest.x,playerX,t);playerZ=mix(nearest.z,playerZ,t);
   let rd=nearest.yaw;if(cos(heading-rd)<0)rd+=PI;
   if(abs(v)>6){
    if(hit<=0){v*=1-.26*abs(sin(heading-rd));hit=.44}
    heading=wrap(heading+wrap(rd-heading)*clamp(dt*12));slip*=.86;
   }
  }
 }
 playerY=nearest.y;zone=nearest.t>.99999?nearest.p.next.zone:nearest.p.zone;grade=nearest.grade*cos(heading-nearest.yaw);
 distance+=abs(v)*dt;wheel+=v*dt/.376;camShake=ease(camShake,clamp((v-before)/dt,-20,15),6,dt);
 let speed=abs(v),old=gear;gear=v<-.1?'R':min(7,1+floor(speed/14));if(gear!==old)gearPop=.11;gearPop=max(0,gearPop-dt);
 rev=ease(rev,v<0?.16+speed/20:min(.996,.12+speed*.005+mod(speed,14)*.033+(gas?.099:0)),11,dt);
 followYaw+=wrap(heading-slip*.54-followYaw)*clamp(1-exp(-dt*7.5));
 if(!drag&&!freeLook&&speed>1&&camera!==3){orbit=ease(wrap(orbit),0,5,dt);tilt=ease(tilt,0,4,dt)}
 if(drifting||braking&&speed>21){
  if(abs(lastSkid-distance)>.78){lastSkid=distance;
   for(let s of [-1,1]){
    let x=playerX-1.37*sin(heading)+s*.86*cos(heading),z=playerZ-1.37*cos(heading)-s*.86*sin(heading);
    skids.push([x,playerY+.01,z,sec,dirForSkid()]);smoke.push([x,playerY+.33,z,sec,rnd()])
   }
  }
 }
 function dirForSkid(){return heading-slip}
}
let hero=1,extDist=7.85,viewHeight=2.21;
function setView(dt){
 let garage=menu==='garage',photo=menu==='photo',inside=camera===1&&!garage&&!photo;
 hero=ease(hero,started?0:1,3.2,dt);
 speedF=ease(speedF,clamp(abs(v)/102)+(boosting?.16:0),3.8,dt);
 
 let f=min(W*.83,H*1.39)*(1-speedF*.15);
 F=f*(photo?photofov:inside?.89:garage?.82:1);hx=W*.5;hy=H*.5;
 if(inside){
  yaw=heading+clamp(orbit,-1.31,1.31);
  pitch=.038-grade+tilt*.26+camShake*-.00084;
  cx=playerX-.36*cos(heading)-.09*sin(heading);cz=playerZ+.36*sin(heading)-.09*cos(heading);cy=playerY+1.075
 }else{
  if(camera===3&&!drag&&!menu)orbit=wrap(orbit+dt*.178);
  yaw=garage?heading+garageAngle:(photo?heading:followYaw)+orbit+hero*(.284+.12*(1-smooth(sec/3.9)));
  let mult=camera===2?1.55:camera===3?1.24:1,dist=garage?7.05:mult*(8.24+speedF*.72)*zoom;
  extDist=photo||garage?dist:ease(extDist,dist,5.2,dt);
  let angle=(garage?.175:camera===2?.279:camera===3?.205:.207)+tilt;
  angle=clamp(angle,.023,1.15);
  let len=extDist*cos(angle),el=extDist*sin(angle);
  cx=playerX-sin(yaw)*len;cz=playerZ-cos(yaw)*len;cy=playerY+.61+el-grade*len*cos(yaw-heading);
  pitch=angle-Math.atan((garage?.057:photo?.075:.146)*H/F)-grade*cos(yaw-heading)+camShake*.00086;
  if(garage)hx=W*.654
 }
 ss=sin(yaw);cc=cos(yaw);sp=sin(pitch);cp=cos(pitch);
 return inside
}
function dust(){
 skids=skids.filter(a=>sec-a[3]<4.8).slice(-190);
 for(let [x,y,z,t,d] of skids){let a=proj(x,y,z),b=proj(x+1.4*sin(d),y,z+1.4*cos(d));if(a[2]>1&&b[2]>1)line(g,a[0],a[1],b[0],b[1],css([19,22,27],.42*(1-(sec-t)/5)),.175*F/a[2])}
 if(trial){
  let p=main[places[trial.gate%8]],a=proj(p.x,p.y,p.z);
  if(a[2]>2&&a[2]<220){
   for(let i of [-1,1]){let l=proj(...pos(p,5.92*i)),b=proj(...pos(p,5.92*i,5.4));if(l[2]>.5){line(g,...l.slice(0,2),...b.slice(0,2),'#ff337b',F*.27/a[2]);glow(g,b[0],b[1],F*2/a[2],[255,102,168],.77)}}
   label(g,'CHECKPOINT',a[0],a[1]-F*5/a[2],clamp(F*.48/a[2],12,34),'white','italic 900')
  }
 }
}
function weatherFX(inside){
 smoke=smoke.filter(a=>sec-a[3]<1.26);
 for(let [x,y,z,t,k] of smoke){
  let age=sec-t,p=proj(x+age*(k-.5),y+age*.68,z);
  if(p[2]>.9)glow(g,p[0],p[1],F/p[2]*(age+.24),[222,222,240],.29*(1-age/1.26))
 }
 let petals=zone===0||zone===7;
 if(petals||snow>.02)for(let j=0;j<(snow>.02?250:71);j++){
  let a=NOISE[2*j],k=NOISE[j+823],p=mod(sec*(.066+k*.11)+a+.001*distance,1),y=p*H,x=W*mod(NOISE[j+100]+sin(sec*.78+a*50)*.05+sec*.037+.5+(NOISE[j+100]-.5)*p*.4-yaw*.38,1.04);
  let r=clamp((k**4)*W*.005,.96,8);
  oval(g,x,y,r,r*(.4+.35*sin(j+sec*3)),css(snow>.02?[248,250,255]:[255,180+48*k,209+22*k],(.55+k*.39)*(snow>.02?snow:1)),sec*1.8+k*45)
 }
 if(rain>.016){
  for(let i=0;i<420;i++){
   let k=NOISE[i+300],x=mod(NOISE[i]*W+sec*140,W),y=mod(NOISE[i+504]*H+sec*H*(.85+k*.8),H);
   line(g,x,y,x+3+(x-hx)*.034*speedF,y+11*k+7,css([217,234,255],rain*(.13+k*.31)),.6+k*.73)
  }
  if(inside){let t=.145+1.21*(.5+.5*cos(sec*4.7));
   for(let j=0;j<280;j++){let x=NOISE[j+8]*W,y=mod(NOISE[j+705]*H+sec*13,H),r=1+NOISE[j]*3;
    if(y>H*.7||atan2(H*.72-y,x-W*.17)<t)continue;
    oval(g,x,y,r,r*1.2,css([49,62,88],.22*rain));oval(g,x-.3,y+r*.5,r*.8,.81,css([232,243,255],.6*rain))
   }
   for(let x of [.145,.52]){let a=x*W,b=H*.74,k=min(H*.64,W*.43);line(g,a,b,a+cos(t)*k*.71,b-sin(t)*k*.71,'#242632',W*.004);line(g,a+cos(t)*k*.33,b-sin(t)*k*.33,a+cos(t)*k,b-sin(t)*k,'#10101a',W*.006)}
  }
 }
 if(speedF>.47){for(let i=0;i<48;i++){let x=mod(NOISE[i+43]+sec*.9,1),s=(i%2?1:-1),a=hx+s*W*(.27+x*.22),b=H*(NOISE[i]*.76+.22);line(g,a,b,a+s*W*.08,b+(b-hy)*.16,css([255,247,248],x*(speedF-.47)*.52),1.1)}}
}


