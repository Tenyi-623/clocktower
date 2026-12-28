(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const map=$('#map'), ctx=map.getContext('2d'), modal=$('#modal'), content=$('#content');
const cell=64,center=i=>i*cell+cell/2;
const {maps,initial,migrate,path,step,damage,critical,counters,tile,enemies,names,floors:labels}=Tower;
const images=['assets/figures.png?v=6','assets/floor1.png','assets/floor2.png','assets/floor3.png','assets/floor4.png','assets/floor5.png','assets/floor6.png','assets/floor7.png','assets/floor8.png','assets/extra.png?v=6','assets/steps.png'].map(src=>{const img=new Image();img.src=src;return img});
// 怪物每列一种外形，上下两行分别为左、右脚落地的姿势。
const poses='T B J A W L R X m_a m_e m_f m_h m_o m_p m_q'.split(' ');
const stepSheet=images[10],stepMs=350;
const heroSheet=new Image(),practiceFloor=new Image();
heroSheet.src='assets/hero.png';
practiceFloor.src='assets/floor0.png';
images.push(heroSheet,practiceFloor);
const directions=['down','left','right','up'];
let facing='down',foot=0;
let stance=0;
document.documentElement.style.setProperty('--step-sheet','url("'+stepSheet.src+'")');
const codes='P K D r S H p T B J A W L R X bell b heart book disk undo reset U V'.split(' ');
const extra=['m_a','m_e','m_f','m_h','m_o','m_p','m_q','i_S5','i_S10','i_H5','i_H10',
 'i_a1','i_a2','i_a3','i_d1','i_d2','i_d3','i_st','i_sf','i_sm','i_b','i_r','blueDoor','redDoor','final'];
const doors={D:['keys','黄'],blueDoor:['blue','蓝'],redDoor:['red','红'],final:['seals','印']};
const tutorialGems={r:'i_a2',b:'i_d2',S:'i_a3',H:'i_d3'};
const art=k=>k==='i_y'?'K':k.startsWith('i_h')?'p':enemies[k]?.art||k;
// 西廊也有重甲鸣钟兽。只有六楼北闸的同种怪物守楼梯。
const isGuard=(k,f=s.f)=>f!==7&&enemies[k]?.gate;
const strategy=[
 '黄钥匙够开三扇门。先比较两边宝石能省多少血。',
 '大蓝宝石下方还有一把黄钥匙，记得回看东侧的血瓶。',
 '左右两条走廊都通往领主。拿到宝石后也可以先下楼。',
 '潮汐剑盾都能拿。浸水库的蓝宝石也可以留到回程。',
 '鼓风房加攻，废料堆加防。炉印旁的红钥匙通向六楼支路。',
 '两扇红门先选一扇。水银井守卫怕高攻，断流槽适合高防。',
 '矿印旁有红钥匙，可回六楼。锁链刀客在 55 攻时少反击一次。',
 '西廊看防御，东廊看攻击。王座两侧共能补 40 血。'
];
const floorTitle=f=>f===-1?'启程练习场':labels[f];
const lessons=[
 ['拾取黄钥匙','点金框里的钥匙自动走过去，也能用方向键移动。'],
 ['打开黄门','走进黄门，消耗一把黄钥匙。门和钥匙要同色。'],
 ['读懂石卫脚下的数字','蓝色 ×3 表示反击 3 次，黄色 30 是总损血。先打一场看看。'],
 ['喝下血瓶','石卫反击 3 次，每次掉 10 血。喝下血瓶正好补回 30。'],
 ['白字 +2/+6 怎么读','从 10 攻算，加 2 攻只要打 3 下，加 6 攻只要打 2 下。去拿红宝石。'],
 ['再拿蓝宝石','红宝石让反击从 3 次变 2 次。现在加 2 防，每次能再省 2 血。'],
 ['再战石卫','蓝宝石让每次反击从 10 降到 8。两次共损 16 血。'],
 ['抵消伤害','蓝宝石加 3 防。防御追平守晶兽的 10 攻，就不会掉血。'],
 ['装备短剑','短剑加 5 攻，捡起就生效。装备和宝石的加成可以叠加。'],
 ['无伤战斗','绿字 0 表示不掉血。守晶兽依然能反击，试着击败它。'],
 ['踏上楼梯','进入一楼后恢复初始属性，练习道具留在这里。']
];
let nextGoal=null,goalTrail=[],returnTo=null;
const practiceLog=()=>[{text:'沿着亮框走，拿到黄钥匙。',type:'good'},{text:'练习层只有一条路。'}];
const dirs={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionPreference.matches;
motionPreference.addEventListener?.('change',e=>{reduced=e.matches});
const stamp=(x,y)=>String.fromCharCode(65+x)+(y+1);
const emblem=k=>'<i data-s="'+k+'"></i>';
const paintIcons=(root=document)=>root.querySelectorAll('[data-s]').forEach(el=>{
 const id=art(el.dataset.s),walking=poses.includes(id),ext=extra.includes(id),list=walking?poses:ext?extra:codes;
 el.classList.toggle('extra',ext);
 el.classList.toggle('walker',walking);
 el.style.backgroundSize=list.length*100+'% '+(walking?'200%':'100%');
 el.style.backgroundPositionX=100*list.indexOf(id)/(list.length-1)+'%'
});
const copy=v=>JSON.parse(JSON.stringify(v));
const key='clocktower.8floor.v5.',olderKeys=['clocktower.8floor.v4.','clocktower.8floor.v3.','clocktower.8floor.v2.','clocktower.3floor.v1.'];
let canSave=true;
function fetchData(name){
  try{
    for(const prefix of name==='best8'?[key]:[key,...olderKeys]){
      const raw=localStorage.getItem(prefix+name);
      if(raw!==null)return JSON.parse(raw)
    }
    return null
  }catch{return null}
}
function write(name,value){
  try{localStorage.setItem(key+name,JSON.stringify(value));return true}
  catch{if(canSave)notify('此浏览器无法保存进度，请允许本地存储');canSave=false;return false}
}
let toastId,riseId,flashAt=0,focusAt=null,peekTimer=0,peekEnd=0,inspecting=false;
function notify(msg,ms=1900){
  let el=$('#toast');el.textContent=msg;el.hidden=false;
  clearTimeout(toastId);toastId=setTimeout(()=>el.hidden=true,ms)
}
const freshLog=()=>[{text:'拾取前方的黄钥匙。',type:'good'},{text:'击败三楼领主，进入沉钟铸城。'}];
const chapterLog=()=>[{text:'正前方血瓶 +80，剑盾都能拿。',type:'good'},{text:'打赢 4 场，先升到 2 级。'},{text:'红旗标出守关怪，图鉴可查。'}];
let s=Tower.practice(),logs=practiceLog(),history=[],active=false,hover=null,trail=[],motion=null,particles=[],lastDraw=0;
// 旧版 loss 只控制单行损血。新版双行角标默认显示，保留旧存档和音效偏好。
const prefs=fetchData('options');
let options={audio:prefs?.audio!==false,music:prefs?.music??(prefs?.audio!==false),badges:prefs?.badges!==false,glide:prefs?.glide!==false,
  rounds:prefs?.rounds===true,zoom:prefs?.zoom===true};
let checkpoint=null;
const snap=()=>({s:copy(s),logs:copy(logs),facing});
function restore(value){
  s=copy(value.s);logs=Array.isArray(value.logs)?copy(value.logs).slice(0,3):[];
  facing=directions.includes(value.facing)?value.facing:'down';
  $('#bgm').volume=s.won ? .10 : .26;
  motion=null;trail=[];particles=[];hideHint();$('#toast').hidden=true;$('#rise').hidden=true;focusAt=null;
}
const oldChapter=v=>v?.s?.f>=3&&(v.s.version===undefined||v.s.version===3);
const oldSix=v=>v?.s?.version===4&&Array.isArray(v.s.cleared)&&v.s.cleared.some(k=>k>=845);
const sixthNotice='六楼支路已改版，从六楼入口继续。原存档已保留。';
const migratedNotice='后五层已改版，从四楼入口继续。原版存档已保留。';
function upgrade(v){
  if(!v?.s)return null;
  const oldMap=oldChapter(v);
  const state=(oldMap&&v.checkpoint?.s?.f===3?migrate(v.checkpoint.s):null)??migrate(v.s);
  if(!state)return null;
  return {s:state,facing:v.facing,logs:oldSix(v)?[{text:'王室剑盾和两扇红门，先走哪边？',type:'good'},{text:'排水井可取两把蓝钥匙。'}]:oldMap||v.s.f===2&&v.s.won?chapterLog():v.s.level===undefined?freshLog():v.logs}
}
function resume(v){
  const migrated=upgrade(v);
  if(!migrated)return false;
  restore(migrated);
  returnTo=s.f===-1&&v.returnTo?.s?.f>=0&&upgrade(v.returnTo)?v.returnTo:null;
  history=!oldChapter(v)&&!oldSix(v)&&Array.isArray(v.history)?v.history.slice(-140).map(upgrade).filter(Boolean):[];
  checkpoint=oldChapter(v)||v.s.f===2&&v.s.won?snap():upgrade(v.checkpoint);
  return true
}
const old=fetchData('current');
const loaded=resume(old);
function payload(){return {...snap(),history,checkpoint,...(returnTo?{returnTo}:{})}}
function saveAuto(){write('current',payload())}
function line(text,type=''){logs=[{text,type},...logs].slice(0,3)}
function forecast(k,hero=s){
  const lost=damage(hero,k),gains=Tower.criticals(hero,k),hits=counters(hero,k);
  const loss=Number.isFinite(lost)?String(lost):'∞';
  const threshold=gains.map(n=>'+'+n).join('/')||'—';
  const tone=lost>=hero.hp?'fatal':lost?'loss':'safe';
  const count=Number.isFinite(hits)?hits:'—',saved=lost>0?count:0;
  const e=enemies[k];
  const role=[e.trait,e.xp?'经验 +'+e.xp:''].filter(Boolean).join(' · ');
  const changes=gains.map((n,i)=>{
    const after=counters({atk:hero.atk+n},k);
    return '攻 +'+n+(!i&&!Number.isFinite(hits)?' 破防':'')+' → 反击 '+after+' 次'
  }).join('，');
  const desc=(role?role+'。':'')+(Number.isFinite(lost)?
    '损血 '+loss+' · 反击 '+count+' 次 · 加 1 防省 '+saved+' 血':'尚未破防')+'。'+(changes||'一击击败');
  return {loss,threshold,tone,count,saved,desc};
}
// 所有可拾取物都按本次拾取的效果标数值。
function itemBadge(it){
  const text='+'+it.value;
  return {text,desc:it.label===it.name?text:it.label+' '+text};
}
// 把数字牌放在邻接的内墙，先分配只有一面墙可用的怪物。分配固定，打怪后其余牌不跳位。
const plates=new Map();
for(let f=-1;f<maps.length;f++){
 const rows=Tower.rows(f),taken=new Set(),foes=[];
 for(let y=1;y<=11;y++)for(let x=1;x<=11;x++){
   if(!enemies[rows[y][x]])continue;
   const out=x<6?-1:1;
   const walls=[[0,1],[out,0],[-out,0],[0,-1]].filter(([dx,dy])=>
     x+dx>0&&x+dx<12&&y+dy>0&&y+dy<12&&rows[y+dy][x+dx]==='#');
   foes.push({x,y,walls});
 }
 for(const {x,y,walls} of foes.sort((a,b)=>a.walls.length-b.walls.length)){
   const pair=walls.find(([dx,dy])=>!taken.has(stamp(x+dx,y+dy)));
   if(!pair)continue;
   taken.add(stamp(x+pair[0],y+pair[1]));
   plates.set(f+stamp(x,y),pair);
 }
}
// 三楼大厅、四楼中廊两处没有贴墙，数字跟随勇士的位置避让。
function placePlate(tag,x,y){
 const [dx,dy]=plates.get(s.f+stamp(x,y))||[0,s.x===x&&s.y===y-1?1:-1];
 tag.style.gridArea=(y+dy+1)+' / '+(x+dx+1);
 tag.dataset.side=dx>0?'right':dx<0?'left':dy>0?'below':'above';
}
let badgeState='';
function updateBadges(){
  const sig=[options.badges,s.f,s.atk,s.def,s.hp,s.baseAtk,s.baseDef,s.cleared.join('.')].join(':');
  if(sig===badgeState){
    for(const el of all('.monsterTag.roaming'))placePlate(el,+el.dataset.x,+el.dataset.y);
    return
  }
  badgeState=sig;
  const layer=$('#badges');
  layer.replaceChildren();
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){
    const k=tile(s,x,y);
    const it=Tower.item(s,k);
    if(!it&&!(options.badges&&enemies[k]))continue;
    const tag=document.createElement('span');
    tag.style.gridArea=(y+1)+' / '+(x+1);
    tag.dataset.at=stamp(x,y);tag.setAttribute('role','img');
    if(it){
      const {text,desc}=itemBadge(it),heal=it.stat==='hp';
      tag.className='itemTag '+(heal?'potionTag':'bonusTag '+it.stat);
      tag.setAttribute('aria-label',stamp(x,y)+' '+it.name+'，'+(heal?'恢复 '+it.value+' 点生命':desc));
      tag.textContent=text;
    }else{
      const prediction=forecast(k);
      tag.className='monsterTag';
      if(!plates.has(s.f+stamp(x,y))){
        tag.classList.add('roaming');
        tag.dataset.x=x;tag.dataset.y=y;
      }
      placePlate(tag,x,y);
      if(enemies[k].first||isGuard(k))tag.innerHTML='<span class="badgeTrait">'+
        (isGuard(k)?'<i class="flag"></i>':'')+(enemies[k].first?'先':'')+'</span>';
      tag.setAttribute('aria-label',stamp(x,y)+' '+names[k]+'，'+prediction.desc);
      if(prediction.threshold!=='—'){
        const label=document.createElement('b');
        label.className='breakpoints';
        label.textContent=prediction.threshold;
        label.dataset.digits=String(prediction.threshold.length);
        tag.append(label)
      }
      const count=prediction.count==='—'?'—':'×'+prediction.count;
      const fit=Math.min(1,4.22/(count.length+prediction.loss.length));
      tag.insertAdjacentHTML('beforeend','<span class="cost" style="--fit:'+fit+'"><b class="counter">'+count+'</b><b class="'+prediction.tone+'">'+prediction.loss+'</b></span>');
    }
    layer.appendChild(tag);
  }
}
const gateCells=maps.map((rows,f)=>rows.flatMap((row,y)=>Array.from(row,(k,x)=>({x,y,k})))
  .filter(p=>isGuard(p.k,f)||p.k==='m_q').sort((a,b)=>a.x-b.x));
function guardCost(){
  const tag=$('#guardCost'),guards=gateCells[s.f]||[];
  tag.hidden=!guards.length;
  if(!guards.length)return;
  const clear=guards.some(({x,y})=>tile(s,x,y)==='.');
  tag.classList.toggle('passed',clear);
  tag.title=strategy[s.f];
  tag.textContent=clear?'已过关':guards.map(({k},i)=>{
    const n=damage(s,k),label=guards.length>1?(i?'右':'左'):(s.f===7?'铸王':'守关');
    return label+' '+(Number.isFinite(n)?'−'+n:'未破防')
  }).join('  ')
}
function markedMonster(k,hero){
 const p=forecast(k,hero);
 return '<span class="sampleMonster">'+emblem(k)+'<b>'+p.threshold+'</b><span><b class="counter">×'+p.count+'</b><b class="'+p.tone+'">'+p.loss+'</b></span></span>';
}
// 对照只改攻击，防御始终用拿蓝宝石之前的值。
function compareGem(review=false){
 const before=Tower.practice(),after={...before,atk:before.atk+Tower.item(before,'r').value};
 const e=enemies.T,first=forecast('T',before),second=forecast('T',after);
 function column(hero,label){
  const hit=hero.atk-e.def,turns=Math.ceil(e.hp/hit),n=counters(hero,'T');
  return '<section><h3>'+label+' · '+hero.atk+' 攻</h3>'+markedMonster('T',hero)+
    '<span>每击 '+hero.atk+' − '+e.def+' = <b>'+hit+'</b></span><strong>'+turns+' 击打完 '+e.hp+' 血</strong>'+
    '<span class="counter">反击 '+n+' 次</span><b>损血 '+damage(hero,'T')+'</b></section>'
 }
 dialog('红宝石让你少挨了一次打',
  '<div id="compareGem"><p>石卫有 <b>'+e.hp+' 血、'+e.def+' 防</b>。11 攻打 3 下只有 21 点伤害，12 攻打 3 下刚好够。</p>'+
  '<div class="compareGrid">'+column(before,'拾取前')+column(after,'拾取后')+'</div>'+
  '<p class="saved">击杀时它无法反击，少挨一次省下 '+(first.loss-second.loss)+' 血。</p>'+
  '<p><b class="accent">'+first.threshold+'</b> 都从 10 攻算。加 2 到 12 攻要打 3 下，加 6 到 16 攻只要 2 下。</p>'+
  '<p>现在从 12 攻算，白字变成 <b>'+second.threshold+'</b>。加 4 到 16 攻打 2 下，加 16 到 28 攻一击击败。</p></div>',
  [review?['返回说明',help,true]:['去拿蓝宝石',null,true]]);
}
function updateLesson(){
 const practice=s.f===-1,box=$('#lesson'),skip=$('#skipTutorial');
 $('#world').classList.toggle('training',practice);
 box.hidden=skip.hidden=!practice;
 nextGoal=null;goalTrail=[];
 if(!practice)return;
 const i=s.cleared.length,target=Tower.lesson[i],last=i===lessons.length-1;
 nextGoal=target;
 goalTrail=path(s,target.x,target.y)?.slice(0,-1)||[];
 skip.textContent=returnTo?'返回原进度':'跳过教学';
 const [title,desc]=lessons[i];
 const example=[2,4,5,6,9].includes(i);
 $('#lessonTitle').textContent=title;
 $('#lessonCount').textContent=String(i+1).padStart(2,'0')+' / '+lessons.length;
 $('#lessonText').textContent=last&&returnTo?'上楼回到原进度。练习中的属性和步数不会带回去。':
  last?(options.rounds?'已开启全塔逐回合。':'一楼起切回快战。')+desc:desc;
 $('#lessonArt').innerHTML=example?markedMonster(i===9?'B':'T',s):emblem(tutorialGems[target.code]||target.code);
 paintIcons(box)
}
function update(){
  updateLesson();
  updateBadges();
  guardCost();
  $('#floorNo').textContent=(s.f+1)+'F';$('#floorName').textContent=floorTitle(s.f);
  all('.diamonds i').forEach((el,i)=>el.classList.toggle('lit',i<=s.f));
  $('#world').classList.toggle('second',s.f>=3);
  for(let k of ['hp','atk','def','keys','blue','red','seals'])$('#'+k).textContent=s[k];
  const next=Tower.thresholds[s.level];
  $('#level').textContent='Lv.'+s.level;
  $('#xp').textContent=next?s.xp+'/'+next:s.xp+' 满级';
  $('#xfill').style.width=(next?s.xp/next*100:100)+'%';
  $('.growth').title='累计经验 '+s.xp+(next?'，还差 '+(next-s.xp)+' 升级':'，已满级');
  $('.growth').setAttribute('aria-label',s.level+' 级，'+$('.growth').title);
  $('#bar').style.width=Math.min(100,s.hp/(s.f>=3?3.2:2.6))+'%';
  all('[data-steps]').forEach(el=>el.textContent=s.steps);
  $('#log').replaceChildren(...logs.map(o=>{let item=document.createElement('li');item.textContent=o.text;item.className=o.type;return item}));
  $('#undo').disabled=!history.length;
  $('#glide').setAttribute('aria-pressed',String(options.glide));
  $('#showLoss').setAttribute('aria-pressed',String(options.badges));
  $('#roundMode').setAttribute('aria-pressed',String(options.rounds));
  $('#roundMode').title='正篇逐回合战斗已'+(options.rounds?'开启':'关闭')+' (R)，第 0 层固定逐回合';
  $('#zoom').setAttribute('aria-pressed',String(options.zoom));
  $('#zoom span').textContent=options.zoom?'全图':'放大';
  $('#zoom').title=options.zoom?'显示完整地图':'放大地图，拖动查看';
  updateView();
  $('#sound').setAttribute('aria-pressed',String(options.audio));$('#sound use').setAttribute('href',options.audio?'#volume':'#mute');
  $('#sound').title=options.audio?'关闭音效 (M)':'打开音效 (M)';
  $('#music').setAttribute('aria-pressed',String(options.music));
  $('#music').title=options.music?'关闭背景音乐 (N)':'打开背景音乐 (N)';
  map.setAttribute('aria-label',floorTitle(s.f)+'，勇士位于 '+stamp(s.x,s.y)+'，生命 '+s.hp+'，点击或用方向键移动');
}
const bgm=$('#bgm');
let unlocked=false;
function syncMusic(){
  if(!options.music||document.hidden){bgm.pause();return}
  if(!unlocked)return;
  bgm.volume=s.won ? .10 : .26;
  if(!bgm.paused)return;
  if(!bgm.src)bgm.src='assets/clocktower.mp3';
  bgm.play().catch(e=>{
    if(e.name==='AbortError')return;
    if(e.name==='NotAllowedError'){unlocked=false;return}
    options.music=false;update();notify('背景音乐加载失败，点音符可重试');
    bgm.removeAttribute('src');bgm.load()
  })
}
function unlockMusic(e){
  if(unlocked||e.target.closest?.('#music,#sound')||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.type==='keydown'&&['n','m'].includes(e.key.toLowerCase()))return;
  unlocked=true;syncMusic()
}
document.addEventListener('click',unlockMusic,true);
document.addEventListener('keydown',unlockMusic,true);
document.addEventListener('pointerup',unlockMusic,true);
document.addEventListener('visibilitychange',syncMusic);
window.addEventListener('pagehide',()=>bgm.pause());
window.addEventListener('pageshow',syncMusic);
let audio;
function fx(type){
 if(!options.audio)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime;
  function ping(freq,to,len,volume,wave='sine',delay=0){
    const a=audio.createOscillator(),gain=audio.createGain(),start=t+delay;
    a.type=wave;a.frequency.setValueAtTime(freq,start);a.frequency.exponentialRampToValueAtTime(to,start+len);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.007);gain.gain.exponentialRampToValueAtTime(.0001,start+len);
    a.connect(gain);gain.connect(audio.destination);a.start(start);a.stop(start+len+.02)
  }
  if(type==='fight'){ping(320,45,.25,.12,'triangle');ping(2200,100,.19,.022,'sawtooth')}
  else if(type==='win'){[524,1050,1568,2092].forEach((n,i)=>ping(n,n*.99,1.8,.13/(i+1),'sine',i*.01))}
  else if(type==='door'){ping(156,51,.18,.16,'triangle');ping(465,85,.125,.06,'triangle',.075)}
  else if(type==='stairs')ping(350,850,.37,.065,'triangle');
  else if(type==='rise'){ping(510,1620,.38,.08);ping(2080,2040,.61,.037,'sine',.09)}
  else if(type==='item'){ping(880,1460,.235,.08);ping(1700,2450,.19,.035)}
  else if(type==='move')ping(140,68,.073,.039,'triangle');
  else ping(500,280,.085,.046,'triangle');
 }catch{}
}
function toggle(k){
  options[k]=!options[k];write('options',options);
  if(k==='music'){unlocked=true;syncMusic()}else fx('ui');
  update();
  if(k==='badges')notify(options.badges?'白字加攻 · 蓝字反击 · 右下损血':'已隐藏怪物数字牌',1550);
  if(k==='rounds')notify((options.rounds?'正篇逐回合战斗已开启':'正篇已切回快速战斗')+(s.f===-1?'。第 0 层始终逐回合。':''),2100);
  if(k==='zoom'&&options.zoom)notify('拖动地图查看，移动时跟随勇士',1750);
  if(k==='glide')notify(options.glide?'按住连走，松开即停':'单步模式，每次按下走一格',1550)
}
// 每帧 32×32 点阵，图集按 2 倍导出。
function sprite(k,x,y,size=64){
  k=art(k);
  const ext=extra.indexOf(k),idx=ext<0?codes.indexOf(k):ext;
  const unit=size/32,align=n=>Math.round(n/unit)*unit-size/2;
  ctx.drawImage(images[ext<0?0:9],idx*64,0,64,64,align(x),align(y),size,size);
}
const torches=[[[2,5],[10,5],[6,1],[4,10],[8,10]],[[1,3],[11,5],[4,6],[8,9]],[[3,2],[9,2],[3,6],[9,6],[3,10],[9,10]]];
const practiceLights=[[3,3],[8,3],[5,6],[10,6],[2,9],[7,9]];
torches.push([[1,4],[11,4],[4,9],[8,9]],[[4,1],[8,1],[3,7],[9,7]],[[2,2],[10,2],[2,8],[10,8]],[[4,2],[8,2],[3,6],[9,6]],[[4,1],[8,1],[3,4],[9,4],[6,8]]);
function glow(x,y,rad,col){
  const a=ctx.createRadialGradient(x,y,1,x,y,rad);a.addColorStop(0,col);a.addColorStop(1,'#ffd28400');ctx.fillStyle=a;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)
}
function torch(i,j,t){
 let x=center(i),y=center(j),n=Math.floor(t/127+i+j),f=Math.sin(n*5);
 glow(x,y-6,88+f*6,'#ff9e394d');
 ctx.fillStyle='#25182c';ctx.fillRect(x-6,y+1,12,19);ctx.fillRect(x-12,y+1,24,8);
 ctx.fillStyle='#ae7143';ctx.fillRect(x-3,y+3,5,14);ctx.fillRect(x-10,y+2,20,3);
 ctx.fillStyle='#853128';ctx.fillRect(x-9,y-11,18,12);
 let a=Math.round(f)*3;
 ctx.fillStyle='#ff7827';ctx.fillRect(x-7,y-14,14,14);ctx.fillRect(x-3+a,y-20,7,9);ctx.fillRect(x+a*2,y-23,4,6);
 ctx.fillStyle='#ffd34e';ctx.fillRect(x-5,y-11,10,11);ctx.fillRect(x-3+a,y-15,5,8);
 ctx.fillStyle='#fff9ae';ctx.fillRect(x-3,y-7,6,7);
 if(n%3!==0)ctx.fillRect(x-a*3,y-20-(n%4)*3,3,3);
}
function burst(x,y,type){
 const start=performance.now();
 const color=type==='fight'?'#ff8b70':type==='stairs'?'#9edcff':'#ffe478';
 for(let i=0;i<13;i++)particles.push({x:center(x),y:center(y),angle:i*2.4,power:25+i%5*8,start,color:i%3?color:'#fff9d0'})
}
function guidePath(t){
 if(!nextGoal)return;
 const x=center(nextGoal.x),y=center(nextGoal.y);
 if(!active){
   for(const p of goalTrail){
     const a=center(p.x),b=center(p.y);
     ctx.fillStyle='#2e485d';ctx.fillRect(a-6,b-6,12,12);
     ctx.fillStyle='#74ffe6';ctx.fillRect(a-4,b-4,8,8)
   }
 }
 glow(x,y,55+Math.sin(t/260)*6,'#ffed73ab');
 for(const dx of [-1,1])for(const dy of [-1,1]){
  const a=x+dx*32,b=y+dy*32;
  ctx.fillStyle='#69321b';ctx.fillRect(a,b,-dx*19,-dy*7);ctx.fillRect(a,b,-dx*7,-dy*19);
  ctx.fillStyle='#ffff9c';ctx.fillRect(a,b,-dx*17,-dy*4);ctx.fillRect(a,b,-dx*4,-dy*17)
 }
}
function draw(now){
 requestAnimationFrame(draw);
 if(now-lastDraw<(motion?12:33)||document.hidden)return;
 lastDraw=now;
 let t=reduced?0:now;
 const frame=Math.floor(t/stepMs)%2;
 if(stance!==frame){
  stance=frame;
  document.documentElement.style.setProperty('--step-row',stance?'100%':'0%')
 }
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(s.f===-1?practiceFloor:images[s.f+1],0,0,map.width,map.height);
 (s.f===-1?practiceLights:torches[s.f]).forEach(([x,y])=>torch(x,y,t));
 guidePath(t);
 for(const p of trail){
   ctx.fillStyle='#063941b0';ctx.fillRect(center(p.x)-6,center(p.y)-6,12,12);
   ctx.fillStyle='#8cffe8';ctx.fillRect(center(p.x)-4,center(p.y)-4,8,8)
 }
 for(let j=0;j<13;j++)for(let i=0;i<13;i++){
  let k=tile(s,i,j);if(k==='#'||k==='.')continue;
  let x=center(i),y=center(j);
  if((k==='U'||k==='V')&&s.x===i&&s.y===j){
    sprite(k,x-14,y-14,32);continue
  }
  const item='bKrSpH'.includes(k)||k.startsWith('i_'),foe=!!enemies[k];
  const cycle=t/350+i+j*3;
  if(item)glow(x,y,35,k==='b'?'#5ea1ffbd':k==='r'?'#ff4f7499':'#ffe67c93');
  if(item||foe){
    ctx.fillStyle='#241e3659';ctx.beginPath();ctx.ellipse(x,y+(foe?23:20),item?14:22,5,0,0,Math.PI*2);ctx.fill()
  }
  const yy=y+(item?Math.sin(cycle)*2.5-2:0);
  if(item)sprite(tutorialGems[k]||k,x-4,yy-4);
  else if(foe){
    const col=poses.indexOf(art(k));
    // 图集四周有透明留白。放大 25% 后所有实体像素仍在本格内。
    ctx.drawImage(stepSheet,col*cell,stance*cell,cell,cell,x-40,y-40,80,80)
  }
  else sprite(k,x,yy);
  if(foe&&isGuard(k)&&!options.badges){
    // 隐藏数字牌时仍保留守关标记。
    ctx.fillStyle='#25142c';ctx.fillRect(x+18,y-32,14,18);
    ctx.fillStyle='#c12f35';ctx.fillRect(x+20,y-30,10,14);
    ctx.fillStyle='#ffdb77';
    for(let n=0;n<2;n++)ctx.fillRect(x+24-2*n,y-28+2*n,2+4*n,2);
    ctx.fillRect(x+24,y-24,2,6)
  }
  if(item&&Math.sin(cycle*1.18)>.33){
    ctx.fillStyle='#fff8be';ctx.fillRect(x+16,yy-21,3,11);ctx.fillRect(x+12,yy-17,11,3)
  }
 }
 const marker=focusAt&&now-flashAt<1250?focusAt:hover;
 if(marker&&tile(s,marker.x,marker.y)!=='#'){
   ctx.lineWidth=4;ctx.strokeStyle=marker===focusAt?'#ffb452':'#fffaac';ctx.strokeRect(marker.x*cell+2,marker.y*cell+2,cell-4,cell-4)
 }
 let px=center(s.x),py=center(s.y);
 if(motion&&!reduced){
  const f=Math.max(0,Math.min(1,(now-motion.time)/motion.ms));
  px+=(motion.x-s.x)*(1-f)*cell;py+=(motion.y-s.y)*(1-f)*cell;
  if(f>=1)motion=null;
 }
 ctx.fillStyle='#30311eaa';ctx.beginPath();ctx.ellipse(px,py+21,22,6,0,0,2*Math.PI);ctx.fill();
 glow(px,py,53,'#ffd55b82');
 const stride=motion&&!reduced?foot:0;
 ctx.drawImage(heroSheet,stride*cell,directions.indexOf(facing)*cell,cell,cell,
  Math.round(px/2)*2-cell/2,Math.round(py/2)*2-cell/2-2,cell,cell);
 if(!motion){
  let y=py-38+Math.round(Math.sin(t/270)*2);
  for(let r=0;r<3;r++){ctx.fillStyle=['#563120','#ffcb41','#fff4a1'][r];for(let i=0;i<3;i++)ctx.fillRect(px-12+3*i+r*2,y+4*i+r,24-i*6-r*4,5-r)}
 }
 if(!reduced){
  particles=particles.filter(v=>now-v.start<520);
  for(let v of particles){let p=(now-v.start)/520;ctx.fillStyle=v.color;ctx.globalAlpha=1-p;ctx.fillRect(v.x+Math.cos(v.angle)*p*v.power,v.y+Math.sin(v.angle)*p*v.power+20*p*p,6,6)}
  ctx.globalAlpha=1
 }else particles=[];
}
// 手机全图只裁去外围墙。放大后可拖动查看七格范围，人物走动时重新跟随。
const compact=matchMedia('(max-width:820px), (max-height:580px) and (orientation:landscape)');
const scene=$('.scene'),view=$('.viewport');
let camera=null,drag=null,dragged=false;
function pan(x,y){
 const limit=v=>Math.max(0,Math.min(6,v));
 camera={x:limit(x),y:limit(y)};
 scene.style.transform='translate('+(-camera.x*100/13)+'%,'+(-camera.y*100/13)+'%)';
}
function updateView(){
 const zoom=options.zoom&&compact.matches;
 view.classList.toggle('zoomed',zoom);
 if(!zoom){scene.style.transform='';camera=null;drag=null;return}
 // 教学提示占据上方约两格，让人物和目标都落在提示下方。
 const goal=nextGoal&&Math.abs(nextGoal.x-s.x)<=5&&Math.abs(nextGoal.y-s.y)<=3?nextGoal:s;
 pan((s.x+goal.x)/2-3,(s.y+goal.y)/2-(nextGoal?4:3))
}
compact.addEventListener?.('change',updateView);
function hideHint(){clearTimeout(peekTimer);clearTimeout(peekEnd);$('#tip').hidden=true;hover=null}
function tooltip(x,y){
 if(active||modal.open)return;
 hover={x,y};const k=tile(s,x,y);const tip=$('#tip');
 if(k==='#'||k==='.'){tip.hidden=true;return}
 let it=Tower.item(s,k);
 let tail=k==='U'?labels[s.f+1]:k==='V'?labels[s.f-1]:k==='final'?'集齐三枚钟印即可开启':
   doors[k]?'消耗 1 把'+doors[k][1]+'钥匙':it?itemBadge(it).desc:'';
 if(enemies[k]){
   tip.innerHTML=emblem(k)+'<div><strong>'+names[k]+'</strong><span>'+forecast(k).desc+'</span></div>';
   paintIcons(tip)
 }else tip.textContent=names[k]+' · '+tail;
 tip.hidden=false;
 const r=map.getBoundingClientRect(),box=view.getBoundingClientRect(),unit=r.width/13;
 const left=r.left-box.left+(x+.5)*unit-tip.offsetWidth/2;
 tip.style.left=Math.min(box.width-tip.offsetWidth,Math.max(0,left))+'px';
 const top=r.top-box.top+y*unit;
 tip.style.top=Math.max(0,Math.min(box.height-tip.offsetHeight,top>tip.offsetHeight+6?top-tip.offsetHeight-6:top+unit+4))+'px';
}
function gridPoint(ev){
 const r=map.getBoundingClientRect();
 return [Math.floor((ev.clientX-r.left)*13/r.width),Math.floor((ev.clientY-r.top)*13/r.height)]
}
// 数字牌只提供预览，点墙上的牌子不会误触战斗。
function inspectPoint(ev){
 const point=gridPoint(ev);
 if(!options.badges||enemies[tile(s,...point)])return point;
 for(const el of all('.monsterTag')){
   const r=el.getBoundingClientRect();
   if(ev.clientX>=r.left&&ev.clientX<r.right&&ev.clientY>=r.top&&ev.clientY<r.bottom){
     const at=el.dataset.at;
     return [at.charCodeAt(0)-65,Number(at.slice(1))-1];
   }
 }
 return point
}
// 触屏长按只看预报，松手时吞掉这一次点击，普通轻点仍直接行动。
map.addEventListener('pointerdown',ev=>{
 if(!ev.isPrimary)return;
 inspecting=dragged=false;hideHint();
 if(camera&&!active&&ev.button===0){
   drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,start:camera};
   map.setPointerCapture(ev.pointerId)
 }
 if(ev.pointerType==='mouse'||active||s.won)return;
 const [x,y]=inspectPoint(ev);
 if(enemies[tile(s,x,y)])peekTimer=setTimeout(()=>{
    inspecting=true;tooltip(x,y)
 },360)
});
map.addEventListener('pointermove',ev=>{
 if(drag&&drag.id===ev.pointerId){
   const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
   if(!dragged&&dx*dx+dy*dy<36)return;
   dragged=true;hideHint();
   const unit=map.getBoundingClientRect().width/13;
   pan(drag.start.x-dx/unit,drag.start.y-dy/unit);
 }else if(ev.pointerType==='mouse')tooltip(...inspectPoint(ev))
});
map.addEventListener('lostpointercapture',ev=>{if(drag?.id===ev.pointerId)drag=null});
map.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')hideHint()});
map.addEventListener('pointerup',()=>{
 clearTimeout(peekTimer);
 if(inspecting)peekEnd=setTimeout(hideHint,3100)
});
map.addEventListener('pointercancel',hideHint);
map.addEventListener('contextmenu',ev=>ev.preventDefault());
map.addEventListener('click',ev=>{
 if(inspecting||dragged){inspecting=dragged=false;return}
 if(ev.detail)aim(...gridPoint(ev))
});
// 每次输入接管当前路线。逻辑坐标先落格，动画不阻塞下一个指令。
let walkTimer=0,downToken=null;
function halt(){
 clearTimeout(walkTimer);
 downToken=null;
 if(active)saveAuto();
 active=false;motion=null;trail=[];
}
function rise(previous){
 const banner=$('#rise'),text='升至 Lv.'+s.level+'　攻 +'+(s.atk-previous.atk)+'　防 +'+(s.def-previous.def);
 banner.textContent=text;banner.hidden=false;line(text,'levelup');
 clearTimeout(riseId);riseId=setTimeout(()=>banner.hidden=true,1650);
 if(!reduced){
  banner.animate([{opacity:0,top:'5%'},{opacity:1,top:'2%',offset:.1},{top:'2%',opacity:1,offset:.8},{opacity:0,top:'1%'}],{duration:1650});
  for(const n of ['atk','def','level'])$('#'+n).animate([{color:'#fff7c1',textShadow:'0 0 14px #ffc74c',transform:'scale(1.3)'},{}],{duration:620})
 }
}
// 快速战斗和逐回合的最后一击共用日志、升级和章节检查点。
function reportAction(result,previous){
 const changed=result.kind==='stairs'||result.kind==='chapter';
 if(changed){particles=[];if(!reduced)map.animate([{opacity:.52},{opacity:1}],{duration:180})}
 if(result.kind==='chapter'){
   logs=chapterLog();checkpoint=snap();
   notify('沉钟铸城 · 击败红旗守卫，收集三枚钟印',2200)
 }else if(result.xp){
   line(names[result.code]+(result.loss?'  −'+result.loss+' 血':'  无伤')+' · 经验 +'+result.xp,result.loss?'bad':'good');
   if(isGuard(result.code)&&!result.levels)notify('击败'+names[result.code]+' · 剩余 '+s.hp+' 血',1100);
   if(result.levels)rise(previous)
 }else if(changed){
   line('进入'+labels[s.f]);
   if(!gateCells[s.f].some(({x,y})=>tile(s,x,y)==='.'))notify(strategy[s.f],2600)
 }else line(result.message,result.loss?'bad':result.kind==='item'?'good':'');
 if(changed)$('#rise').hidden=true;
 burst(s.x,s.y,result.levels?'rise':result.kind)
}
function travel(route,d=''){
 if(!route.length)return;
 active=true;hideHint();focusAt=null;$('#toast').hidden=true;
 history.push(snap());if(history.length>140)history.shift();
 const walking=!!d, speed=walking?92:reduced?0:route.length>5?46:59;
 let firstStep=true;
 function tick(){
  if(walking&&downToken===null)return;
  const {x,y}=route.shift();
  const previous={x:s.x,y:s.y,atk:s.atk,def:s.def,f:s.f,time:performance.now(),ms:speed};
  const result=step(s,x,y,options.rounds);
  if(!result.ok){halt();notify(result.message);update();return}
  facing=x>previous.x?'right':x<previous.x?'left':y>previous.y?'down':'up';
  foot=foot===1?2:1;
  if(result.kind==='graduate'){leavePractice();return}
  if(result.turn){showRound(result.turn,false,result,previous);return}
  const changed=result.kind==='stairs'||result.kind==='chapter';
  motion=changed||!speed||reduced?null:previous;
  if(result.kind!=='move')reportAction(result,previous);
  if(result.kind!=='move'||s.steps%2===0)fx(result.levels?'rise':changed?'stairs':result.kind);
  if(walking&&options.glide&&(result.kind==='move'||s.f>=0&&result.kind==='item')){
    const [dx,dy]=dirs[d],nx=s.x+dx,ny=s.y+dy,next=tile(s,nx,ny);
    if(next==='.'||Tower.item(s,next))route.push({x:nx,y:ny})
  }
  if(firstStep&&walking&&route.length&&motion)motion.ms=130;
  trail=walking?[]:route;
  if(!route.length||changed||s.won){
    active=false;trail=[];saveAuto();
  }
  update();
  if(!active){
    if(s.f===-1&&result.code==='r')compareGem();
    if(s.won)victory();
    return;
  }
  // 首格在按下时立即结算，后续格只在持续按住时触发。
  if(!speed){tick();return}
  walkTimer=setTimeout(tick,walking&&firstStep?130:speed);
  firstStep=false;
 }
 tick()
}
function direction(d,token){
 if(modal.open)return;
 halt();
 if(s.won){victory();return}
 downToken=token;
 const [dx,dy]=dirs[d];
 aim(s.x+dx,s.y+dy,d)
}
function release(token){
 // 改向后旧按键的松开事件不能中断新方向，亦不影响点地图寻路。
 if(downToken===token)halt()
}
window.addEventListener('blur',halt);
window.addEventListener('pagehide',halt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
// 给出挡路的第一个事件，既不穿过它，也不代替玩家开门或战斗。
function obstacle(x,y){
 let empty={...s,cleared:Tower.rows(s.f).flatMap((r,j)=>Array.from(r,(k,i)=>s.f*169+j*13+i))};
 return path(empty,x,y)?.find(p=>tile(s,p.x,p.y)!=='.')
}
function aim(x,y,d=''){
 if(modal.open)return;
 if(!d)halt();
 hideHint();
 if(s.won){victory();return}
 const k=tile(s,x,y);if(k==='#')return;
 let route=path(s,x,y);
 if(!route){
   let gate=obstacle(x,y);
   if(gate){
     focusAt=gate;flashAt=performance.now();const code=tile(s,gate.x,gate.y);
     notify('请先'+(doors[code]?'打开':enemies[code]?'击败':code==='U'||code==='V'?'经过':'拾取')+names[code]);
   }else notify('请先清理通道');
   return
 }
 if(!route.length){
  if(k==='U'||k==='V')notify('走出楼梯再踩回来，即可返回');
  return
 }
 // 出发前先判断能否结算，避免无钥匙或必败时走到半路。
 if(k==='final'&&s.seals<3){notify('需集齐潮印、炉印和矿印，还缺 '+(3-s.seals)+' 印');return}
 if(doors[k]&&!s[doors[k][0]]){notify('需要一把'+doors[k][1]+'钥匙');return}
 if(enemies[k]){
   const cost=damage(s,k);
   if(!isFinite(cost)){notify('无法破防，还需 '+critical(s,k)+' 点攻击');return}
   if(cost>=s.hp){notify('预计损血 '+cost+'，生命不足');return}
 }
 travel(route,d)
}
function undo(){
 if(modal.open)return;
 halt();
 if(!history.length){notify('没有可撤销的操作');return}
 restore(history.pop());saveAuto();update();fx('ui');notify('已撤销上一次操作',900)
}
function beginPractice(){
 halt();
 if(s.f!==-1)returnTo=payload();
 restore({s:Tower.practice(),logs:practiceLog(),facing:'right'});
 history=[];checkpoint=null;update();saveAuto();
}
function leavePractice(){
 halt();
 const back=returnTo;
 returnTo=null;
 if(!back||!resume(back)){
   restore({s:initial(),logs:freshLog(),facing:'up'});history=[];checkpoint=null
 }
 update();saveAuto();fx('stairs');
 if(s.duel)showRound(s.duel,true);
 else if(s.won)victory();
 else notify(back?'已回到原进度':options.rounds?'进入一楼，已开启全塔逐回合。':'进入一楼，战斗将直接结算。',2100)
}
$('#skipTutorial').onclick=leavePractice;

function retreat(){
 if(!s.duel)return;
 modal.close();
 if(history.length)undo();
 else{
   s.hp=s.duel.start;delete s.duel;
   update();saveAuto()
 }
}
function showRound(turn,silent=false,result=null,previous=s){
 halt();
 const e=enemies[turn.code],remaining=turn.enemyHp,practice=previous.f===-1;
 // 升级在击杀后结算，战斗面板始终使用出手前的攻防。
 const {atk,def}=previous,hit=atk-e.def,retaliation=Math.max(0,e.atk-def);
 const total=Math.ceil(e.hp/hit),lost=turn.start-s.hp,last=!remaining,attacked=e.first||!last;
 if(!silent)fx(result.levels?'rise':result.kind==='win'?'win':'fight');
 if(last)reportAction(result,previous);
 update();saveAuto();
 const fighter=(icon,name,hp,initialHp,atk,def,previousHp)=>
  '<div class="combatant">'+emblem(icon)+'<strong>'+name+'</strong>'+
  '<div class="duelHp">生命 <b>'+hp+'</b> / '+initialHp+'</div>'+
  '<div class="duelTrack"><i style="width:'+(hp/initialHp*100)+'%;--before:'+(previousHp/initialHp*100)+'%"></i></div>'+
  '<div class="duelStats">攻 '+atk+'　防 '+def+'</div></div>';
 let summary;
 if(practice){
   summary=last?(turn.code==='B'?'防御达到 10，挨了两次反击也没有掉血。':atk===10?
     '你打了 4 次，石卫只还击 3 次。下一步去喝血瓶。':'红宝石省 10 血，蓝宝石再省 4 血。比第一战少掉 14 血。'):
     turn.code==='B'?'守晶兽的攻击等于你的防御，反击伤害为 0。':atk===10?
     '你先出手。石卫活着才会反击，击败它的那一轮不会掉血。':
     '红宝石让每击伤害从 6 变成 8。石卫只剩 2 次反击机会。';
 }else if(last){
   summary=result.message+'。'+(e.first?'先攻敌人在最后一轮也会出手。':'');
 }else{
   summary=(e.first?'敌人先攻，每轮先射一箭。':'勇士先攻，击杀时敌人无法反击。')+
    '预计还需 '+(total-turn.number)+' 击，共损血 '+damage(previous,turn.code)+'。';
 }
 const heroRow='<div class="heroHit"><b>勇士攻击</b><span>'+atk+' 攻 − '+e.def+' 防</span><strong>敌方 −'+hit+'</strong></div>';
 const enemyRow='<div class="enemyHit"><b>'+(e.first?'敌方先攻':last?'敌方倒下':'敌方反击')+'</b><span>'+
  (attacked?e.atk+' 攻 − '+def+' 防':'无法反击')+'</span><strong>'+
  (!attacked?'—':retaliation?'勇士 −'+retaliation:'勇士无伤')+'</strong></div>';
 dialog(practice?'第 0 层 · 战斗演练':'第 '+(previous.f+1)+' 层 · '+e.name,
  '<div id="duel" data-round="'+turn.number+'" data-first="'+e.first+'" data-counter="'+(!attacked?'none':retaliation?'hit':'block')+'"><div class="roundTitle" aria-live="polite"><strong>第 '+turn.number+' / '+total+' 回合</strong>'+
  '<span>'+(last?'胜利 · ':'')+'累计损血 '+lost+'</span></div>'+
  '<div class="versus">'+fighter('P','勇士',s.hp,turn.start,atk,def,s.hp+(attacked?retaliation:0))+'<span>VS</span>'+
  fighter(turn.code,e.name,remaining,e.hp,e.atk,e.def,e.hp-(turn.number-1)*hit)+'</div>'+
  '<div class="strikes">'+(e.first?enemyRow+heroRow:heroRow+enemyRow)+'</div>'+
  '<p class="roundTip">'+summary+'</p></div>'+
  '<div class="choices">'+(last?'':'<button id="retreat">退回战前</button>')+
  (practice||last?'':'<button id="finishFight">本场速战</button>')+
  '<button id="nextRound" class="primary">'+(last?(s.won?'查看评分':'继续前进'):'下一回合')+'</button></div>');
 function advance(fast){
  if(last){
    modal.close();
    if(s.won)victory();else map.focus({preventScroll:true});
    return
  }
  const before={atk:s.atk,def:s.def,f:s.f};
  let ev;
  do{ev=step(s,turn.x,turn.y,true)}while(fast&&ev.kind==='round');
  if(ev.turn)showRound(ev.turn,false,ev,before)
 }
 if(!last)$('#retreat').onclick=retreat;
 if($('#finishFight'))$('#finishFight').onclick=()=>advance(true);
 $('#nextRound').onclick=()=>advance(false)
}
function reset(){
 if(s.f===-1){
  confirmAction('重练第 0 层','<p>回到练习场入口，重新学习拾取、开门和战斗。正篇进度会保留。</p>','重新练习',beginPractice);
  return
 }
 if(s.f>=3&&checkpoint){
  dialog('重新开始','<p>可以保留教程的通关属性，从第四层入口重新规划，也可以从一楼重玩。手动存档会保留。</p>',
   [['取消'],['从一楼开始',()=>{restore({s:initial(),logs:freshLog()});history=[];checkpoint=null;update();saveAuto()}],
   ['重试第四层',()=>{restore(checkpoint);history=[];update();saveAuto()},true]],true);
  return
 }
 confirmAction('重新开始','<p>从一楼入口重新出发？当前自动进度会被替换，手动存档仍然保留。</p>','重新开始',()=>{
 restore({s:initial(),logs:freshLog()});history=[];checkpoint=null;update();saveAuto()
 })
}
function dialog(title,body,buttons=[],wide=false){
 halt();
 hideHint();$('#toast').hidden=true;
 $('#dialogTitle').textContent=title;content.innerHTML=body;
 $('#close').hidden=!!s.duel;
 paintIcons();
 modal.classList.toggle('wide',wide);
 if(buttons.length){
  let bar=document.createElement('div');bar.className='choices';
  for(let [name,action,primary] of buttons){
   let b=document.createElement('button');b.textContent=name;
   if(primary)b.className='primary';
   b.onclick=()=>{modal.close();if(action)action()};bar.appendChild(b)
  }
  content.appendChild(bar)
 }
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;(content.querySelector('.primary')||$('#close')).focus({preventScroll:true})
}
function confirmAction(title,body,label,proceed){
 dialog(title,body,[['取消'],[label,proceed,true]])
}
function floorGuide(f){
  if(f===-1)return '<div class="guide">先打石卫，再拿红、蓝宝石。回来看损血和反击次数有什么变化。</div>';
  const remain=new Map();
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){
    const k=tile(s,x,y,f);
    remain.set(k,(remain.get(k)||0)+1)
  }
  const count=k=>remain.get(k)||0;
  const stats=[['K','D','黄'],['i_b','blueDoor','蓝'],['i_r','redDoor','红']].map(([keyCode,doorCode,label])=>{
    const left=count(keyCode)+(keyCode==='K'?count('i_y'):0);
    return '<span title="'+label+'钥匙 '+left+'，'+label+'门 '+count(doorCode)+'">'+emblem(keyCode)+left+' / '+count(doorCode)+'</span>'
  }).join('');
  const hint=f===5?'<div class="forkGuide"><span>'+emblem('i_S10')+' 西北水银井 · 攻 +3</span><span>'+emblem('i_H10')+' 东侧断流槽 · 防 +2</span></div>排水井有两把蓝钥匙。七楼矿印旁还有红钥匙。':'';
  return '<div class="guide">'+strategy[f]+hint+(f===2?'':'<div class="roomKeys">本层余钥 / 余门 '+stats+'</div>')+'</div>'
}
const twoGains='两档临界都从当前攻击算起。比如石卫在你有 10 攻时显示 +2/+6，加 2 攻打 3 轮，加 6 攻打 2 轮。若加 1 攻就能跳过多轮，第二个数接着算下一档。';
function book(f=s.f){
 const group=new Map();
 for(let y=0;y<13;y++)for(let x=0;x<13;x++){
   const k=Tower.rows(f)[y][x];if(!enemies[k])continue;
   if(!group.has(k))group.set(k,0);
   if(tile(s,x,y,f)!=='.')group.set(k,group.get(k)+1)
 }
 let rows='';
 const next=Tower.thresholds[s.level];
 const order=k=>isGuard(k,f)||k==='m_q'?0:1;
 for(const [k,n] of [...group].sort(([a],[b])=>order(a)-order(b))){
   const e=Tower.enemy(s,k),gone=!n,p=forecast(k);
   const color=gone?'gone':p.tone==='fatal'?'red':'green';
   rows+='<div class="foeRow"><span class="foeName '+(gone?'gone':order(k)?'':'accent')+'">'+emblem(k)+e.name+(n>1?' <small>×'+n+'</small>':'')+'</span><span data-stat="血">'+e.hp+'</span><span data-stat="攻">'+e.atk+'</span><span data-stat="防">'+e.def+'</span><b class="'+color+'" data-stat="损血">'+(gone?'已清':p.loss)+'</b><b class="bookGains" data-stat="临界" title="'+p.desc+'">'+(gone?'—':p.threshold)+'</b><b class="counter" data-stat="反击">'+(gone?'—':p.count)+'</b>';
   if(e.trait){
    const preview=!gone&&e.xp&&s.xp+e.xp>=next&&s.f>=3&&damage(s,k)<s.hp;
   rows+='<div class="trait"><span class="'+(e.first?'red':'')+'">'+e.trait+'</span>'+
      (e.xp?'<span class="gain">'+(preview?'击败可升级　':'')+'经验 +'+e.xp+'</span>':'')+'</div>'
   }
   rows+='</div>';
 }
 const tabs=labels.map((v,i)=>'<button data-level="'+i+'" title="'+v+'" class="'+(i===f?'primary':'')+'">'+(i+1)+'F</button>').join('');
 dialog('怪物图鉴',(f===-1?'':'<div class="floortabs">'+tabs+'</div>')+'<h3 class="areaTitle">'+floorTitle(f)+'<small>攻 '+s.atk+'　防 '+s.def+'</small></h3>'+
 floorGuide(f)+'<div class="enemies '+(f>=3?'detailed':'')+'"><small>怪物</small><small>生命</small><small>攻</small><small>防</small><small>损血</small><small>临界</small><small>反击</small>'+rows+'</div>'+
 ([...group.keys()].some(k=>enemies[k].first)?'<p><b class="red">先</b>　弓手在你出手前射一箭，已计入反击次数和损血。</p>':'')+
 '<p class="muted">'+twoGains+' 损血为 ∞ 时第一档是破防。蓝字是敌人的出手次数，每击有伤害时，加 1 防省下等量的血。</p>',
 [[options.badges?'隐藏怪物角标':'显示怪物角标',()=>toggle('badges')],['返回地图',null,true]],true);
 all('[data-level]').forEach(btn=>btn.onclick=()=>book(+btn.dataset.level))
}
function saves(){
 if(!canSave){notify('本地存储不可用');return}
 dialog('存档管理','<p class="muted">每次行动后自动保存。以下三个手动存档可单独保留，保存在此浏览器中。</p>',[],true)
 for(let n=1;n<=3;n++){
  const k='slot'+n,v=fetchData(k),filled=upgrade(v);
  let block=document.createElement('div');block.className='save';
  let info=filled?(oldSix(v)?'旧版 · 回到六楼入口':oldChapter(v)?'旧版 · 回到四楼入口':(filled.s.f+1)+'F · '+(filled.s.f>=3?'Lv.'+filled.s.level:filled.s.steps+' 步')+' · 生命 '+filled.s.hp):'空存档';
  block.innerHTML='<div>存档 '+n+' <small>'+info+'</small></div><button>保存</button><button>读取</button>';
  let [put,get]=block.querySelectorAll('button');get.disabled=!filled;
  put.onclick=()=>{
   const store=()=>{if(write(k,payload())){saves();fx('item')}};
   if(filled)confirmAction('覆盖存档','<p>将当前进度写入存档 '+n+'？原记录会被替换。</p>','确认覆盖',store);
   else store()
  };
  get.onclick=()=>confirmAction('读取存档','<p>返回存档 '+n+' 的进度？当前自动进度会被替换。</p>','读取',()=>{
    if(!resume(v))return notify('存档损坏');
    update();saveAuto();notify(oldSix(v)?sixthNotice:oldChapter(v)?migratedNotice:'已读取存档 '+n);if(s.duel)showRound(s.duel,true);else if(s.won)victory()
  });
  content.append(block)
 }
}
function help(){
 dialog('玩法说明','<div class="lessonLink"><b>第 0 层 · 启程练习场</b><button id="replayTutorial">'+(s.f===-1?'重新练习':'重温教学')+'</button></div>'+
 '<p>第 0 层固定逐回合战斗，练习结束回到原进度。正篇默认快战，点顶部「逐回合」可在全塔观看战斗。「本场速战」只跳过当前战斗的剩余回合。</p>'+
 '<div class="lessonLink"><b>白字 +2/+6 怎么读</b><button id="reviewGem">看宝石对比</button></div>'+
 '<p>击败三楼领主，继承余血和攻防进入沉钟铸城。同章楼梯可往返。进入四楼后可点「重新开始」重试本章。</p>'+
 '<div class="box"><p>'+emblem('K')+' '+emblem('i_b')+' '+emblem('i_r')+' 黄、蓝、红钥匙各开同色门。全塔 14 把黄、7 把蓝、3 把红，每扇普通门都有对应的钥匙。图鉴能查看本层剩余数量。</p>'+
 '<p>'+emblem('i_st')+' '+emblem('i_sf')+' '+emblem('i_sm')+' 四、五、七楼各有一枚钟印。集齐三枚，打开八楼紫色三印门，击败铸王。</p>'+
 '<p>'+emblem('i_a1')+' '+emblem('i_a2')+' '+emblem('i_a3')+' 小、中、大宝石分别 +1、+2、+3。红加攻，蓝加防。</p>'+
 '<p>'+emblem('i_S5')+' '+emblem('i_H5')+' 潮汐剑盾 +5　'+emblem('i_S10')+' '+emblem('i_H10')+' 王室剑盾 +10</p>'+
 '<p>'+emblem('p')+' 血瓶恢复生命，道具右下角显示实际增益。装备和宝石均可叠加。</p></div>'+
 '<p><b class="accent">红旗标出守关怪。</b>五楼两井打通任一边即可上楼，另一边可留待折返。五楼两间蓝门房分别加攻和加防。六楼排水井的两把蓝钥匙能用来补拿装备或回五楼开门。</p>'+
 '<p>'+emblem('i_r')+' 炉印室的红钥匙可先开六楼水银井或断流槽。到七楼的矿印室拿到下一把，再回六楼开另一扇。</p>'+
 '<p><b class="green">四楼起，除铸王外每只怪给 1 经验。</b>先扣血再升级，每级攻防各 +2。累计经验达到 '+Tower.thresholds.slice(1).join('、')+' 时依次升至 2～'+Tower.thresholds.length+' 级。首次升级另补齐教程继承值距 15 攻、12 防的差额，保留本章所有加成。</p>'+
 '<p>数字牌的小三角指向对应怪物。白字是攻击临界，<b class="counter">蓝字是反击次数</b>，右下角是预计损血，红字表示打不过。'+twoGains+' 只剩一档就显示一个数，一击击败时留空。损血为 ∞ 时第一档是破防。</p>'+
 '<p>通常你先手。标有「先」的弓手额外射一箭。敌人每次攻击有伤害时，加 1 防能省下与反击次数相同的血。图鉴可查每种怪物的特点和经验。</p>'+
 '<p>轻按方向走一格，按住连走，松开即停。点地图自动寻路，途中可以改道。手机点「放大」后可拖动地图查看，移动时视角跟随勇士。长按怪物或用鼠标悬停可看两档反击预报。</p>'+
 '<p><b class="accent">通关评分</b>　登顶得 5000 分，每点余血加 30 分，每点经验加 20 分。步数、时间和撤销不扣分。6000 分为 A，7500 分为 S，9000 分为 SS，10000 分为 SSS，低于 6000 分为 B。</p>'+
 '<p class="muted">方向键或 WASD 移动，Esc 停止，G 连走，R 逐回合，Z 撤销，B 图鉴，V 战损，P 存档。顶部音符切换背景音乐（N），喇叭切换音效（M）。</p>',[['继续探索',null,true]],true);
 $('#reviewGem').onclick=()=>compareGem(true);
 $('#replayTutorial').onclick=()=>{modal.close();beginPractice()}
}
// 按真实行动顺序复盘。只需回放发生过的事件，存档无需保留第二份战斗日志。
function battleReport(){
 const sim=initial(),rows=[];
 let sum=0,keys=0,fights=0;
 for(const id of s.cleared){
  const f=Math.floor(id/169),x=id%13,y=Math.floor(id%169/13);
  Object.assign(sim,{f,x:x-1,y});
  const ev=step(sim,x,y);
  if(!ev.ok)return '';
  if(f<3)continue;
  if(ev.kind==='door'&&ev.code!=='final')keys++;
  const e=enemies[ev.code];
  if(!e)continue;
  sum+=ev.loss;fights++;
  if(isGuard(ev.code,f)||ev.kind==='win'){
   rows.push('<div class="passRow"><span>'+(f+1)+'F　'+e.name+'</span><b>−'+ev.loss+'</b><span>余 '+sim.hp+'</span></div>')
  }
 }
 return '<div class="resultHeader">后五层 · '+fights+' 战 · 开门 '+keys+'/21 · 总损血 '+sum+'</div>'+rows.join('')
}
function victory(){
 const v=Tower.score(s);
 if(!v)return;
 syncMusic();
 const best=Math.max(Number(fetchData('best8'))||0,s.hp);
 const last=Number(fetchData('bestScore'))||0,record=Math.max(last,v.total);
 write('best8',best);
 if(record>last)write('bestScore',record);
 const next=v.next?'距 '+v.next.rank+' 还差 '+v.next.gap+' 分':'已获最高评级';
 dialog('通关结算','<div class="scoreBanner"><div><strong id="grade">'+v.rank+'</strong><span>通关评级</span></div>'+
  '<div><div class="scoreTitle">'+emblem('bell')+' 钟声再次响起</div><div><strong id="points">'+v.total+'</strong> 分</div>'+
  '<small>'+next+'</small></div></div>'+
  '<div class="scoreStats"><div>八层登顶<b>'+v.base+'</b></div><div>余血 '+s.hp+' × 30<b>+'+v.health+'</b></div><div>经验 '+s.xp+' × 20<b>+'+v.experience+'</b></div></div>'+
  '<div class="line personal"><strong>'+(last&&v.total>last?'刷新纪录 · ':'')+'最高分 '+record+'</strong><span>最高余血 '+best+'</span></div>'+
  '<div class="finalStats">Lv.'+s.level+'　攻击 '+s.atk+'　防御 '+s.def+'　'+s.steps+' 步</div>'+
  '<details class="review"><summary>查看守关战损</summary>'+battleReport()+'</details>',
  [['查看地图'],['再来一局',reset,true]],true)
}
$('#close').onclick=()=>modal.close();
modal.addEventListener('cancel',ev=>{if(s.duel){ev.preventDefault();retreat()}else if(s.won&&$('#duel')){ev.preventDefault();victory()}});
modal.addEventListener('close',()=>{if(s.won&&$('#duel')&&!modal.open)victory()});
modal.addEventListener('keydown',ev=>{if(ev.repeat&&s.duel)ev.preventDefault()});
modal.addEventListener('click',ev=>{if(ev.target===modal&&!s.duel){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close()}});
const commands={book,saves,undo,reset,help,glide:()=>toggle('glide'),showLoss:()=>toggle('badges'),sound:()=>toggle('audio'),music:()=>toggle('music'),roundMode:()=>toggle('rounds'),zoom:()=>toggle('zoom')};
for(let [id,fun] of Object.entries(commands))$('#'+id).onclick=()=>{
 if(!['sound','music','showLoss'].includes(id)){halt();fx('ui')}
 fun()
};
const arrows={arrowup:'up',arrowleft:'left',arrowdown:'down',arrowright:'right',w:'up',a:'left',s:'down',d:'right'};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||modal.open)return;
 const k=e.key.toLowerCase();
 if(arrows[k]){e.preventDefault();if(!e.repeat)direction(arrows[k],e.code||k);return}
 if(k==='escape'||k===' '&&active){e.preventDefault();halt();return}
 if(e.repeat)return;
 let cmd={b:'book',z:'undo',p:'saves',m:'sound',n:'music',v:'showLoss',h:'help',g:'glide',r:'roundMode'}[k];
 if(cmd){e.preventDefault();$('#'+cmd).click()}
});
window.addEventListener('keyup',e=>release(e.code||e.key.toLowerCase()),true);
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(event,e=>release(e.pointerId),true);
}
for(let b of all('.pad button')){
 b.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);direction(b.dataset.dir,e.pointerId)
 });
 b.addEventListener('contextmenu',e=>e.preventDefault());
 b.addEventListener('click',e=>{if(!e.detail){direction(b.dataset.dir,'virtual');release('virtual')}});
}
if(!loaded)facing='right';
if(location.hash==='#0F'){
 if(loaded&&s.f!==-1)beginPractice();
 try{window.history.replaceState(null,'',location.pathname+location.search)}catch{}
}
paintIcons();update();
Promise.all(images.map(im=>im.decode())).then(()=>{
 requestAnimationFrame(draw);if(s.won)victory();
 if(s.duel)showRound(s.duel,true);
 if(!old||loaded)saveAuto();
 if(loaded&&old.s.f===2&&old.s.won)notify('已继承三楼通关进度，欢迎来到沉钟铸城',2600)
 if(loaded&&oldSix(old))notify(sixthNotice,3800)
 if(loaded&&oldChapter(old))notify(migratedNotice,3800)
}).catch(()=>notify('地图资源加载失败，请检查 assets 目录后刷新。',60000));
})();
