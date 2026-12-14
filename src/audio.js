let ac,master,engine=[],wind,tyre,musicTick=-1;
function activate(){
 if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
 try{
 ac=new AudioContext();master=ac.createGain();master.gain.value=.23;master.connect(ac.destination);
 const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;filter.Q.value=2;filter.connect(master);
 for(let i=0;i<4;i++){let o=ac.createOscillator(),gain=ac.createGain();o.type=i===0?'sawtooth':i===3?'triangle':'sine';o.connect(gain).connect(filter);gain.gain.value=0;o.start();engine.push({o,gain})}
 let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),raw=buf.getChannelData(0);
 for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1;
 function noiseSource(freq,type){
  let src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
  src.buffer=buf;src.loop=true;filter.type=type;filter.frequency.value=freq;filter.Q.value=type==='bandpass'?6:1;
  src.connect(filter).connect(gain).connect(master);gain.gain.value=0;src.start();return gain
 }
 wind=noiseSource(750,'lowpass');tyre=noiseSource(1880,'bandpass')
 }catch{ac=null}
}
function note(hz,length,amp,type='sine'){
 if(!ac)return;let t=ac.currentTime,o=ac.createOscillator(),gain=ac.createGain();o.type=type;o.frequency.value=hz;gain.gain.value=0;gain.gain.linearRampToValueAtTime(amp,t+.038);gain.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(gain).connect(master);o.start();o.stop(t+length+.03)
}
function audioTick(){
 if(!ac)return;
 let t=ac.currentTime,mute=!sound||document.hidden;
 master.gain.setTargetAtTime(mute?0:menu?.082:.22,t,.067);
 let base=(27+rev*79-gearPop*55)*[1,.94,.85,1.08][carId];
 engine.forEach(({o,gain},i)=>{o.frequency.setTargetAtTime(base*[1,2,3.01,4.99][i],t,.04);gain.gain.setTargetAtTime([.28,.27,.24,.13][i]*(.31+rev*.7+(boosting?.2:0)),t,.04)});
 wind.gain.setTargetAtTime(.044+rain*.7+speedF*.52,t,.16);tyre.gain.setTargetAtTime(drifting?.52:0,t,.041);
 if(music&&!menu&&!mute&&floor(sec*3)!==musicTick){
 musicTick=floor(sec*3);let phrase=[[50,57,61,64,66],[47,54,57,62,66],[43,50,57,59,62],[45,52,56,59,64]][floor(musicTick/12)%4],k=musicTick%12;
 let hz=n=>440*2**((n-69)/12);
 if(k===0)for(let m of phrase)note(hz(m),3.93,.071,'triangle');
 let n=phrase[[1,2,3,4,3,2,1,3,4,2,3,2][k]];note(hz(n+12),1.46,.092)
 }
}

