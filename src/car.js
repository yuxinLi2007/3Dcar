function raster(a,b,c,w,h){
 let x0=a.x,y0=a.y,xa=b.x-x0,ya=b.y-y0,xb=c.x-x0,yb=c.y-y0,det=xa*yb-xb*ya;
 if(abs(det)<.0001)return;
 let l=max(0,Math.ceil(min(x0,b.x,c.x))),r=min(w-1,floor(max(x0,b.x,c.x))),up=max(0,Math.ceil(min(y0,b.y,c.y))),dn=min(h-1,floor(max(y0,b.y,c.y)));
 let p=yb/det,q=-xb/det,m=-ya/det,n=xa/det,az=a.z,dz=b.z-az,ez=c.z-az;
 for(let y=up;y<=dn;y++){
  let i=y*w+l,u=(l-x0)*p+(y-y0)*q,t=(l-x0)*m+(y-y0)*n;
  for(let x=l;x<=r;x++,u+=p,t+=m,i++){
   if(u<-.00001||t<-.00001||u+t>1.00001)continue;
   let z=az+dz*u+ez*t;if(depth[i]>=z)continue;depth[i]=z;
   let j=i*4,d=1-u-t;
   pixels[j]=d*a.r+u*b.r+t*c.r;pixels[j+1]=d*a.g+u*b.g+t*c.g;pixels[j+2]=d*a.b+u*b.b+t*c.b;pixels[j+3]=255
  }
 }
}
let lastCarKey="";function drawCar(){
 let s=sin(heading),c=cos(heading),slope=grade+clamp(camShake*.003,-.04,.04),lean=-steer*min(abs(v)/42,1)*.043;
 function trans(x,y,z){let yy=y+lean*x+slope*z;return proj(playerX+x*c+z*s,playerY+yy,playerZ+z*c-x*s)}
 let base=trans(0,.62,0),size=F/base[2],aa=qualityLevel===0?1:qualityLevel===1?1.23:1.65;
 let halfH=abs(tilt)<.19&&camera!==2?4.2:5.9;
 let w=min(1550,Math.ceil(size*5.95*aa/26)*26),h=round(w*halfH/5.95),scale=w/(size*5.95);
 if(w<=0||h<=0)return;
 let left=base[0]-w*.5/scale,top=base[1]-h*.5/scale;
 if(carbuf.canvas.width<w||carbuf.canvas.height<h){carbuf=surface(w+60,h+60);im=carbuf.createImageData(w+60,h+60);pixels=im.data;depth=new Float32Array((w+60)*(h+60))}
 let stride=im.width;
 let paint=rgb(paints[model.color]),view=heading-yaw;
 let eyeX=(cx-playerX)*c-(cz-playerZ)*s,eyeY=cy-playerY,eyeZ=(cx-playerX)*s+(cz-playerZ)*c,sa=sin(sunA-heading),ca=cos(sunA-heading);
 let carKey=[w,h,carId,model.color,round(wrap(view)*155),round(eyeY*29),round(pitch*135),round(slope*65),round(lean*55),round(sa*19),round(ca*18),round(light*49),round(hour*8),braking,round(steer*8),abs(sin(view))>.14?round(wheel*8):0].join('/');
 if(carKey!==lastCarKey){
 lastCarKey=carKey;
 pixels.fill(0,0,h*stride*4);depth.fill(0,0,h*stride);
 let delta=clamp(steer,-1,1)*.41,whs=sin(wheel),whc=cos(wheel);
 for(let t of rim){
  let a=t.j>0?delta:0,cs=cos(a),sn=sin(a);
  for(let i=t.first;i<t.end;i++){
   let v=verts[i],[x,y,z]=v.p;z-=t.center;x-=t.xx;
   if(i>=t.star){let r=z*whc+(y-.39)*whs;y=(y-.39)*whc-z*whs+.39;z=r}
   v.pos[0]=t.xx+cs*x+sn*z;v.pos[1]=y;v.pos[2]=t.center-sn*x+cs*z
  }
 }
 for(let v of verts){
  let P=v.pos||v.p,x=P[0],y=P[1],z=P[2],nx=v.n[0],ny=v.n[1],nz=v.n[2],m=v.m;
  let a=playerX-cx+x*c+z*s,b=playerZ-cz+z*c-x*s,k=playerY-cy+y+lean*x+slope*z,l=a*ss+b*cc;
  v.z=1/(l*cp-k*sp);v.x=(hx-left+(a*cc-b*ss)*F*v.z)*scale;v.y=(hy-top-(k*cp+l*sp)*F*v.z)*scale;
  if(m===TIRE||m===GRILL){let value=m===TIRE?8+(16+ny*8)*light:7;v.r=value;v.g=value+1;v.b=value+4;continue}
  let ex=eyeX-x,ey=eyeY-y,ez=eyeZ-z,iv=1/sqrt(ex*ex+ey*ey+ez*ez);ex*=iv;ey*=iv;ez*=iv;
  let dp=ex*nx+ey*ny+ez*nz;if(dp<0){dp=-dp;nx=-nx;ny=-ny;nz=-nz}
  let rx=2*dp*nx-ex,ry=2*dp*ny-ey,rz=2*dp*nz-ez;
  let sun=max(0,rx*sa*cos(sunH)+ry*sin(sunH)+rz*ca*cos(sunH)),glint=sun<.78?0:(pow(sun,38)*80+pow(sun,320)*240)*(1-night)*(1-cloud);
  let faceL=clamp(.45+.32*ny+.21*(nx*sa+nz*ca)+.08*y,.14,1.1);
  let sky=smooth(ry*5+.5),fres=(1-dp)**3,band=smooth((ry+.037+.055*sin(rx*16+rz*5+playerZ*.03))*25)*(.32+.68*sky),spec=exp(-((ry-.19)**2)*102);
  let shade=(faceL*.95+.09)*(.21+.79*light),reflection=(.15+fres*.55)*band,shine=spec*40*light+glint;
  let rr,gg,bb;
  if(m===BODY){
   let b=shade*(.58+.42*smooth(y*1.6))*(.78+sky*.22);rr=paint[0]*b+reflection*skyC[2][0]+shine;gg=paint[1]*b*.98+reflection*skyC[2][1]+shine*.91;bb=paint[2]*b+reflection*skyC[1][2]+shine*.87+9;
   if(night>.1){rr+=night*max(0,-nx)*58;bb+=night*(26+max(0,nx)*63)}
  }else if(m===GLASS||m===BLACK||m===CHROME||m===RIM){
   let f=m===CHROME?.91:m===RIM?.39:m===GLASS?.36:.098,t=f*(.09+.72*band+.125*ny+fres*.6),a=shine*f+shade*(m===CHROME?72:m===RIM?50:15);
   rr=6+t*skyC[2][0]+a;gg=8+t*skyC[1][1]+a;bb=13+t*skyC[1][2]+a*1.04
  }else if(m===LED){rr=255;gg=braking?151:26;bb=braking?119:48}
  else if(m===WHITE){rr=212;gg=238;bb=255}
  else if(m===RED){rr=222;gg=39;bb=22}
  else {let a=m===TIRE?9+shade*36:5+shade*6;rr=a;gg=a+1;bb=a+4}
  v.r=rr;v.g=gg;v.b=bb
 }
 for(let t of tris)raster(t[0],t[1],t[2],stride,h);
 carbuf.putImageData(im,0,0,0,0,w,h);
 }
 let contact=trans(0,.026,0);
 for(let i=12;i>=0;i--){let s=i*.033;poly(g,arr(28,j=>{let a=TAU*j/28;return trans((.92+s)*Math.sign(cos(a))*abs(cos(a))**.45,.012,(2.2+s)*Math.sign(sin(a))*abs(sin(a))**.45).slice(0,2)}),css([5,5,14],.011+.14*(1-i/12)))}
 g.save();g.translate(contact[0],contact[1]);g.scale(size,size*clamp((cy-playerY)/base[2],.1,1));g.rotate(view);fill(g,grad(g,0,0,1.8,0,['#040610f7','#050616c0','#07051000'],true),-2,-2,4,4);g.scale(1,2.21);fill(g,grad(g,0,0,1.57,0,['#04040cff','#04050aeb','#04040a00'],true),-2,-2,4,4);g.restore();
 if(rain>.02){g.save();g.translate(0,contact[1]*2+.41*size);g.scale(1,-1);g.globalAlpha=rain*.29;g.drawImage(carbuf.canvas,0,0,w,h,left,top,w/scale,h/scale);g.restore()}
 g.drawImage(carbuf.canvas,0,0,w,h,left,top,w/scale,h/scale);
 if(eyeZ<-2.48){
  for(let l of lamps){let p=trans(...l);glow(g,p[0],p[1],size*(braking?.52:.29),[255,13,42],braking?.85:.35+night*.36)}
  let [a,b,d]=plate.map(p=>trans(...p));g.save();g.translate(a[0],a[1]);g.rotate(atan2(d[1]-b[1],d[0]-b[0]));g.scale(clamp((d[0]-b[0])/(size*.36),.1,1.4),1);
  label(g,'S T A R   0'+(carId+1),0,0,size*.054,'#efeff5',900);g.restore()
 }else if(eyeZ>2.3&&lights)for(let i of [-1,1]){let p=trans(.723*i,.446,2.28);glow(g,p[0],p[1],size*.84,[192,226,255],.93)}
}


