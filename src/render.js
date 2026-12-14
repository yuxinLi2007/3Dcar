function skyline(){
 if(zone===3||zone===4||zone===5)return;
 let base=atan2(430-playerX,615-playerZ),n=zone===3?2:1;
 for(let i=0;i<art.bay.length;i++){
  let [a,h,w,k]=art.bay[i],q=wrap(a+base-.44-yaw);if(abs(q)>1.23)continue;
  let x=hx+F*tan(q),y=horizon+F*.009,h0=h*F*n,d=w*F*n;if(x<-d||x>W)continue;
  fill(g,blendCss([53,61,95],fogC,.38+k*.4),x,y-h0,d,h0);fill(g,css(sunC,(1-night)*.27),x+d*.72,y-h0,d*.28,h0);
  if(k>.72){fill(g,css(fogC),x+d*.42,y-h0*1.21,d*.11,h0*.22);oval(g,x+d*.45,y-h0*1.21,1,1,'#ff645d')}
  if(night>.05){
   for(let j=1;j<16;j++)if(NOISE[i*16+j]>.43)fill(g,css(j%3?[255,207,142]:[128,224,255],night*.72),x+d*.1,y-h0*j/16,d*.77,1);
   fill(g,css(i%2?[255,121,166]:[106,221,255],night*.2),x,y,d*.56,h0*.44)
  }
 }
}
function ferris(x,y,r){
 if(r<3||x<-r||x>W+r)return;
 let metal=blendCss([178,177,178],fogC,.21),lit=css([255,181,144],.45+night*.55);
 line(g,x-r*.44,y+r,x,y,metal,r*.053);line(g,x+r*.44,y+r,x,y,metal,r*.053);
 for(let a of [1,.94,.86,.32]){
  g.beginPath();g.arc(x,y,r*a,0,TAU);g.strokeStyle=a===.94?lit:metal;g.lineWidth=max(.7,r*.012);g.stroke()
 }
 for(let j=0;j<32;j++){
  let t=j*PI/16+.044*sec,w=x+cos(t)*r,h=y+sin(t)*r;
  line(g,x,y,w,h,lit,max(.44,r*.006));oval(g,w,h,r*.047,r*.045,j%2?'#f78187':'#fce2bf');if(night>.01)glow(g,w,h,.14*r,[255,103,145],night)
 }oval(g,x,y,r*.107,r*.107,'#fff2cf')
}
function distant(){
 skyline();
 let a=wrap(atan2(253-playerX,402-playerZ)-yaw);if(abs(a)<1.12&&zone<3){let k=F*46/max(110,hypot(253-playerX,402-playerZ));let xx=hx+F*tan(a);oval(g,xx,horizon+F*.008,k*1.64,k*.116,blendCss([72,69,88],fogC,.46));ferris(xx,horizon-k*.96,k)}
 if(hour>19&&zone!==5){
  for(let j=0;j<4;j++){
   let t=mod(sec*.34+j*.29,1),a=wrap(.14+j*.47-yaw);if(abs(a)>1.3)continue;
   let x=hx+F*tan(a),y=horizon-F*(.207+.11*sin(j*11+1.2)),r=F*.117*(1-(1-t)**3),col=j===2?[255,129,181]:[96,195,255];
   glow(g,x,y,r*.87,col,(1-t)*.42*night);
   for(let i=0;i<106;i++){let l=r*(.35+.63*NOISE[i]),xx=l*cos(2.4*i),yy=l*sin(2.4*i);line(g,x+xx*.82,y+yy*.82+F*.056*t*t,x+xx,y+yy+F*.08*t*t,css(col,night*(1-t)),.92);oval(g,x+xx,y+yy+F*.08*t*t,1.3,1.3,css([221,250,255],night*(1-t)))}
  }
 }
}
function polygon3(coords,col,stroke=0){
 let list=coords.map(v=>world(...v)),pts=[],prev=list.at(-1),near=.34;
 for(let p of list){
  if((prev[2]>near)!==(p[2]>near)){let t=(near-prev[2])/(p[2]-prev[2]);pts.push(point([mix(prev[0],p[0],t),mix(prev[1],p[1],t),near]).slice(0,2))}
  if(p[2]>near)pts.push(point(p).slice(0,2));prev=p
 }
 if(pts.length>=3){poly(g,pts,col);if(stroke)poly(g,pts.concat([pts[0]]),col,stroke)}
}
function strip(p,a,b,col,h=0,stroke=.75){let q=p.next;polygon3([pos(p,a,h),pos(q,a,h),pos(q,b,h),pos(p,b,h)],col,stroke)}
function film(p){return clamp((p.depth-30)/500)*.81}
const grass=[[102,126,68],[93,135,75],[77,93,121],[99,101,113],[132,123,117],[71,101,75],[150,156,76],[89,131,74]];
function roadPass(p){
 let w=p.width,d=p.depth,z=p.zone,t=film(p),asphalt=blend([73,76,87],[53,59,78],rain),facing=pow(max(0,cos(yaw-sunA)),12)*dusk*(1-cloud),shine=facing*(.2+.47*rain),head=lights?smooth((63-d)/45)*smooth((d+16)/23)*(.17+.55*night):0;
 let ac=blend(mul(asphalt,light),fogC,t),roadC=css(blend(blend(ac,sunC,shine*.32),[135,155,183],head*.58));
 let rim=blendCss([202,198,188],fogC,t),lane=css(blend(mul([247,241,218],light+head*.41),fogC,t));
 if(!p.junction&&d<139)strip(p,-w-.42,w+.42,rim,-.037,1.2);
 strip(p,-w,w,roadC,0,1.8);
 if(p.junction)return;
 if(d<226){
  for(let s of [-1,1]){
   strip(p,s*(w-.51),s*(w-.36),lane,.006,.24);
   if(d<58){
    for(let a of [1.74,3.5])strip(p,s*(a-.24),s*(a+.24),'#13162b16',.009,0);
    strip(p,s*(w-.28),s*w,'#15101b33',.003,0)
   }
  }
  if(p.zone===2||p.zone===3){
   strip(p,-.095,.095,blendCss([255,187,80],fogC,t),.003,.64)
  }else if(p.i%3!==1)strip(p,-.079,.079,lane,.007,0)
 }
}
function ground(p){
 let w=p.width,d=p.depth,z=p.zone,t=film(p),green=blendCss(blend(grass[z],[223,233,244],max(z===5?.73:0,snow*.62)),fogC,t);
 if(z===2){strip(p,-w-.6,w+.6,blendCss([67,61,73],fogC,t));return}
 let l=z<2&&!p.id?9:78,right=z===5?110:l;
 strip(p,-92,right,green,-.106,1.5);
 if(z===6&&d<250){
  for(let i=0;i<3;i++)for(let s of [-1,1])strip(p,s*(12+i*5),s*(16+i*5),blendCss([[222,152,87],[205,151,174],[206,178,80]][i],fogC,t),-.07)
 }
 if((z===3||z===4)&&d<244)strip(p,-13,13,blendCss([132,130,138],fogC,t),-.065);
}
function railing(p){
 let w=p.width,q=p.next,d=p.depth,z=p.zone;
 if(p.junction||d>240)return;
 for(let s of [-1,1]){
  if(!(z===2||z===5||((z<2||z===7)&&s>0)||z===6&&s===-1))continue;
  let X=(w+.19)*s,a=proj(...pos(p,X)),b=proj(...pos(q,X));if(max(a[2],b[2])<.8)continue;
  let t=film(p),metal=blendCss([95,99,111],fogC,t),top=blendCss([236,221,193],fogC,t);
  for(let [h,h2,col] of [[0,.16,metal],[.54,.75,metal],[.74,.8,top]]){
   polygon3([pos(p,X,h),pos(q,X,h),pos(q,X,h2),pos(p,X,h2)],col,.54)
  }
  if(a[2]>.9){
   let c=proj(...pos(p,X,.79));line(g,a[0],a[1],c[0],c[1],metal,max(.5,.127*F/a[2]));if(d<135)oval(g,c[0],c[1],.064*F/a[2],.045*F/a[2],s>0?'#ffb462':'#fff6b7')
  }
 }
}
function roadAtmosphere(p){
 if(p.depth>95)return;
 let d=p.depth,z=p.zone,w=p.width,a=proj(...pos(p,0));if(a[2]<.9)return;
 let k=F/a[2];
 if(z===0||z===7||z===5||z===6||z===1){
  if(p.i%3===0){
   let shift=sin(sec*.55+p.i)*.15;for(let j=0;j<6;j++){
    let x=-5.5+NOISE[p.i+87*j]*5+shift,h=NOISE[p.i+j*2]*3,pt=proj(...pos(p,x));if(pt[2]>.85)oval(g,pt[0],pt[1]+k*.06*h,k*(.34+h),k*(.08+.068*h),css([21,22,50],.061*(1-cloud)),.009)
   }
  }
  if(z===0||z===7)for(let j=0;j<(qualityLevel===0?12:29);j++){
   let x=(NOISE[29*p.i+j]**2*10.5-5.95),pt=pos(p,x);pt[0]+=p.s*j*.153;pt[2]+=p.c*j*.153;let b=proj(...pt);if(b[2]>.91)oval(g,b[0],b[1],k*.034,k*.013,css([255,184,202],.77*light),NOISE[j]-.5)
  }
 }
 if(p.i%10===4&&night+rain>.05){let l=proj(...pos(p,-5));glow(g,l[0],l[1],min(k*4,W*.38),[247,160,87],min(.27,.14*(rain+night)))}
}
const facades=new Map();
function facade(k,old,villa,atNight){
 let id=[k,old,villa,atNight].join();
 if(facades.has(id))return facades.get(id);
 let c=surface(242,old||villa?264:748),w=c.canvas.width,h=c.canvas.height;
 let base=old||villa?[[237,184,128],[217,156,141],[233,202,160],[202,160,122],[184,155,132],[237,207,190]][k]:[[67,97,129],[82,93,114],[119,131,155],[57,73,108],[102,104,139],[78,94,121]][k];
 let tint=atNight?.32:1,body=mul(base,tint),edge=css(mul(body,.59));
 fill(c,grad(c,0,0,0,h,[css(mul(body,1.16)),css(body),edge]),0,0,w,h);
 let n=old?4:villa?5:8,m=old?3:villa?2:17,dx=w/n,dy=(h-46)/m,neon=['#fe4685','#56ebf6','#ffbb61','#8481ff','#ff7fb5','#62cefc'][k];
 for(let j=0;j<m;j++){
  let y=j*dy,q=old?8:3;
  for(let i=0;i<n;i++){
   let x=i*dx+q,l=NOISE[621+k*317+i+j*11],color=atNight&&l>.61?pickLight(l):css(mul([46+65*l,68+65*l,98+74*l],tint));
   function pickLight(l){return l>.934?'#8dcfff':l>.713?'#f9c685':'#e8a57a'}
   fill(c,edge,x-1,y+4,dx-2*q+3,dy-8);
   fill(c,color,x,y+6,dx-2*q,dy-12);fill(c,'#ffffff35',x,y+6,dx-2*q,2);
   fill(c,'#0c132344',x+dx*.41,y+8,2,dy-14);
   if(old){fill(c,'#fff3cd77',x-4,y+dy-6,dx-2*q+8,4);fill(c,edge,x-4,y+dy-2,dx-2*q+8,3)}
  }
  fill(c,edge,0,y,w,2);
  if(!old&&!villa&&j%5===0){fill(c,atNight?neon:'#adc6d0',0,y+3,w,2)}
 }
 fill(c,'#161d31',0,h-46,w,46);
 for(let j=0;j<9;j++){fill(c,atNight?'#fec490':'#899097',j*27,h-39,23,34);fill(c,'#121d3480',j*27,h-33,23,17)}
 fill(c,atNight?neon:old?'#a03936':'#536280',0,h-64,w,23);label(c,['H O S H I M I','BAY   /   08','星 見 商 店','L U N A','海 岸 通 り','N I G H T'][k],120,h-52,15);
 if(!old&&!villa){
  fill(c,atNight?neon:'#ffffff40',1,0,4,h-60);
  if(k%2===1){fill(c,atNight?neon:'#333b56',18,h-350,46,214);[...'星見通り'].forEach((a,i)=>label(c,a,41,h-320+49*i,30,'#fff'))}
 }
 facades.set(id,c.canvas);return c.canvas
}
function blockBuilding(o,p){
 let old=o.type==='house',villa=o.type==='villa',k=o.no,sign=Math.sign(o.d),width=o.w,dep=old?10:villa?13:15;
 let front=sign*max(10,abs(o.d)-dep*.45),back=front+sign*dep,base=p.y-.21,height=o.h,mid=pos(p,front);
 const vertex=(d,len,h)=>proj(p.x+p.c*d+p.s*len,base+h,p.z-p.s*d+p.c*len);
 const frontA=vertex(front,-width/2,0),frontB=vertex(front,width/2,0);
 let nightTex=night>.39,fog=film(p),canvas=facade(k,old,villa,nightTex);
 function wall(d1,l1,d2,l2,side){
  let a=vertex(d1,l1,0),b=vertex(d2,l2,0);
  if(a[2]<1.15&&b[2]<1.15)return;
  if(a[2]<1.15){let t=(1.15-a[2])/(b[2]-a[2]);a=vertex(mix(d1,d2,t),mix(l1,l2,t),0)}
  if(b[2]<1.15){let t=(1.15-b[2])/(a[2]-b[2]);b=vertex(mix(d2,d1,t),mix(l2,l1,t),0)}
  if(a[0]>b[0])[a,b]=[b,a];
  let w=b[0]-a[0];if(w<.8||b[0]<0||a[0]>W)return;
  let y=a[1],z=b[1],top=y-F*height/a[2],end=z-F*height/b[2];
  let N=clamp(Math.ceil(w/(qualityLevel===0?13:8)),1,qualityLevel===0?29:58);
  if(min(a[2],b[2])>78)N=min(N,qualityLevel===0?2:5);
  if(min(a[2],b[2])>147)N=1;
  for(let j=0;j<N;j++){
   let f=j/N,x=mix(a[0],b[0],f);if(x>W||x+w/N<0)continue;
   let t=(j+.5)/N,l=mix(top,end,t),h=mix(y,z,t)-l;
   let v0=f*a[2]/mix(b[2],a[2],f),v1=(f+1/N)*a[2]/mix(b[2],a[2],f+1/N);
   if(w>86&&N>1&&qualityLevel>0){
    let shear=((end-top)*.27+(z-y)*.73)/w;
    g.setTransform(1,shear,0,1,x,l-shear*w/N*.5);
    g.drawImage(canvas,v0*242,0,(v1-v0)*242,canvas.height,0,0,w/N+.83,h+1);
    g.resetTransform()
   }else g.drawImage(canvas,v0*242,0,(v1-v0)*242,canvas.height,x,l,w/N+.92,h+1)
  }
  let shape=[[a[0],top],[b[0],end],b.slice(0,2),a.slice(0,2)];
  if(side)poly(g,shape,'#06132b55');
  if(fog>.04)poly(g,shape,css(fogC,fog*.86));
  if(old)poly(g,[shape[0],[(a[0]+b[0])/2,(top+end)/2-w*.23],shape[1]],blendCss([143,64,58],fogC,fog));
  if(nightTex&&!old&&w>35){
    let mid=(a[0]+b[0])*.5,Y=(y+z)*.5,R=min(w*.51,W*.18);
    glow(g,mid,Y-R*.26,R,k%2?[68,172,255]:[255,66,142],.46)
  }
 }
 let dl=(cx-p.x)*p.s+(cz-p.z)*p.c;
 if(abs(dl)>width/2){let side=Math.sign(dl)*width/2;wall(front,side,back,side,true)}
 wall(front,-width/2,front,width/2,false)
}

function tall(o,p){
 if(o.type==='city'||o.type==='house'||o.type==='villa'){blockBuilding(o,p);return}
 let [x,y,z]=pos(p,o.d),a=proj(x,y,z),b=proj(x,y+o.h,z),D=a[2];if(D<.68||b[2]<.2)return;
 let L=a[0],Y=a[1],h=Y-b[1],f=film(p),s=F/D,w=s*o.w;
 if(L+max(h,w,10*s)<0||L-max(h,w,10*s)>W||b[1]>H||Y<0)return;
 let type=o.type;
 if(art[type]){
  if(qualityLevel===0&&D>177&&p.i%2&&type!=="sakura")return;
  let img=art[type][o.no%art[type].length],width=h*img.width/img.height;
  if(L+width*.52<0||L-width*.52>W)return;
  let shift=sin(sec*1.1+o.r*36)*h*.005,xx=L-width/2+shift;
  if(width<3)return;
  g.globalAlpha=clamp(1-f*.89,.16,1);
  g.drawImage(img,xx,Y-h+min(2,h*.01),width,h+2);g.globalAlpha=1;
  return
 }

 if(type==='wheel'){ferris(L,Y-h/2,h/2);return}
 let dark=blendCss([48,49,63],fogC,f),metal=blendCss([120,133,151],fogC,f),white=blendCss([236,232,218],fogC,f);
 if(type==='lamp'||type==='pole'||type==='sign'){
  line(g,L,Y,b[0],b[1],dark,max(.8,s*(type==='pole'?.166:.095)));
  let right=Math.sign(-o.d),xx=b[0]+s*right*1.26,yy=b[1];
  if(type==='lamp'){
   poly(g,[[b[0],yy+.54*s],[b[0]+.65*right*s,yy],[xx,yy]],dark,max(.75,s*.086));
   fill(g,metal,xx-.45*s,yy-.082*s,.9*s,.17*s);fill(g,'#ffe4b5',xx-.4*s,yy+.06*s,.8*s,.07*s);
   if(night+dusk>.06){glow(g,xx,yy,s*1.71,[255,171,80],.45*dusk+night*.75);oval(g,xx,yy+.09*s,.384*s,.053*s,'#ffe9bc')}
  }else if(type==='sign'){
   fill(g,white,b[0]-s*1.11,yy-1.25*s,2.22*s,1.43*s);fill(g,'#267672',b[0]-s*1.066,yy-1.211*s,2.132*s,1.34*s);
   if(s>5){label(g,titles[(p.zone+1)%8],b[0],yy-.72*s,.379*s);label(g,'↑   '+english[(p.zone+1)%8],b[0],yy-.21*s,.16*s)}
  }else{
   line(g,b[0]-s,yy+.64*s,b[0]+s,yy+.64*s,dark,.128*s);
   let next=main[(p.i+9)%main.length];
   for(let d of [-.77,0,.77]){
    let q=proj(...pos(next,o.d+d,12.6)),t=proj(...pos(p,o.d+d,12.6));if(q[2]<.5||t[2]<.5)continue;
    g.beginPath();g.moveTo(t[0],t[1]);g.quadraticCurveTo((q[0]+t[0])*.5,(q[1]+t[1])*.5+1.47*s,q[0],q[1]);g.lineWidth=clamp(.014*s,.46,3);g.strokeStyle=dark;g.stroke()
   }
  }
 }else if(type==='mill'||type==='beacon'){
  let mill=type==='mill';poly(g,[[L-s*(mill?.94:3),Y],[b[0]-s*(mill?.48:1.68),b[1]],[b[0]+s*(mill?.48:1.68),b[1]],[L+s*(mill?.94:3),Y]],white);
  if(mill){for(let j=0;j<3;j++){let t=j*TAU/3+sec*.6+o.r*9;g.save();g.translate(b[0],b[1]);g.rotate(t);poly(g,[[0,0],[h*.16,-s],[h*.45,0],[.18*h,s*.52]],white);g.restore()}oval(g,b[0],b[1],s,s,metal)}
  else{for(let j=0;j<3;j++)fill(g,'#c5474c',L-s*2.46,Y-h*(.39+j*.25),4.92*s,.103*h);fill(g,white,L-3.25*s,Y-h,s*6.5,s*2.5);glow(g,L,Y-h,s*10,[255,204,101],.6)}
 }else if(type==='tower'){
  let col=blendCss([202,209,219],fogC,f);
  for(let i of [-1,1]){
   let a=proj(...pos(p,7.52*i,0)),b=proj(...pos(p,7.52*i,48));line(g,a[0],a[1],b[0],b[1],col,s*1.62);
   let side=proj(...pos(p,-7.52*i,42)),base=proj(...pos(p,7.52*i,42));line(g,side[0],side[1],base[0],base[1],white,s*1.7);
   for(let j=-9;j<=9;j++)if(j!==0){let v=main[mod(p.i+2*j,main.length)],end=proj(...pos(v,i*6.42,0));if(end[2]>1)line(g,end[0],end[1],b[0],b[1],white,max(.55,s*.056))}
  }
 }
}
function scene(){
 horizonScene();distant();
 let vis=[],range=[zone===3?195:247,325,437,510][qualityLevel];
 for(let p of segments){
  let dx=p.x-cx,dz=p.z-cz;p.depth=dx*ss+dz*cc;
  if(p.depth<-50||p.depth>range||abs(dx*cc-dz*ss)>126+max(0,p.depth)*(hx/F+.22))continue;vis.push(p)
 }
 vis.sort((a,b)=>b.depth-a.depth);
 for(let p of vis)if(p.depth>-18||abs(sin(p.yaw-yaw))>.21)ground(p);
 for(let p of vis)if(p.depth>-10&&p.depth<range-6&&abs((p.x-cx)*cc-(p.z-cz)*ss)<15+max(p.depth,0)*(hx/F+.1))roadPass(p);
 for(let p of vis)roadAtmosphere(p);
 // Grain and fine road surface, clipped below the skyline.
 if(qualityLevel>0){g.save();g.beginPath();g.rect(0,max(0,horizon),W,H);g.clip();g.globalCompositeOperation='overlay';g.globalAlpha=.075;g.fillStyle=g.createPattern(art.grain,'repeat');g.translate(0,round(mod(distance*19,512)));g.fillRect(0,-512,W,H+512);g.restore()}
 if(zone===3&&(night+rain)>.17){
  for(let p of vis)if(p.depth>2&&p.depth<80&&p.i%3===0){
   for(let sign of [-1,1]){
    let a=proj(...pos(p,sign*5.05));
    if(a[2]<3||a[0]<0||a[0]>W||a[1]>H)continue;
    let col=(p.i+sign)%4===0?[240,69,125]:[82,182,246],r=min(F/a[2]*1.37,100);
    g.save();g.translate(a[0],a[1]);g.scale(1,1.78);glow(g,0,0,r,col,.129*night+.244*rain);g.restore()
   }
  }
 }
 if(rain>.03){
  let start=max(horizon,0);fill(g,grad(g,0,start,0,H,[css(skyC[1],rain*.29),'#7a92b300']),0,start,W,H-start)
 }
 for(let p of vis)if(p.depth>-8&&p.depth<(qualityLevel===0?148:238)&&abs((p.x-cx)*cc-(p.z-cz)*ss)<14+max(p.depth,0)*(hx/F+.04))railing(p);
 let objects=[];
 for(let p of vis)if(p.depth>-80)for(let o of p.props){
  let D=p.depth+o.d*(p.c*ss-p.s*cc);if(qualityLevel===0&&((o.type==="city"&&abs(o.d)>36&&D>48)||D>112&&o.type==="tree"&&p.i%2===1))continue;
  if(D<.69||D>range||D>135&&['flowers','bush','sign'].includes(o.type))continue;
  if(abs((p.x-cx)*cc-(p.z-cz)*ss+o.d*(p.c*cc+p.s*ss))>D*hx/F+max(o.h*1.75,o.w,6))continue;
  objects.push([D,p,o])
 }
 objects.sort((a,b)=>b[0]-a[0]);
 for(let [d,p,o] of objects)tall(o,p);
 if(night>.01||cloud>.04)fill(g,css([10,23,67],night*.34+cloud*.115),0,0,W,H);
 if(abs(wrap(yaw-sunA))<1.2&&sunY<horizon){glow(g,sunX,sunY,F*.285,[255,181,104],(1-cloud)*(.15+.19*dusk))}
}


