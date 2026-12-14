function arc(c,x,y,r,a,b,col,w){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function rounded(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function carInterior(){
 g.save();
 let ww=W,hh=H,scale=min(W/1400,H/810);
 let dye=['#962039','#77172e','#244278','#994b20'][carId],trim=grad(g,0,H*.62,0,H,['#414455','#181b28','#06080f']),al=grad(g,0,H*.71,0,H,['#b7becc','#65697d','#131620']),carbon='#0e1019',glass='#080d18';
 let dx=clamp(orbit,-1.32,1.32)*W*.23;
 g.translate(-dx,0);
 for(let i of [0,1]){
  g.save();if(i){g.translate(W,0);g.scale(-1,1)}
  poly(g,[[W*-.12,0],[W*.244,0],[W*.195,H*.065],[W*-.13,H*.74]],carbon);
  poly(g,[[-W*.071,H*.67],[W*.152,0],[W*.239,0],[W*.019,H*.686]],trim);
  line(g,W*.22,0,0,H*.68,'#586175',W*.004);g.restore()
 }
 fill(g,carbon,-W*.4,-5,W*2,H*.035);
 let mx=W*.461,my=H*.056,mw=W*.184,mh=H*.086;
 fill(g,carbon,mx+mw*.46,0,mw*.08,my+8);
 rounded(g,mx-6,my-6,mw+12,mh+12,15,carbon);
 g.save();rounded(g,mx,my,mw,mh,9,grad(g,0,my,0,my+mh,[css(skyC[0]),css(skyC[2]),'#3d4651']));g.clip();
 let m=mx+mw*.5,mh0=my+.44*mh;
 fill(g,'#344237',mx,mh0,mw,mh);let path=[],r=roads[nearest.p.id];
 for(let j=0;j<21;j++){let p=r[mod(nearest.p.i-j,r.length)],x=(p.x-playerX)*cos(heading)-(p.z-playerZ)*sin(heading),d=3+j*4.6;path.push([m-x*mw/d*.36,mh0+mh*2.6/d,mw*1.67/d])}
 poly(g,path.map(([x,y,w])=>[x-w,y]).concat(path.reverse().map(([x,y,w])=>[x+w,y])),'#545461');
 for(let [x,y,w] of path)fill(g,'#fff7e5',x,y,w*.04,w*.06);
 for(let i=1;i<8;i++){let [x,y,w]=path[path.length-i-1];g.drawImage(art[zone===0?'sakura':'tree'][i%3],x+w*.81,y-w*1.8,w*1.9,w*1.8)}
 fill(g,'#18273e52',mx,my,mw,mh);g.restore();
 g.beginPath();g.moveTo(-W*.5,H*.86);g.bezierCurveTo(.12*W,H*.607,.67*W,H*.59,W*1.4,H*.788);g.lineTo(W*1.42,H*1.4);g.lineTo(-W*.5,H*1.4);g.fillStyle=trim;g.fill();
 fill(g,dye,-W*.4,H*.845,W*2,H*.21);fill(g,al,-W*.4,H*.82,W*2,H*.026);fill(g,'#090b12',-W*.4,H*.785,W*2,H*.037);
 line(g,0,H*.84,W,H*.84,'#ff486e',.002*W);
 let x=W*.443,y=H*.991,s=scale;
 g.save();g.translate(x,y);g.scale(s,s);
 rounded(g,-276,-266,552,292,100,trim);
 rounded(g,-232,-236,464,184,44,'#696d7c');rounded(g,-228,-232,456,176,41,glass);
 for(let sign of [-1,1]){
  let xx=sign*132;
  arc(g,xx,-142,63,2.49,6.96,'#6c7889',4);
  arc(g,xx,-142,64,2.49,2.49+4.47*(sign===1?rev:abs(v)/103),'#fb3b61',5);
  for(let i=0;i<9;i++){let t=2.49+4.47*i/8;line(g,xx+55*cos(t),-142+55*sin(t),xx+61*cos(t),-142+61*sin(t),'#e7f3ff',2);label(g,sign===1?i:i*45,xx+44*cos(t),-142+44*sin(t),10)}
  let angle=2.49+4.47*(sign===1?rev:abs(v)/103);line(g,xx,-142,xx+51*cos(angle),-142+51*sin(angle),'#ff2e5e',3);oval(g,xx,-142,6,6,'#d4e8f4')
 }
 label(g,round(abs(v)*3.6),0,-163,46,'white','italic 900');label(g,'KM/H',0,-131,12,'#acb9d3');label(g,gear,0,-101,20,'#ff6283');
 rounded(g,342,-200,275,156,16,'#080910');rounded(g,350,-192,259,140,11,'#172135');
 label(g,'H O S H I M I    /    '+timeStr(hour),478,-161,13,'#9bb1d5');label(g,titles[zone],478,-121,23);label(g,english[zone],478,-88,11,'#ff7795');
 for(let i=0;i<3;i++){oval(g,394+i*88,-15,32,32,al);oval(g,394+i*88,-15,26,26,carbon);line(g,394+i*88,-40,394+i*88,-34,'#ff395c',3)}
 g.rotate(steer*1.34);g.lineCap='round';
 arc(g,0,0,238,0,TAU,'#08090e',58);arc(g,0,0,238,0,TAU,trim,50);
 arc(g,0,0,214,0,TAU,dye,3);
 for(let a of [0,PI,PI/2]){
  g.save();g.rotate(a);poly(g,[[0,-43],[227,-32],[234,18],[10,58]],al);poly(g,[[5,-36],[226,-28],[229,7],[6,47]],carbon);rounded(g,116,-17,54,32,8,'#222535');line(g,127,-3,157,-3,'#959bb3',2);g.restore()
 }
 g.lineCap='butt';arc(g,0,0,238,-1.608,-1.532,'#ff3b5e',48);oval(g,0,0,113,92,al);oval(g,0,0,109,88,carbon);oval(g,0,0,92,74,trim);
 label(g,model.name,0,-18,20,'#f0eae3','italic 900');g.restore();g.restore()
}
const hot='#ff426d';
function drawRoads(c,conv,k,small){
 c.lineCap='round';c.lineJoin='round';
 for(let j=0;j<2;j++)for(let r of roads){
  c.beginPath();let active=false;
  for(let i=0;i<r.length;i+=small?3:2){
   let p=r[i];
   if(small&&abs(p.x-playerX)+abs(p.z-playerZ)>710){active=false;continue}
   let [x,y]=conv(p);
   if(!active)c.moveTo(x,y);else c.lineTo(x,y);active=true
  }
  if(r===main&&active)c.lineTo(...conv(main[0]));
  c.strokeStyle=j?(r===main?'#fff':'#aebbd0'):'#0f1527';c.lineWidth=(j?1:1.7)*k*(r===main?1:.56);c.stroke()
 }
}
function arrow(c,x,y,d,r){
 c.save();c.translate(x,y);c.rotate(d);
 let pts=[[0,-r],[.75*r,.84*r],[0,r*.51],[-.75*r,.84*r]];poly(c,pts.concat([pts[0]]),'white',3.4);poly(c,pts,hot);c.restore()
}
function mini(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/100,r/100);
 oval(c,0,0,97,97,'#0b1428ac');arc(c,0,0,97,0,TAU,'#f6fbff99',1.3);arc(c,0,0,93,0,TAU,'#0c0f1e80',5);
 c.save();c.beginPath();c.arc(0,0,92,0,TAU);c.clip();
 let k=.283-smooth(speedF)*.072;
 const cv=p=>{let dx=p.x-playerX,dz=p.z-playerZ;return [(dx*cos(heading)-dz*sin(heading))*k,(-dx*sin(heading)-dz*cos(heading))*k+13]};
 if(zone===0||zone===1||zone===2||zone===7){let pts=[];for(let j=-90;j<=90;j+=4){let p=main[mod((nearest.p.id?0:nearest.p.i)+j,main.length)];pts.push(cv({x:p.x+p.c*25,z:p.z-p.s*25}))}poly(c,pts.concat([[600,-600],[600,600]]),'#508aa564')}
 for(let i=-105;i<=105;i+=23){line(c,i,-100,i,100,'#b9c9ff13');line(c,-100,i,100,i,'#b9c9ff13')}
 drawRoads(c,cv,7,true);
 c.beginPath();let r0=roads[nearest.p.id];
 for(let i=0;i<min(r0.length,110);i+=2){
  let n=nearest.p.i+i;if(r0!==main&&n>=r0.length)break;
  let [x,y]=cv(r0[n%r0.length]);if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
 }c.strokeStyle=hot;c.lineWidth=4;c.stroke();
 for(let j of places){let [x,y]=cv(main[j]);if(hypot(x,y-13)>31){oval(c,x,y,6,6,'white');oval(c,x,y,3.5,3.5,hot)}}
 arrow(c,0,13,0,12);c.restore();
 let a=-heading-PI/2,X=cos(a)*96,Y=sin(a)*96;
 oval(c,X,Y,11,11,'#fafbff');label(c,'N',X,Y+1,13,'#161923',900);c.restore()
}
function tach(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/110,r/110);c.shadowColor='#0c0c2270';c.shadowBlur=qualityLevel===0?0:4;
 oval(c,0,0,113,113,grad(c,0,0,113,0,['#11112182','#19182a65','#1b172700'],true));
 const st=PI*.8,span=PI*1.4;
 arc(c,0,0,100,st,st+span,'#ffffff45',3);
 arc(c,0,0,100,st,st+span*clamp(rev,.044,1),hot,5);
 for(let i=0;i<=64;i++){
  let a=st+span*i/64,k=i%8===0?12:i%4===0?8:4,d=i>=53?hot:i<=rev*64?'#fff':'#ffffffac';
  line(c,cos(a)*91,sin(a)*91,cos(a)*(91-k),sin(a)*(91-k),d,k>10?2.65:1.15)
 }
 c.shadowBlur=qualityLevel===0?0:3;let num=String(round(abs(v)*3.6)).padStart(3,'0');
 label(c,num,0,1,63,'#fff','italic 900');
 label(c,'KM/H',0,39,14,'#ffffffdb','italic 800');
 rounded(c,-15,-62,30,25,5,hot);label(c,abs(v)<.1?'N':gear,0,-49,18,'#fff','italic 900');
 label(c,model.name,0,75,16,'#fff','italic 900');
 for(let j=0;j<16;j++){let x=-53+j*6.62;poly(c,[[x,94],[x+4.9,94],[x+8,87],[x+3,87]],j<round(boost*16)?boosting?'#73f7ff':hot:'#ffffff44')}
 c.restore()
}
function drawHud(inside){
 let w=hud.width,h=hud.height;u.clearRect(0,0,w,h);
 let show=!menu&&!hidden;$('ui').hidden=$('veil').hidden=!show;
 if(!show)return;
 let r=min(h*.116,w*.082);
 if(!inside){mini(u,r+w*.036,h-r-h*.061,r*.965);tach(u,w-r-w*.041,h-r-h*.062,r*1.14)}
 else mini(u,r*.89+w*.03,h-r*.85-h*.04,r*.75);
 let ev=$('event');ev.hidden=!trial;
 if(trial){let p=main[places[trial.gate%8]];ev.textContent=trial.time<0?'起跑倒计时　'+Math.ceil(-trial.time):clockText(trial.time)+'　'+trial.gate+'/8　'+titles[trial.gate%8]+'　'+round(hypot(p.x-playerX,p.z-playerZ))+' m'}
 $('hints').hidden=driveAuto||started&&abs(v)>2;
 $('auto').hidden=!driveAuto;if(!$('auto').textContent)$('auto').textContent='自动巡游中　·　按 F 或方向键接管';
}


