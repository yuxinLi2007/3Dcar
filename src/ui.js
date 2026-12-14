const icons={
 place:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2"/>',
 dusk:'<path d="M2 17h20M5 21h14M7 14a5 5 0 0 1 10 0M12 1v4m-8 1 2 2m14-2-2 2M2 13h2m16 0h2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 moon:'<path d="M20.6 13.1A9 9 0 1 1 10 3a7 7 0 0 0 10.6 10z"/>',
 cloud:'<path d="M7 18a5 5 0 0 1-1-10 6.2 6.2 0 0 1 12 2 4 4 0 0 1 0 8z"/>',
 rain:'<path d="M6 15a5 5 0 0 1 0-10 6 6 0 0 1 11 2 4 4 0 0 1 1 8M9 14l-2 6m7-6-2 6m6-3-1 4"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M6 19l1-4-4-1M21 10l-4-1 1-4"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const names=['近距追车','驾驶舱','远景追车','环绕视角'],qNames=['自动','性能','均衡','高清','极致'],paintNames=['珍珠白','绯红','琥珀','冰川蓝','紫罗兰','曜石黑','青柠','樱粉'];
let tap={},keyStart={};let cachedUI='',oldAngle=0,photoBack=0,photoZoom=1,photoTilt=0,atlasPoints=[],photoCache=null;
function sync(){
 let t=timeStr(hour),sig=[zone,t,climate,sound,night>.4].join('/');
 if(sig===cachedUI)return;cachedUI=sig;
 $('place').innerHTML=icon('place')+titles[zone];
 $('time').innerHTML=icon('clock')+t;
 $('weather').innerHTML=icon(climate?['','cloud','rain','snow'][climate]:night>.4?'moon':hour>17?'dusk':'sun')+conditions[climate];
 $('audio').innerHTML=icon(sound?'sound':'mute');$('audio').setAttribute('aria-label',sound?'静音':'开启声音');
 $('pause').innerHTML=icon('pause');$('full').innerHTML=icon('full')
}
function buttons(choices,group,current=-1){
 return '<div class="row">'+choices.map((s,i)=>'<button data-go="'+group+i+'" class="'+(i===current?'on':'')+'">'+s+'</button>').join('')+'</div>'
}
const major=(a,t)=>'<button class="major" data-go="'+a+'">'+t+'</button>';
function drawAtlas(){
 let cv=$('atlas'),c=cv.getContext('2d'),w=cv.width,h=cv.height;
 fill(c,grad(c,0,0,w,h,['#242f4c','#23405a']),0,0,w,h);
 let conv=p=>[w*.5+(p.x+807)*.285,h*.5-(p.z-445)*.206];
 let island=main.filter(p=>p.zone!==2).map(p=>conv(p));poly(c,island,'#344758');poly(c,island.concat([island[0]]),'#344758',61);
 for(let i=0;i<w;i+=32)line(c,i,0,i,h,'#ffffff0c');for(let i=0;i<h;i+=32)line(c,0,i,w,i,'#ffffff0c');
 drawRoads(c,conv,4,false);label(c,'星  见  湾',w*.864,h*.161,21,'#98c2d6b0');label(c,'H O S H I M I    B A Y',w*.864,h*.221,11,'#9bcada96');
 atlasPoints=places.map((j,k)=>{
  let [x,y]=conv(main[j]);oval(c,x,y,9,9,'white');oval(c,x,y,6,6,k===zone?hot:'#3576cb');
  let a=x+(x>w*.5?62:-62);if(k===3)a=x+58;
  rounded(c,a-45,y-15,90,30,6,k===zone?'#e63261':'#101928dc');label(c,titles[k],a,y+1,16);
  return [x,y,a]
 });
 arrow(c,...conv({x:playerX,z:playerZ}),heading,11);
 cv.onclick=e=>{let b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*w/b.width,y=(e.clientY-b.top)*h/b.height;atlasPoints.forEach(([X,Y,a],k)=>{if(hypot(x-X,y-Y)<20||abs(x-a)<48&&abs(y-Y)<19)action('jump'+k)})}
}
function panel(next){
 if(next!==menu){keys={};hidden=false}
 if(menu==='photo'&&next!=='photo'){orbit=oldAngle;zoom=photoZoom;tilt=photoTilt;camera=photoBack;photofov=1;expose=1;blur=0;road.style.filter=''}
 if(next==='photo'&&menu!=='photo'){photoBack=camera;oldAngle=orbit;photoZoom=zoom;photoTilt=tilt;camera=0;orbit+=hero*(.284+.12*(1-smooth(sec/3.9)));hero=0;started=true}
 if(next==='garage'&&menu!=='garage'){garageAngle=.76;tilt=0}
 menu=next;$('sheet').className=menu;$('sheet').hidden=!menu;drag=null;
 if(!menu)return;
 clearTimeout(toastTimer);$('toast').style.opacity=0;
 let s='',title={menu:'暂停',garage:'私人车库',map:'星见湾地图',controls:'驾驶操作',settings:'环境与画质',photo:'摄影模式'}[menu];
 if(menu==='menu'){
  s=buttons(['车库　G','地图　M','摄影　P'],'nav')+buttons(['环境与画质','驾驶操作'],'options')+
  buttons([driveAuto?'结束巡游':'自动巡游　F',trial?'退出挑战':'环湾计时赛'],'play')+
  '<p>主环线 '+(mainLength/1000).toFixed(2)+' km　·　'+(best?'最佳成绩 '+clockText(best):'计时赛需依次通过 8 座光门')+'</p><h3>快速设置</h3>'+
  buttons([sound?'声音开':'声音关',music?'音乐开':'音乐关','车灯'+['自动','开启','关闭'][lightMode]],'toggle')+major('close','继续驾驶')
 }else if(menu==='settings'){
  s='<h3>时间　<span id="tm">'+timeStr(hourGoal)+'</span></h3>'+buttons(times,'hr',hours.indexOf(hourGoal))+'<input aria-label="时间" type="range" min="10" max="23" step=".05" value="'+hourGoal+'">'+buttons(['手动时间','时间流逝'],'tod',Number(autoTime))+'<h3>天气</h3>'+buttons(conditions,'cl',climate)+buttons(['锁定天气','随机变化'],'clAuto',Number(autoWeather))+'<h3>画质　·　'+round(1000/frametime)+' FPS</h3>'+buttons(qNames,'qua',quality)+'<p>自动模式根据帧率调整分辨率、远景距离和车身抗锯齿。当前为'+qNames[qualityLevel+1]+'。</p>'+major('close','返回驾驶')
 }else if(menu==='garage'){
  s=models.map((m,i)=>'<button class="item '+(i===carId?'on':'')+'" data-go="car'+i+'"><b>'+m.name+'</b><span>'+m.style+'</span></button>').join('')+
  '<p>极速 '+model.top+' km/h　·　'+['均衡操控','灵敏过弯','高抓地力','强劲加速'][carId]+'</p><h3>车漆　·　'+paintNames[model.color]+'</h3><div id="color">'+paints.map((c,i)=>'<button title="'+paintNames[i]+'" data-go="paint'+i+'" style="background:#'+c+'" class="'+(model.color===i?'on':'')+'"></button>').join('')+'</div><p>在车身上拖动鼠标，可环绕查看车辆。</p>'+major('close','驾驶 '+model.name)
 }else if(menu==='map'){
  s='<canvas id="atlas" width="860" height="526"></canvas>'+buttons(titles.slice(0,4),'jump')+buttons(titles.slice(4),'jumpB')+'<p>点击地名可快速抵达'+(trial?'，并结束当前计时挑战':'')+'。白线为主环线，灰线为岔路。</p>'
 }else if(menu==='controls'){
  s=[['加速 / 刹车与倒车','W / S'],['左右转向','A / D 或方向键'],['手刹漂移 / 加速','Space / Shift'],['视角 / 自动巡游','C / F'],['切换跑车 / 车库','1 – 4 / G'],['时间 / 天气 / 车灯','T / Y / L'],['地图 / 摄影 / 隐藏界面','M / P / U'],['复位 / 喇叭 / 声音','R / H / V'],['环绕 / 缩放','拖动 / 滚轮'],['暂停 / 退出面板','Esc']].map(([a,b])=>'<div class="keyline">'+a+'<span>'+b+'</span></div>').join('')+major('close','继续驾驶')
 }else if(menu==='photo'){
  s='<label>焦距<input type="range" min="0.62" max="1.47" step=".01" value="'+photofov+'"></label><label>曝光<input type="range" min=".55" max="1.55" step=".01" value="'+expose+'"></label><label>景深<input type="range" min="0" max="8" step=".25" value="'+blur+'"></label><p>鼠标拖动环绕，滚轮调整距离</p>'+major('save','保存无界面照片')
 }
 $('panel').innerHTML='<header><h1>'+title+'</h1><button data-go="close" title="关闭">'+icon('close')+'</button></header>'+s;
 if(menu==='map')drawAtlas();
 if(menu==='settings')$('panel').querySelector('input').oninput=e=>{hourGoal=+e.target.value;autoTime=false;$('tm').textContent=timeStr(hourGoal);$('panel').querySelectorAll('[data-go^="hr"]').forEach(x=>x.classList.remove('on'));$('panel').querySelector('[data-go="tod0"]').classList.add('on');$('panel').querySelector('[data-go="tod1"]').classList.remove('on')};
 if(menu==='photo')$('panel').querySelectorAll('input').forEach((x,i)=>x.oninput=()=>{if(!i)photofov=+x.value;if(i===1)expose=+x.value;if(i===2)blur=+x.value})
}
function setCar(i){
 if(trial&&carId!==i){trial=null;toast('切换车辆，计时结束')}
 carId=i;model=models[i];buildCar();v=clamp(v,-15,model.top/3.6);
 if(menu==='garage')panel('garage');else toast(model.name+'　·　'+model.style)
}
function action(a){
 activate();
 let i=Number(a.slice(-1)),group=a.slice(0,-1);
 if(group==='nav'){panel(['garage','map','photo'][i]);return}
 if(group==='options'){panel(['settings','controls'][i]);return}
 if(group==='play'){panel('');i?runTrial():beginAuto();return}
 if(group==='toggle'){action(['audio','music','lamp'][i]);panel(menu);return}
 if(group==='jump'||group==='jumpB'){i+=group==='jumpB'?4:0;spawn(places[i]);trial=null;skids=[];smoke=[];panel('');toast('已抵达　'+titles[i]);return}
 if(group==='car'){setCar(i);return}
 if(group==='paint'){model.color=i;panel('garage');return}
 if(['hr','tod','cl','clAuto','qua'].includes(group)){
  if(group==='hr'){hourGoal=hours[i];autoTime=false}
  if(group==='tod')autoTime=!!i;
  if(group==='cl'){climate=i;autoWeather=false}
  if(group==='clAuto'){autoWeather=!!i;weatherClock=range(50,105)}
  if(group==='qua'){quality=i;qualityLevel=i?i-1:1;resize()}
  panel(menu);return
 }
 switch(a){
 case 'menu':case 'garage':case 'photo':case 'map':case 'controls':case 'settings': panel(menu===a?'':a);break;
 case 'close':panel('');break;
 case 'cam':camera=(camera+1)%4;started=true;orbit=0;tilt=0;zoom=1;toast(names[camera]);break;
 case 'time':hourGoal=hours.find(x=>x>hourGoal+.1)||10;autoTime=false;toast(times[hours.indexOf(hourGoal)]+'　'+timeStr(hourGoal));break;
 case 'weather':climate=(climate+1)%4;autoWeather=false;toast(conditions[climate]+'　·　天气已锁定');break;
 case 'audio':sound=!sound;audioTick();break;
 case 'music':music=!music;if(music)sound=true;break;
 case 'lamp':lightMode=(lightMode+1)%3;toast('车灯　'+['自动','开启','关闭'][lightMode]);break;
 case 'horn':note(349,.34,.37,'triangle');note(440,.35,.29,'triangle');break;
 case 'auto':beginAuto();break;
 case 'drive':beginAuto();break;
 case 'hide':hidden=!hidden;break;
 case 'reset':{let q=nearest;playerX=q.x;playerZ=q.z;playerY=q.y;heading=followYaw=q.yaw;grade=q.grade;v=steer=slip=0;orbit=tilt=0;zoom=1;camera=0;driveAuto=false;drifting=false;toast('已回到道路中央');break}
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('请按 F11 切换浏览器全屏'));break;
 case 'save':{let c=surface(W,H);c.filter='brightness('+expose+')';c.drawImage(road,0,0);let a=document.createElement('a');a.download='星见湾_'+titles[zone]+'_'+Date.now()+'.png';a.href=c.canvas.toDataURL();a.click();break}
 }
 sync()
}
const bind={KeyG:'garage',KeyM:'map',KeyP:'photo',KeyU:'hide',KeyC:'cam',KeyF:'auto',KeyT:'time',KeyY:'weather',KeyL:'lamp',KeyR:'reset',KeyV:'audio',KeyH:'horn',KeyB:'music',Digit1:'car0',Digit2:'car1',Digit3:'car2',Digit4:'car3'};
function controls(){
 $('hints').innerHTML=[['W','起步','start',''],['C','视角','cam',''],['G','车库','garage',''],['M','地图','map','second'],['F','巡游','auto','extra'],['P','摄影','photo','extra']].map(([k,n,a,cls])=>'<button class="'+cls+'" data-go="'+a+'"><kbd>'+k+'</kbd>'+n+'</button>').join('');
 document.addEventListener('click',e=>{let b=e.target.closest('[data-go]');if(b){let a=b.dataset.go;b.blur();if(a==='start'){if(trial&&trial.time<0)return;driveAuto=false;started=true;v=max(v,11);activate();toast('按住 W 加速，A / D 转向')}else action(a)}});
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  let k=e.code;
  if(k==='Escape'){if(!e.repeat){hidden=false;panel(menu?'':'menu')}return}
  if(menu){if(!e.repeat&&bind[k]===menu)panel('');return}
  if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(k))return;
  if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Space'].includes(k)||bind[k])e.preventDefault();
  if(e.repeat)return;activate();keyStart[k]=performance.now();keys[k]=true;
  if(bind[k])action(bind[k])
 });
 window.addEventListener('keyup',e=>{
  let k=e.code,ref=keys;
  if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)&&performance.now()-keyStart[k]<98){
   clearTimeout(tap[k]);let n=keyStart[k];tap[k]=setTimeout(()=>{if(n===keyStart[k])ref[k]=false},98-(performance.now()-n))
  }else keys[k]=false
 });
 window.addEventListener('blur',()=>{keys={};drag=null;if(!menu&&(abs(v)>1||trial)){hidden=false;panel('menu')}});
 document.addEventListener('visibilitychange',()=>{keys={};audioTick()});
 road.onpointerdown=e=>{if(menu&&!['photo','garage'].includes(menu))return;activate();road.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];if(!started&&menu!=='garage'){started=true;orbit+=hero*(.284+.12*(1-smooth(sec/3.9)));hero=0}};
 road.onpointermove=e=>{if(!drag)return;let a=(e.clientX-drag[0])*.005;tilt=clamp(tilt+(e.clientY-drag[1])*.0037,-.145,.91);if(menu==='garage')garageAngle+=a;else orbit=camera===1?clamp(orbit+a,-1.31,1.31):wrap(orbit+a);drag=[e.clientX,e.clientY]};
 road.onpointercancel=road.onpointerup=()=>{drag=null;freeLook=1.08};
 road.onwheel=e=>{if(menu&&menu!=='photo')return;e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.00086),.76,1.83)};
 window.onresize=resize
}
let stopTime=0,stillKey="",stillCanvas=null;let last=0,adapt=0,lastMenu='',lastQuality=0;
function frame(stamp){
 let ms=last?min(125,stamp-last):16.6;last=stamp;let dt=ms*.001;
 let idle=menu&&menu!=='photo'&&menu!=='garage'&&menu!=='settings';
 if(!menu){
  elapsed+=dt;freeLook=max(0,freeLook-dt);
  let steps=Math.ceil(dt*90);for(let i=0;i<steps;i++)physics(dt/steps);
  sec+=dt;atmosphere(dt)
 }else if(menu==='settings'||menu==='garage')atmosphere(dt);
 audioTick();
 if(!idle||lastMenu!==menu||lastQuality!==W){
  stopTime=!drag&&abs(v)<.01&&!trial&&camera!==3?stopTime+dt:0;
  if(!quality&&qualityLevel<2&&(stopTime>1.4||menu==="garage"||menu==="photo")){qualityLevel=2;adapt=1.4;resize()}
  let inside=setView(dt);
  let staticPose=!drag&&abs(v)<.01&&!trial&&camera!==3&&menu!=='photo';
  let stampKey=staticPose?[W,H,zone,round(cx*100),round(cy*100),round(cz*100),round(yaw*900),round(pitch*880),round(hour*30),round(cloud*40),round(snow*20),lights,menu,round(sec*10)].join('/'):'';
  if(staticPose&&stillCanvas&&stampKey===stillKey)g.drawImage(stillCanvas.canvas,0,0);
  else{
   scene();
   if(staticPose){
    if(!stillCanvas||stillCanvas.canvas.width!==W||stillCanvas.canvas.height!==H)stillCanvas=surface(W,H);
    stillCanvas.drawImage(road,0,0);stillKey=stampKey
   }else stillKey=''
  }
  dust();
  if(menu==='photo'){
   road.style.filter='brightness('+expose+')';
   if(blur>.1){
    if(!photoCache||photoCache.canvas.width!==W||photoCache.canvas.height!==H)photoCache=surface(W,H);
    photoCache.drawImage(road,0,0);g.save();g.filter='blur('+blur+'px)';g.drawImage(photoCache.canvas,0,0);g.restore()
   }
  }
  if(!inside)drawCar();
  weatherFX(inside);if(inside)carInterior();drawHud(inside);sync()
 }
 lastQuality=W;lastMenu=menu;
 if(!menu&&elapsed>1){
  frametime=mix(frametime,ms,.06);adapt+=dt;
  if(!quality&&adapt>1.9&&(abs(v)>1||camera===3||drag)){
   let q=qualityLevel;
   if(frametime>34&&q>0)q--;
   else if(frametime<19&&q<2)q++;
   if(q!==qualityLevel){qualityLevel=q;resize()}adapt=0
  }
 }
 requestAnimationFrame(frame)
}
function init(){
 resize();textures();buildCar();spawn(0);controls();sync();$('loading').hidden=true;requestAnimationFrame(frame)
}
setTimeout(init,40);


