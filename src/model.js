// Local coordinates in metres, nose toward +Z. Smooth longitudinal lofts over transverse sections.
let verts=[],tris=[],rim=[],lamps=[],plate=[],carbuf=surface(1,1),depth,im,pixels;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=p=>{let n=hypot(...p)||1;return p.map(v=>v/n)};
function vertex(p,m,n){let a={p,n,m,x:0.5,y:0.5,z:0.5,r:0.5,g:0.5,b:0.5,pos:null};verts.push(a);return a}
function face(a,b,c,d,m){let n=unit(cross(sub(b,a),sub(c,a))),x=vertex(a,m,n),y=vertex(b,m,n),z=vertex(c,m,n);tris.push([x,y,z]);if(d)tris.push([x,z,vertex(d,m,n)])}
function grid(n,k,fn,mat){
 let pts=arr(n+1,i=>arr(k+1,j=>fn(i/n,j/k)));
 let vv=pts.map((row,i)=>row.map((p,j)=>vertex(p,mat,unit(cross(sub(pts[min(n,i+1)][j],pts[max(0,i-1)][j]),sub(row[min(k,j+1)],row[max(0,j-1)]))))));
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){let a=vv[i][j],b=vv[i+1][j],c=vv[i+1][j+1],d=vv[i][j+1];tris.push([a,b,c],[c,d,a])}
}
function block(x,y,z,w,h,d,m){
 let p=arr(8,i=>[x+w*((i&1)-.5),y+h*(((i>>1)&1)-.5),z+d*((i>>2)-.5)]);
 for(let [a,b,c,e] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])face(p[a],p[b],p[c],p[e],m)
}
function beam(a,b,r,m,sides=5){let z=unit(sub(a,b)),x=unit(cross(z,abs(z[1])>.92?[0,0,1]:[0,1,0])),y=cross(x,z);grid(sides,1,(t,i)=>(i?b:a).map((v,j)=>v+r*(cos(TAU*t)*x[j]+sin(TAU*t)*y[j])),m)}
function trace(pts,r,m){for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],r,m)}
function loft(profile,t){
 let p=clamp(t)*(profile.length-1),i=min(profile.length-2,floor(p)),u=p-i;
 return profile[i].map((b,j)=>{let a=profile[max(i-1,0)][j],c=profile[i+1][j],d=profile[min(i+2,profile.length-1)][j];return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))})
}
const BODY=0,GLASS=1,BLACK=2,CHROME=3,TIRE=4,LED=5,WHITE=6,GRILL=7,RED=8,RIM=9;
function buildCar(){
 verts=[];tris=[];rim=[];lamps=[];plate=[];
 let id=carId,sleek=id===0,gt=id===1,classic=id===2,hyper=id===3,half=[2.28,2.23,2.13,2.36][id],wh=[1.38,1.34,1.29,1.43][id],wide=[1.015,1,.974,1.045][id],roof=[1.16,1.22,1.32,1.17][id];
 const prof=[
 [[.91,.893],[1,.913],[1,.87],[.921,.824],[.912,.78],[.955,.72],[1,.69],[.963,.627],[.82,.45]],
 [[.88,.816],[1,.89],[1,.842],[.918,.787],[.916,.762],[.93,.745],[1,.75],[.955,.66],[.72,.455]],
 [[.811,.727],[.986,.845],[1,.828],[.911,.81],[.9,.797],[.916,.737],[.986,.695],[.949,.615],[.738,.45]],
 [[.913,.83],[1,.917],[.99,.854],[.957,.761],[.903,.741],[.945,.712],[1,.676],[.967,.567],[.801,.409]]
 ][id];
 function hull(t,v,sign){
  let [w,h]=loft(prof,t),z=(t*2-1)*half;w*=wide;let dz=abs(abs(z)-wh),low=dz<.437?.383+sqrt(.437**2-dz*dz):.149,a=max(h-.04,.49+.384*exp(-dz*dz*4.8),low+.044);
  const coords=[[0,h],[.43,h-.008],[.645,h-.028],[.77,mix(h,a,.47)],[.87,a+.009],[.947,a-.006],[.993,mix(a,low,.13)],[1,mix(a,low,.34)],[.984,mix(a,low,.52)],[.963,mix(a,low,.73)],[.956,low]];
  let [x,y]=coords[v];return [x*w*sign,y,z+clamp(1-v/5)*(.067*(t**18)-.05*((1-t)**18))]
 }
 for(let sign of [-1,1]){
  for(let [from,to] of [[0,2],[2,5],[5,8],[8,10]])grid(80,to-from,(t,v)=>hull(t,round(mix(from,to,v)),sign),BODY);
  for(let end of [0,1])grid(10,3,(v,t)=>{let p=hull(end,round(10*v),sign);return [p[0],mix(p[1],.14,t),p[2]*(1-.039*t*t)]},BODY)
  block(.926*sign,.14,0,.125,.094,wh*1.44,BLACK);
  trace([[.965*sign,.172,-wh+.34],[.986*sign,.188,-.49],[.944*sign,.182,.93]],.019,BODY);
  if(!classic){
   let a=sign*(wide*.944),b=sign*wide*.985;
   face([a,.23,-.88],[b,.636,-.87],[sign*.957,.536,-.18],[a,.291,-.66],BLACK);
   beam([b,.648,-.88],[sign*.96,.54,-.18],.016,BODY)
  }
  let q=sign*.924;beam([q,.671,-.55],[q,.67,-.38],.013,CHROME);
  for(let j of [-1,1]){
   let center=wh*j,xx=(wide-.132)*sign;
   let ring=(t,rr,dd)=>[xx+sign*dd,.39+rr*sin(t),center+rr*cos(t)];
   let first=verts.length;
   const tire=[[.314,-.135],[.369,-.102],[.38,-.065],[.381,.078],[.366,.118],[.318,.14],[.292,.141]];
   grid(40,6,(t,k)=>ring(t*TAU,...tire[round(k*6)]),TIRE);
   for(let i of [-.048,.02,.057])grid(36,1,(t,k)=>ring(t*TAU,.382,i+k*.007),GRILL);
   grid(36,1,(t,k)=>ring(t*TAU,.297-k*.019,.145),CHROME);
   grid(36,1,(t,k)=>ring(t*TAU,.281*k,.096),BLACK);
   grid(32,1,(t,k)=>ring(t*TAU,.213*k,.11),RIM);
   block(xx+.119*sign,.39,center-.19,.026,.24,.073,RED);
   let star=verts.length;
   for(let i=0;i<(gt?5:classic?12:7);i++){
    let a=TAU*i/(gt?5:classic?12:7);
    face(ring(a,.045,.144),ring(a+.26,.283,.145),ring(a+.43,.283,.145),ring(a+.52,.045,.144),RIM);
    face(ring(a,.05,.146),ring(a+.26,.283,.147),ring(a+.32,.283,.147),ring(a+.16,.05,.147),CHROME);
    if(!classic)beam(ring(a+.11,.15,.147),ring(a-.04,.279,.146),.009,CHROME,3)
   }
   grid(16,1,(t,k)=>ring(t*TAU,k*.068,.151),CHROME);grid(12,1,(t,k)=>ring(t*TAU,k*.048,.155),BLACK);
   rim.push({first,star,end:verts.length,xx,center,j});for(let e=first;e<verts.length;e++)verts[e].pos=verts[e].p.slice()
   grid(32,1,(t,k)=>ring(PI*t,.391,k*.23-.12),GRILL);
   grid(32,1,(t,k)=>ring(PI*t,.412+.021*k,.097),BLACK);
  }
 }
 block(0,.155,0,1.67,.045,half*1.81,GRILL);
 let back=classic?-1.91:gt?-1.51:-1.34,front=classic?.915:gt?.91:1.26;
 function canopy(t,k){
   let [w,h,r]=loft([[.722,.797,.77],[.744,classic?1.045:.989,.803],[.703,roof-.028,.79],[.678,roof,.774],[.7,roof-.025,.77],[.775,(roof+.79)*.51,.742],[.8,.69,.688]],t);
   let curve=pow(abs(k),classic?3.2:5.2);
   return [k*w,h+(r-h)*curve-.028*k*k,mix(back,front,t)+k*k*.077*(1-2*t)]
 }
 for(let [a,b,m] of [[0,.345,GLASS],[.345,.639,hyper?BLACK:BODY],[.639,1,GLASS]])grid(11,26,(i,k)=>canopy(mix(a,b,i),2*k-1),m);
 for(let s of [-1,1]){
  grid(24,4,(t,k)=>{let [x,y,z]=canopy(t,.755*s);return [mix(x,s*.844,k),mix(y,mix(.793,.68,t),k),z]},GLASS);
  for(let [a,b,r,m] of [[0,.334,.058,BODY],[.334,.64,.032,BLACK],[.64,1,.028,BODY]])trace(arr(10,i=>canopy(mix(a,b,i/9),.778*s)),r,m);
  trace(arr(7,i=>canopy(i/6,s)),.024,BODY);
  beam(canopy(.36,.74*s),canopy(.295,s),.035,BLACK);
  beam([s*.796,.77,.615],[s*1.04,.897,.587],.025,BLACK);
  grid(14,9,(u,k)=>[s*(1.058+.14*sin(PI*k)*cos(u*TAU)),.91+.065*cos(k*PI),.567+.114*sin(PI*k)*sin(u*TAU)],BODY);
  block(s*1.059,.907,.476,.209,.079,.022,BLACK);block(s*1.059,.908,.461,.179,.061,.01,GLASS);
 }
 if(!classic)for(let i=0;i<5;i++){let p=canopy(.06+.049*i,0);beam([-.51,p[1]+.012,p[2]],[.51,p[1]+.012,p[2]],.018,BLACK)}
 let rear=-half-.072,frontZ=half+.078,h=prof[0][1],bw=prof[0][0]*wide;
 function rearPanel(x,y,w,b,m,z=0){block(x,y,rear+z,w,b,.028,m)}
 rearPanel(0,h-.179,bw*1.91,.239,GRILL);rearPanel(0,h-.115,bw*1.98,.089,BLACK,-.011);
 for(let i=-18;i<=18;i++)rearPanel(i*.044,h-.233,.012,.094,BLACK,-.01);
 rearPanel(0,.252,bw*1.97,.234,BLACK);rearPanel(0,.126,bw*2.02,.046,GRILL,-.021);
 for(let j=-4;j<=4;j++)rearPanel(j*.178,.206,.022,.18,RIM,-.032);
 rearPanel(0,.427,.442,.127,BLACK,-.035);
 rearPanel(0,.422,.397,.096,TIRE,-.053);
 plate=[[0,.424,rear-.076],[-.182,.424,rear-.076],[.182,.424,rear-.076]];
 if(classic||hyper)rearPanel(0,h-.105,bw*1.91,.031,LED,-.039);
 if(sleek)rearPanel(0,h-.127,bw*1.75,.015,LED,-.02);
 block(0,.247,frontZ,1.65,.178,.066,GRILL);block(0,.138,frontZ+.03,1.793,.041,.091,BLACK);
 for(let i=0;i<7;i++)block(0,.174+i*.023,frontZ+.034,1.54,.006,.014,BLACK);
 block(0,.344,frontZ+.009,1.665,.077,.064,BODY);
 face([-.055,.484,frontZ+.007],[.055,.484,frontZ+.007],[0,.454,frontZ+.041],null,CHROME);
 for(let s of [-1,1]){
  face([s*.19,.389,frontZ+.052],[s*.794,.399,frontZ+.054],[s*.755,.243,frontZ+.054],[s*.395,.319,frontZ+.053],BODY);
  face([s*.362,.323,frontZ+.055],[s*.422,.323,frontZ+.055],[s*.571,.157,frontZ+.068],[s*.452,.16,frontZ+.068],BODY);
  beam([s*.1,.534,1.98],[s*.354,.512,2.07],.008,RIM);
  grid(11,2,(t,b)=>{let p=hull(.831+.153*t,3+b*2,s);return [p[0],p[1]+.009,p[2]]},BLACK);
  let seam=arr(9,i=>{let p=hull(.84+.138*i/8,4,s);p[1]+=.023;return p});
  trace(seam,.012,WHITE)
 }
 for(let s of [-1,1]){
  let sx=s*bw;
  if(gt){for(let j of [.535,.826]){grid(24,1,(a,b)=>[sx*j+(.076+.014*b)*cos(a*TAU),h-.142+(.076+.014*b)*sin(a*TAU),rear-.049],LED);lamps.push([sx*j,h-.142,rear-.084])}}
  else{
   let p=[[sx*.316,h-.123,rear-.04],[sx*.546,h-.128,rear-.04],[sx*.754,h-.074,rear-.04],[sx*.963,h-.074,rear-.04]];
   if(!classic)trace(p,.018,LED);
   for(let j=0;j<3;j++)if(!classic)beam([sx*(.637+j*.104),h-.185,rear-.044],[sx*(.73+j*.104),h-.12,rear-.044],.011,LED);
   lamps.push([sx*.76,h-.094,rear-.074]);
  }
  let ex=(hyper?.171:.608)*s;
  for(let k=0;k<(hyper?1:2);k++)for(let m of [CHROME,GRILL])grid(16,1,(a,b)=>{let r=m===CHROME?.074+.014*b:.073*b;return [ex+s*k*.17+r*cos(a*TAU),.264+r*.84*sin(a*TAU),rear-(m===CHROME?.089:.073)]},m);
  let a=s*.73;block(a,.436,frontZ-.017,.32,.114,.128,BLACK);
  if(classic)grid(24,1,(t,k)=>[a+(.092+.019*k)*cos(TAU*t),.482+(.085+.019*k)*sin(TAU*t),frontZ+.077],WHITE);
  else trace([[s*.57,.416,frontZ+.05],[s*.793,.467,frontZ+.05],[s*.881,.479,frontZ+.048]],.019,WHITE);
  if(hyper||sleek)beam([s*.574,h-.03,-half+.2],[s*.546,h+(hyper?.264:.106),-half+.138],.034,BLACK);
 }
 if(hyper||sleek){let y=h+(hyper?.255:.101);block(0,y,-half+.136,2.046,.045,hyper?.286:.148,BLACK);block(0,y+.023,-half+.106,2.027,.011,.074,RIM);if(hyper)for(let s of [-1,1])block(s*1.013,y,-half+.122,.036,.221,.349,BLACK)}
 else beam([-.82,h+.011,-half],[.82,h+.011,-half],.027,BODY);
 face([-.038,h-.178,rear-.073],[.038,h-.178,rear-.073],[0,h-.234,rear-.073],null,CHROME)
}


