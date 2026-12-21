'use strict';
// Ubah nilai ini untuk tugas modifikasi. Tidak perlu npm atau proses build.
const CONFIG={duration:60,speed:430,spawnEvery:0.60,meteorChance:0.24,starScore:20};
const HIGH_SCORE_KEY='starcatcher_highscore';
const SOUND_KEY='starcatcher_sound';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const hud={
  score:document.querySelector('#score'),
  best:document.querySelector('#best'),
  lives:document.querySelector('#lives'),
  time:document.querySelector('#time'),
  status:document.querySelector('#status'),
  start:document.querySelector('#start'),
  sound:document.querySelector('#sound')
};
const starImage=new Image();starImage.src='./assets/star.svg';

function readStorage(key,fallback){try{const v=localStorage.getItem(key);return v===null?fallback:v;}catch{return fallback;}}
function writeStorage(key,value){try{localStorage.setItem(key,value);}catch{}}

let highScore=Math.max(0,parseInt(readStorage(HIGH_SCORE_KEY,'0'),10)||0);
let soundEnabled=readStorage(SOUND_KEY,'1')!=='0';
let audioCtx=null;
let running=false,score=0,lives=3,elapsed=0,spawn=0,items=[],particles=[],player=400,last=0,keys=new Set(),isNewRecord=false;

function ensureAudio(){
  if(!soundEnabled)return null;
  const Ctor=window.AudioContext||window.webkitAudioContext;
  if(!Ctor)return null;
  if(!audioCtx)audioCtx=new Ctor();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  return audioCtx;
}
function playTone(freqStart,freqEnd,duration,type,gainPeak,delay=0){
  const ac=ensureAudio();
  if(!ac)return;
  const t=ac.currentTime+delay;
  const osc=ac.createOscillator();
  const gain=ac.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freqStart,t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40,freqEnd),t+duration);
  gain.gain.setValueAtTime(0.0001,t);
  gain.gain.linearRampToValueAtTime(gainPeak,t+0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001,t+duration);
  osc.connect(gain);gain.connect(ac.destination);
  osc.start(t);osc.stop(t+duration+0.02);
}
function playStarSound(){playTone(880,1320,0.14,'sine',0.14);}
function playMeteorSound(){playTone(170,58,0.22,'triangle',0.20);}
function playRecordSound(){
  playTone(523.25,523.25,0.12,'sine',0.12,0);
  playTone(659.25,659.25,0.12,'sine',0.12,0.10);
  playTone(783.99,1046.5,0.22,'sine',0.14,0.20);
}
function spawnParticles(x,y,color,count=12){
  for(let i=0;i<count;i++){
    const angle=(Math.PI*2*i)/count+(Math.random()-0.5)*0.4;
    const speed=70+Math.random()*140;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-40,life:0.35+Math.random()*0.25,maxLife:0.6,size:2.5+Math.random()*2.5,color});
  }
}
function updateSoundButton(){
  hud.sound.textContent=soundEnabled?'🔊 Suara: ON':'🔇 Suara: OFF';
  hud.sound.setAttribute('aria-pressed',soundEnabled?'true':'false');
}
function toggleSound(){
  soundEnabled=!soundEnabled;
  writeStorage(SOUND_KEY,soundEnabled?'1':'0');
  updateSoundButton();
  if(soundEnabled)playStarSound();
}
function startGame(){
  ensureAudio();
  running=true;score=0;lives=3;elapsed=0;spawn=0;items=[];particles=[];player=400;isNewRecord=false;keys.clear();
  hud.status.textContent='Permainan berlangsung. Tangkap bintang kuning!';
  hud.start.textContent='Mulai ulang';
  updateHud();
}
function updateHud(){
  hud.score.textContent='Skor '+score;
  hud.best.textContent='Rekor '+highScore;
  hud.lives.textContent='Nyawa '+lives;
  hud.time.textContent=Math.max(0,Math.ceil(CONFIG.duration-elapsed))+' detik';
}
function endGame(){
  running=false;keys.clear();
  if(score>highScore){
    highScore=score;
    isNewRecord=true;
    writeStorage(HIGH_SCORE_KEY,String(highScore));
    playRecordSound();
    hud.status.textContent='Rekor baru! Skor akhir '+score+' disimpan sebagai skor tertinggi.';
  }else{
    isNewRecord=false;
    hud.status.textContent='Selesai! Skor akhir '+score+' (rekor tertinggi '+highScore+'). Tekan Mulai ulang untuk mencoba lagi.';
  }
  updateHud();
}
function step(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.life-=dt;
    if(p.life<=0)particles.splice(i,1);
  }
  if(!running)return;
  elapsed+=dt;spawn+=dt;
  player+=((keys.has('right')?1:0)-(keys.has('left')?1:0))*CONFIG.speed*dt;
  player=Math.max(40,Math.min(760,player));
  if(spawn>=CONFIG.spawnEvery){
    spawn=0;
    items.push({x:25+Math.random()*750,y:-25,meteor:Math.random()<CONFIG.meteorChance,speed:130+elapsed*2+Math.random()*65});
  }
  for(let i=items.length-1;i>=0;i--){
    let a=items[i];a.y+=a.speed*dt;
    if(a.y>=374&&a.y<=418&&Math.abs(a.x-player)<51){
      if(a.meteor){lives--;playMeteorSound();spawnParticles(a.x,a.y,'#f07865',14);}
      else{score+=CONFIG.starScore;playStarSound();spawnParticles(a.x,a.y,'#f7c35e',12);}
      items.splice(i,1);
    }else if(a.y>480)items.splice(i,1);
  }
  updateHud();
  if(lives<=0||elapsed>=CONFIG.duration)endGame();
}
function draw(){
  ctx.clearRect(0,0,800,450);
  for(let i=0;i<45;i++){ctx.fillStyle=i%3?'#24435f':'#557188';ctx.beginPath();ctx.arc((i*173)%800,(i*79)%350,1.2,0,7);ctx.fill();}
  ctx.fillStyle='#132e47';ctx.fillRect(0,420,800,30);
  for(const a of items){
    if(a.meteor){ctx.fillStyle='#f07865';ctx.beginPath();ctx.arc(a.x,a.y,17,0,7);ctx.fill();ctx.fillStyle='#833f43';ctx.beginPath();ctx.arc(a.x-5,a.y-3,4,0,7);ctx.fill();}
    else if(starImage.complete&&starImage.naturalWidth)ctx.drawImage(starImage,a.x-20,a.y-20,40,40);
  }
  for(const p of particles){
    ctx.globalAlpha=Math.max(0,p.life/p.maxLife);
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle='#61e1dd';ctx.beginPath();ctx.moveTo(player-42,390);ctx.lineTo(player+42,390);ctx.lineTo(player+29,415);ctx.lineTo(player-29,415);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#c3ffff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(player-44,388);ctx.lineTo(player+44,388);ctx.stroke();
  if(!running){
    ctx.fillStyle='#081321d9';ctx.fillRect(150,136,500,152);
    ctx.textAlign='center';
    ctx.fillStyle='#f7c35e';ctx.font='bold 30px system-ui';
    ctx.fillText(elapsed?(isNewRecord?'Rekor baru!':'Permainan selesai'):'Siap menangkap bintang?',400,188);
    ctx.fillStyle='#e6f3ff';ctx.font='18px system-ui';
    ctx.fillText(elapsed?'Skor akhir: '+score+'  ·  Rekor: '+highScore:(highScore?'Rekor tertinggi: '+highScore:'Klik Mulai permainan'),400,226);
    ctx.fillStyle='#7be7eb';ctx.font='14px system-ui';
    ctx.fillText(elapsed?'Tekan Mulai ulang atau Enter':'Gunakan tombol ← / →, A / D, atau tombol di bawah',400,260);
  }
}
function frame(now){let dt=Math.min((now-last)/1000||0,.035);last=now;step(dt);draw();requestAnimationFrame(frame);}
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','a','A','d','D','Enter'].includes(e.key))e.preventDefault();if(e.key==='Enter'){if(!e.repeat)startGame();return;}if(['ArrowLeft','a','A'].includes(e.key))keys.add('left');if(['ArrowRight','d','D'].includes(e.key))keys.add('right');});
window.addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.delete('left');if(['ArrowRight','d','D'].includes(e.key))keys.delete('right');});window.addEventListener('blur',()=>keys.clear());
for(const side of ['left','right']){const b=document.querySelector('#'+side);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(side);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(side));}
hud.sound.onclick=toggleSound;
hud.start.onclick=startGame;
updateSoundButton();
updateHud();
requestAnimationFrame(frame);
