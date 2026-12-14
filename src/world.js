// The road network shares endpoints at junctions. Each point stores elevation and local road frame.
const keyPoints=[
 [0,0,8,0],[0,114,9],[-30,240,11],[-22,365,15],[26,467,14,1],[119,572,8],[147,676,7],[93,800,12],[18,882,16,2],[-144,1014,19],[-368,1197,19],[-551,1348,15],[-687,1415,10,3],[-990,1418,10],[-1082,1335,10],[-1080,1110,11],[-1174,1024,14],[-1404,998,19,4],[-1542,924,25],[-1560,753,37],[-1453,653,49],[-1478,529,64,5],[-1675,399,81],[-1687,283,94],[-1513,237,103],[-1422,145,94],[-1508,14,83],[-1482,-157,68],[-1296,-248,45,6],[-1131,-239,35],[-1007,-128,27],[-863,-185,21],[-765,-384,17],[-602,-514,12,7],[-385,-551,11],[-224,-495,9],[-167,-342,9],[-56,-216,10],[0,-130,9]];
const links=[
 [keyPoints[7],[10,743,11],[-222,691,12],[-451,520,27],[-688,582,19],[-808,889,14],[-996,1045,12],keyPoints[15]],
 [keyPoints[20],[-1321,593,46],[-1125,409,33],[-1066,213,26],[-931,69,21],keyPoints[31]],
 [keyPoints[2],[-139,172,10],[-279,19,17],[-460,-23,14],[-633,-232,18],keyPoints[32]]
];
const roads=[],places=[],segments=[];let nearest,mainLength;
function createRoad(ctrl,closed,id){
 const result=[],tab=[],n=ctrl.length,at=i=>ctrl[closed?mod(i,n):clamp(i,0,n-1)];
 for(let i=0;i<(closed?n:n-1);i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],steps=round(hypot(b[0]-c[0],b[1]-c[1])/4.6);
  for(let j=0;j<steps;j++){
   let t=j/steps,p=b.slice(0,3).map((q,k)=>q+.5*t*(c[k]-a[k]+t*(2*a[k]-5*q+4*c[k]-d[k]+t*(3*(q-c[k])+d[k]-a[k]))));
   if(!id&&b.length===4&&!j)places[b[3]]=result.length;
   result.push({x:p[0],z:p[1],y:p[2],id,i:result.length,k:i+t,zone:id?([0,i>3?4:6,i<2?5:6,i<2?0:7][id]):(b.length===4?b[3]:result.at(-1)?.zone??0)})
  }
 }
 if(!closed)result.push({x:ctrl.at(-1)[0],z:ctrl.at(-1)[1],y:ctrl.at(-1)[2],id,i:result.length,k:n-1,zone:result.at(-1).zone});
 let length=0;
 for(let i=0;i<result.length;i++){
  let p=result[i],b=result[i+1]||(closed?result[0]:p),a=result[i-1]||(closed?result.at(-1):p);
  p.yaw=atan2(b.x-a.x,b.z-a.z);p.s=sin(p.yaw);p.c=cos(p.yaw);p.grade=(b.y-a.y)/hypot(b.x-a.x,b.z-a.z);p.d=length;p.next=b;p.len=hypot(b.x-p.x,b.z-p.z);p.dx=b.x-p.x;p.dz=b.z-p.z;
  p.junction=id?i<6||i>result.length-8:links.some(r=>[r[0],r.at(-1)].some(k=>hypot(k[0]-p.x,k[1]-p.z)<19));
  p.width=id?5.25:6.18;p.props=[];
  if(p.len>.001){length+=p.len;segments.push(p)}
 }
 result.lengthM=length;roads.push(result)
}
createRoad(keyPoints,true,0);links.forEach((r,i)=>createRoad(r,false,i+1));const main=roads[0];mainLength=main.lengthM;
function pos(p,d,h=0){return [p.x+p.c*d,p.y+h,p.z-p.s*d]}
function findRoad(x,z){
 let best=Infinity,w,t;
 for(let p of segments){
  let a=x-p.x,b=z-p.z;if(a*a+b*b>best*2+150)continue;
  let f=clamp((a*p.dx+b*p.dz)/(p.len*p.len)),dx=a-p.dx*f,dz=b-p.dz*f,val=dx*dx+dz*dz;
  if(val<best){best=val;w=p;t=f}
 }
 let q=w.next,X=w.x+w.dx*t,Z=w.z+w.dz*t,ang=w.yaw+wrap(q.yaw-w.yaw)*t;
 return {x:X,z:Z,y:mix(w.y,q.y,t),yaw:ang,grade:mix(w.grade,q.grade,t),off:(x-X)*cos(ang)-(z-Z)*sin(ang),ds:sqrt(best),t,p:w,dist:w.d+t*w.len}
}
function spawn(i,offset=0){let p=main[mod(i,main.length)];playerX=p.x+p.c*offset;playerZ=p.z-p.s*offset;playerY=p.y;followYaw=heading=p.yaw;zone=p.zone;grade=p.grade;nearest=findRoad(playerX,playerZ);v=slip=steer=camShake=0;orbit=tilt=freeLook=0;driveAuto=false;boost=1;drifting=false;boosting=false;gear=1;braking=false}
function decorate(){
 for(let p of segments){
  let z=p.zone,i=p.i,k=p.k,bridge=z===2,field=z===6,city=z===3,old=z===4,mtn=z===5,villa=z===7,coast=z<2&&!p.id;
  function add(type,d,h,w=0,no=0){p.props.push({type,d,h,w,no,r:rnd()})}
  if(p.junction)continue;
  if(bridge){
   if(!p.id&&[8.4,9.58,10.57,11.52].some(k=>p.k<=k&&p.next.k>k))add('tower',0,48);
  }else{
   for(let side of [-1,1]){
    if(coast&&side>0){if(i%9===1&&z===1)add('palm',9,range(8,12));continue}
    if(city||old){
     if(i%(city?4:3)===0){add(city?'city':'house',side*range(15,21),city?range(20,72):range(8,15),city?range(13,20):range(10,15),floor(rnd()*6))}
     if(city&&i%3===1)add('city',side*range(44,82),range(29,117),range(17,29),floor(rnd()*6));
     if(i%4===2)add('tree',side*8.2,range(5,8),0,i%3);
    }else{
     if(z===0||villa){
      if(i%3===0||i===2)add('sakura',side*range(8.1,10.2),range(9,13),0,i%3+floor(rnd()*3));
      if(i%3===2)add('tree',side*range(17,32),range(9,17),0,i%3);
      if(i%10===0&&villa)add('villa',side*range(21,31),range(7,12),range(17,28),0)
     }
     if(z===1&&i%3===0)add('palm',side*range(8.8,11.5),range(8,13));
     if(field&&i%27===2)add('mill',side*range(38,58),range(24,34));
     if(mtn||field||z===1){
      if(!field||i%6===1)add(mtn?'pine':'tree',side*range(10,28),range(8,18),0,i%3);
      if(mtn)add('pine',side*range(23,54),range(16,26),0,i%3)
     }
     if(field||villa||mtn||coast||p.id)add(field?'flowers':'bush',side*range(7.4,9.3),range(1.1,2.1),0,i%3)
    }
   }
  }
  if(i%(city?5:bridge?8:10)===4){add('lamp',-p.width-.59,8);if(city||bridge||old)add('lamp',p.width+.59,8)}
  if(i%24===8&&z!==2)add('sign',-p.width-.8,3.6);
  if(z===0&&!p.id&&i%9===5)add('pole',-10,13);
  if(z===1&&!p.id&&p.k<5.25&&p.next.k>=5.25)add('beacon',76,39);
  if(p.zone===3&&!p.id&&k<12.35&&p.next.k>=12.35)add('wheel',55,77)
 }
}
decorate();


