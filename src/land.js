const NOISE=Float32Array.from(arr(65536,rnd));
function noise(x,y){
 let a=floor(x),b=floor(y),u=x-a,v=y-b,i=(b&255)<<8,j=((b+1)&255)<<8,k=a&255,l=(a+1)&255;
 return mix(mix(NOISE[i+k],NOISE[i+l],u),mix(NOISE[j+k],NOISE[j+l],u),v)
}
function fbm(x,y,n){let v=0,f=.535;for(let i=0;i<n;i++){v+=f*noise(x,y);x=x*2.07+4.34;y=y*2.09;f*=.51}return v}
function mountTex(){
 let c=surface(1400,430),a=c.createImageData(1400,430),d=a.data;
 for(let i=0;i<1400;i++){
  let x=i/700-1,z=abs(x),b=.055+pow(max(.046,z),.72)*.90-.041-.052*fbm(i*.028,2,6)-.002*rnd();
  for(let j=floor(b*430);j<430;j++){
   let y=j/430,l=(j/430-b),q=fbm(24*x/(y+.1)+12,y*5,5),t=fbm(160*x/(y+.5)+34,y*24,3),f=fbm(i/40,j/31,4);
   let sun=smooth((x*1.7+q*1.8+t*.4+f*.45-.88)*2.3),snow=smooth((.40-y+.19*(q-.42)+.22*(t-.48)-.06*f)*27);
   let base=73+f*27+q*19+sun*32,shade=base+(100*sun+36+18*t)*snow,ind=(j*1400+i)*4;
   d[ind]=shade-20+34*snow;d[ind+1]=shade-2+4*snow;d[ind+2]=shade+32-39*snow;d[ind+3]=255*clamp((1-y)*2.3)
  }
 }
 c.putImageData(a,0,0);return c.canvas
}
function cloudTex(){
 let c=surface(1200,400),a=c.createImageData(1200,400);
 for(let y=0;y<400;y++)for(let x=0;x<1200;x++){
  let i=(y*1200+x)*4,k=fbm(x*.006,y*.023,7),h=fbm(x*.006,y*.023+.09,5),a0=smooth((k-.416)*5.6)*smooth(min(y,400-y)*.024)*smooth(min(x,1200-x)*.013);
  let l=clamp(.875+(h-k)*1.72,.6,1);
  a.data[i]=255*l;a.data[i+1]=241*l;a.data[i+2]=239*l;a.data[i+3]=229*a0
 }c.putImageData(a,0,0);return c.canvas
}
function wavesTex(){
 let c=surface(1100,330);
 for(let i=0;i<27000;i++){
 let y=rnd()**2,x=rnd()*1100;line(c,x,330*y,x+range(1,6+y*36),330*y+range(-1,1),rnd()<.55?'#d0e8fa44':'#142e503d',.38+y*1.3)
 }return c.canvas
}
function makeTree(kind,n){
 let pine=kind===2,pink=kind===1,bush=kind>=3,c=surface(560,bush?185:600),h=c.canvas.height;
 function leaves(x,y,r,shade){
  let colors=pink?[[113,59,97],[185,94,141],[240,143,178],[255,186,198],[255,220,215],[255,231,219]]:pine?[[13,40,46],[28,58,59],[48,82,77],[60,107,91],[97,134,108],[153,166,120]]:[[19,46,44],[32,76,59],[63,109,67],[108,138,72],[156,173,82],[206,194,96]];
  for(let i=0;i<(pine?9:24);i++){
   let a=range(0,TAU),t=sqrt(rnd()),dx=cos(a)*t,dy=sin(a)*t;
   let col=colors[clamp(floor(shade+.76*dx-1.7*dy+rnd()*1.3),0,5)],xx=x+r*dx,yy=y+r*dy*.69;
   let rr=r*range(.05,.236);oval(c,xx,yy,rr,rr*.79,css(col),a);
   for(let j=0;j<2;j++)fill(c,css(pick([col,colors[clamp(round(shade+1.8-2*dy),0,5)]])),xx+range(-rr,rr),yy+range(-rr,rr),range(.8,3.8),range(.8,3.3))
  }
 }
 if(bush){for(let i=0;i<60;i++)leaves(range(5,555),range(68,177),range(28,67),1.55);for(let i=0;i<740;i++){let x=rnd()*560,y=range(39,172);if(kind===4||rnd()<.21)oval(c,x,y,range(1,5),range(1,3),pick(kind===4?['#fff6e3','#ffba35','#ff967b','#fffaa4']:['#fa91bd','#e997c7','#ffe0b9','#d47793']))}c.globalCompositeOperation="destination-in";fill(c,grad(c,0,0,560,0,[[0,"#0000"],[.21,"#000"],[.79,"#000"],[1,"#0000"]]),0,0,560,185);return c.canvas}
 if(pine){
  line(c,280,600,280,96,'#45383b',15);
  for(let j=0;j<28;j++){let t=j/28,y=515-460*t,w=138*(1-t)+12;for(let s of [-1,1]){let d=range(.69,1.1);
  for(let i=0;i<7;i++)leaves(280+w*s*i/7*d,y+i*4,w*.19+4,1+s*.5)}}return c.canvas
 }
 let nodes=[];
 c.lineCap='round';
 function branch(x,y,a,l,r,k){
  let tx=x+sin(a)*l,ty=y-cos(a)*l,mid=(tx+x)/2+range(-.14,.14)*l;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mid,(y+ty)/2,tx,ty);c.strokeStyle=k>2?'#392632':'#503444';c.lineWidth=r;c.stroke();
  line(c,x+r*.27,y,tx+r*.25,ty,'#b9866c99',r*.19);
  if(k===0){nodes.push([tx,ty,range(22,52)]);return}
  for(let i=-1;i<=1;i++)branch(tx,ty,clamp(a*.71+i*range(.38,.99)+range(-.32,.32),-1.57,1.57),l*range(.55,.81),r*range(.39,.64),k-1)
 }
 c.translate(57,4);c.scale(.793,1);branch(280,606,range(-.108,.108),184,29,4);
 nodes.sort((a,b)=>b[1]-a[1]);
 for(let [x,y,r] of nodes){let d=clamp(2.7-y/190+x*.002,.7,3.4);leaves(x,y,r,d);leaves(x+range(-20,20),y-range(6,25),r*.75,d+.4)}
 return c.canvas
}
function makePalm(){
 let c=surface(430,620);c.beginPath();c.moveTo(212,622);c.bezierCurveTo(239,406,192,250,185,126);c.lineWidth=14;c.strokeStyle='#74554b';c.stroke();
 for(let i=0;i<24;i++){let x=185,y=128,w=range(48,209)*(i%2?-1:1),h=range(-103,67);
 for(let j=0;j<26;j++){let t=j/26,a=x+w*t,b=y+t*h-sin(t*PI)*45;line(c,a,b,a+w/8,b+30*sin(t*PI)+4,pick(['#19383a','#375537','#4c6c39','#789348']),4.5)}}return c.canvas
}
function grainTex(){
 let c=surface(512,512),p=c.createImageData(512,512);
 for(let i=0;i<p.data.length;i+=4){
  let k=rnd()*255;p.data[i]=p.data[i+1]=p.data[i+2]=k;p.data[i+3]=255
 }c.putImageData(p,0,0);return c.canvas
}
const art={};
function textures(){
 art.cloud=cloudTex();art.fuji=mountTex();art.sea=wavesTex();art.grain=grainTex();art.palm=[makePalm()];
 for(let [i,name] of ['tree','sakura','pine','bush','flowers'].entries())art[name]=arr(3,j=>makeTree(i,j));
 art.ridge=arr(3,k=>arr(721,j=>fbm(sin(TAU*j/720)*5+13*k,cos(TAU*j/720)*5,6)));
 art.stars=arr(490,()=>[range(0,TAU),rnd()*.94,range(.35,1.28),rnd()]);
 art.bay=arr(93,i=>[.44+i*.0095,range(.027,.156)*(i>23?.85:.46),range(.009,.029),rnd()]);
 art.glitter=arr(900,()=>[rnd(),rnd(),rnd()]);
}
let sunX,sunY,horizon;
function horizonScene(){
 horizon=hy-F*tan(pitch);sunX=hx+F*tan(wrap(sunA-yaw));sunY=horizon-F*tan(sunH)/max(.3,cos(sunA-yaw));
 let far=horizon-F*.55,col=grad(g,0,far,0,horizon,[[0,css(skyC[0])],[.54,css(skyC[1])],[.93,css(skyC[2])],[1,css(skyC[2])]]);
 fill(g,col,0,0,W,H);
 let sunny=abs(wrap(sunA-yaw))<1.42,illum=(1-night)*(1-cloud);
 if(sunny)glow(g,sunX,sunY,F*.71,sunC,.82*illum);
 if(night>.02){
  for(let [a,b,r,k] of art.stars){let q=wrap(a-yaw);if(abs(q)<1.18)fill(g,css([255,242,224],night*(1-cloud)*(.7+.3*sin(sec*2+k*30))),hx+F*tan(q),horizon-b*F,r,r)}
  let q=wrap(.74-yaw);if(abs(q)<1.2){let x=hx+F*tan(q),y=horizon-F*.276;glow(g,x,y,F*.135,[146,185,248],night*.67);oval(g,x,y,F*.026,F*.026,css([236,244,255],night))}
 }
 for(let i=0;i<5;i++){
  if(zone===3&&qualityLevel===0)break;let angle=wrap(i*TAU/5-yaw+.18+sec*.0013);if(abs(angle)>1.62)continue;g.globalAlpha=(.52+.38*cloud)*(1-.81*night);g.drawImage(art.cloud,hx+F*angle-F*.91,horizon-F*.562,F*1.82,F*.57)
 }g.globalAlpha=1;
 if(sunny&&illum>.01){glow(g,sunX,sunY,F*.29,[255,169,77],.62*illum);glow(g,sunX,sunY,F*.105,[255,230,162],.85*illum);oval(g,sunX,sunY,F*.023,F*.023,css([255,255,230],illum));glow(g,sunX,sunY,F*.057,[255,255,213],illum)}
 function ridges(k){
  let r=art.ridge[k],pts=[[0,horizon+4]];
  for(let j=0;j<=340;j++){let x=j*W/340,a=yaw+Math.atan((x-hx)/F),n=mod(a/TAU*720,720),ang=wrap(a),sea=smooth((ang-.14)*5)*smooth((2.98-ang)*4),m=zone===5?1.8:1;
   let h=F*max(.003,(mix(r[floor(n)],r[floor(n)+1],n%1)-.22)*(.36-.092*k))*(1-.83*sea)*m;
   pts.push([x,horizon-h-.012*F*(2-k)])}
  pts.push([W,horizon+4]);poly(g,pts,blendCss([50,72,113],fogC,[.75,.57,.36][k]))
 }
 ridges(0);
 let mt=wrap(atan2(655-playerX,3100-playerZ)-yaw);if(zone===5)mt=wrap(-1.92-yaw);
 if(abs(mt)<1.54){
  let t=F*(zone===5?1.13:.753),x=hx+F*tan(mt);
  g.globalAlpha=.84*(1-.57*cloud)*(1-.74*night);g.drawImage(art.fuji,x-t*.5,horizon-t*.303,t,t*.307);g.globalAlpha=1
 }
 ridges(1);ridges(2);
 if(horizon>H)return;
 let seaTop=blend(fogC,[50,122,153],.38*(1-night)),seaBot=mul([14,93,119],light);
 fill(g,grad(g,0,horizon,0,horizon+.36*F,[css(seaTop),css(seaBot)]),0,horizon,W,H-horizon+2);
 g.globalAlpha=.33-.23*night;g.drawImage(art.sea,-sec*4%W,horizon,W,F*.37);g.drawImage(art.sea,W-sec*4%W,horizon,W,F*.37);g.globalAlpha=1;
 if(sunny&&illum>.04&&zone!==3)for(let [a,b,k] of art.glitter){
  if(qualityLevel===0&&k<.57)continue;
  let y=b*b,w=(.044+y*.42)*F,x=sunX+(a-.5)*w*(.2+k*2);
  fill(g,css([255,232,178],(.5+.45*sin(5*sec+99*k))*illum*(1-y)),x,horizon+y*F*.36,F*(.002+y*.025),1+y*2)
 }
}
function blendCss(a,b,t){return css(blend(mul(a,light),b,t))}


