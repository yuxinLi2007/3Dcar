'use strict';
const $=id=>document.getElementById(id),road=$('road'),hud=$('hud'),g=road.getContext('2d',{alpha:false}),u=hud.getContext('2d');
const {PI,sin,cos,tan,abs,min,max,sqrt,hypot,atan2,floor,round,pow,exp}=Math,TAU=2*PI,clamp=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,t)=>a+(b-a)*t,mod=(v,n)=>((v%n)+n)%n,wrap=a=>mod(a+PI,TAU)-PI,ease=(v,t,k,dt)=>mix(v,t,1-exp(-dt*k)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
let seed=1891;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>mix(a,b,rnd()),pick=a=>a[floor(rnd()*a.length)],arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),rgb=s=>[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)],blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),mul=(a,b)=>a.map(v=>v*b),css=(a,l=1)=>'rgba('+round(a[0])+','+round(a[1])+','+round(a[2])+','+l+')';
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function grad(c,x,y,r,s,colors,rad=false){let f=rad?c.createRadialGradient(x,y,0,x,y,r):c.createLinearGradient(x,y,r,s);colors.forEach((z,i)=>Array.isArray(z)?f.addColorStop(z[0],z[1]):f.addColorStop(i/(colors.length-1),z));return f}
function fill(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,col,angle=0){if(w<=0||h<=0)return;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=col;c.fill()}
function line(c,x,y,a,b,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function poly(c,p,color,stroke=0){c.beginPath();c.moveTo(...p[0]);for(let j=1;j<p.length;j++)c.lineTo(...p[j]);if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}}
function glow(c,x,y,r,color,k=1){if(r<=0)return;fill(c,grad(c,x,y,r,0,[[0,css(color,k)],[.14,css(color,k*.65)],[.44,css(color,k*.2)],[1,css(color,0)]],true),x-r,y-r,2*r,2*r)}
function label(c,txt,x,y,size,color='white',weight=700,align='center',font='Arial, "Microsoft YaHei", sans-serif'){c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y)}
let W,H,F,hx,hy,ratio=1,quality=0,qualityLevel=2,frametime=17,sec=0,elapsed=0,menu='',started=false,hidden=false,driveAuto=false,camera=0,drag=null,orbit=0,tilt=0,zoom=1,freeLook=0,garageAngle=.61,camShake=0,speedF=0,photofov=1,expose=1,blur=0,lightMode=0,sound=true,music=false;
const titles=['樱花海岸','翡翠海湾','跨海大桥','霓虹都市','欧式小镇','雪山公路','风车花田','私人庄园'],english=['SAKURA COAST','JADE COVE','SKYLINE BRIDGE','NEON CITY','OLD TOWN','ALPINE PASS','WINDMILL FIELDS','VILLA AZURE'];
const models=[{name:'VANTA  S',style:'锋刃超跑',color:0,acc:13.5,top:325,grip:1},{name:'ROSSA  GT',style:'流线双门',color:1,acc:12.9,top:318,grip:1.08},{name:'ORBIT  R',style:'经典宽体',color:3,acc:12.3,top:302,grip:1.19},{name:'AERIS  X',style:'极速翼车',color:2,acc:15,top:369,grip:.95}],paints=['eceff5','ea2032','ff8926','4fb8ed','9271df','292d3a','a2e260','f897b5'];
let carId=0,model=models[0],v=0,gear=1,rev=0,steer=0,braking=false,boost=1,boosting=false,drifting=false,slip=0,wheel=0,distance=0,zone=0,trial=null;
let hour=18.5,hourGoal=18.5,autoTime=false,climate=0,autoWeather=true,weatherClock=95,cloud=0,rain=0,snow=0,night=0,dusk=1,sunA=.74,sunH=.115,skyC=[],fogC=[],sunC=[],light=1,lights=false;
const hours=[10,15.5,18.5,22],times=['白天','下午','傍晚','夜晚'],conditions=['晴朗','多云','雨天','飘雪'];
const palettes=[['2477ca','86cdff','e4f5ff','adc6da','fffbdc'],['367bc5','9acdff','ffecc8','c7cfdf','ffebae'],['494795','cf81ac','ffcb96','e9a698','ffbd68'],['08112e','1a2555','535084','423d65','add8ff']].map(r=>r.map(rgb));
function atmosphere(dt){
 if(autoTime)hourGoal=10+mod(hourGoal-10+dt*.038,13);
 let diff=hourGoal-hour;hour=abs(diff)<.003?hourGoal:ease(hour,hourGoal,2.8,dt);
 if(autoWeather&&(weatherClock-=dt)<=0){climate=(climate+1+floor(rnd()*3))%4;weatherClock=range(70,145);toast('天气变化  ·  '+conditions[climate])}
 rain=ease(rain,+(climate===2),1.5,dt);snow=ease(snow,+(climate===3),1.5,dt);cloud=ease(cloud,[0,.57,1,.77][climate],1.5,dt);
 night=smooth((hour-18.6)/2.75);dusk=smooth((hour-15.5)/3)*(1-night);light=(1-.15*dusk-.71*night)*(1-.27*cloud);lights=lightMode===1||(lightMode===0&&(hour>18.25||climate>1));
 sunH=hour<=18.5?mix(.8,.116,clamp((hour-10)/8.5)):mix(.116,-.35,clamp((hour-18.5)/2.2));sunA=.72+(18.5-hour)*.04;
 let idx=hour<15.5?0:hour<18.5?1:2,t=clamp((hour-hours[idx])/(hours[idx+1]-hours[idx]));
 let cs=palettes[idx].map((a,i)=>blend(blend(a,palettes[idx+1][i],t),mul([[82,101,135],[156,178,204],[214,219,229],[185,197,206],[234,239,255]][i],1-night*.7),cloud*.93));skyC=cs.slice(0,3);fogC=cs[3];sunC=cs[4]
}
let cx,cy,cz,yaw,pitch,ss,cc,sp,cp,roll=0,playerX=0,playerZ=0,playerY=0,heading=0,grade=0,followYaw=0;
function world(x,y,z){let a=x-cx,b=z-cz,c=y-cy,l=a*ss+b*cc;return [(a*cc-b*ss),c*cp+l*sp,l*cp-c*sp]}
function proj(x,y,z){let a=x-cx,b=z-cz,c=y-cy,l=a*ss+b*cc,d=l*cp-c*sp;return [hx+(a*cc-b*ss)*F/d,hy-(c*cp+l*sp)*F/d,d]}
function point(p){return [hx+p[0]*F/p[2],hy-p[1]*F/p[2],p[2]]}
function resize(){
 let w=innerWidth,h=innerHeight;ratio=min(devicePixelRatio||1,2,2560/w);hud.width=round(w*ratio);hud.height=round(h*ratio);
 let cap=[848,1190,1728,2400][qualityLevel],s=min(max(1,devicePixelRatio||1),cap/w,sqrt(cap*cap*.65/(w*h)));
 W=road.width=round(w*s);H=road.height=round(h*s);hx=W/2;hy=H/2;
}
function timeStr(h){let t=round(h*60);return String(floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
let toastTimer;function toast(s){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.opacity=0,2100)}


