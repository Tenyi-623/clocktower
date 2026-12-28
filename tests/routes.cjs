'use strict';
const assert = require('node:assert/strict');
const t = require('../engine.js');
const phases = [
  [0,"先开东门","G11 G9 K9","K9 G9 G7 E7 E4",17,236],
  [1,"穿过军械库","E4 F4 F7 G7 G11","",9,224],
  [2,"取蓝后下楼","G11 G10","G10 G11",2,224],
  [1,"下到一楼","G11 G7 F7 F4 E4","",9,224],
  [0,"回收大红宝石","E4 E7 I7 I4","I4 I7 E7 E4",20,217],
  [1,"取第二把钥匙","E4 K4","K4 E4",12,192],
  [0,"再开西门","E4 E7 F7 F9 C9","C9 F9 F7 E7 E4",18,192],
  [1,"取大蓝宝石上楼","E4 F4 F8 C8 C10","C10 C8 G8 G11",19,152],
  [2,"走左廊决战","G11 G10 D10 D9 C9 C5 D5 D4 G4 G3","",16,22]
];
const coord = (name) => [name.charCodeAt(0) - 65, Number(name.slice(1)) - 1];
const go = (s, name) => t.step(s, ...coord(name));
const via = (s, name) => t.path(s, ...coord(name));
const routes = require('./clicks.json');

// 练习场永远是一条单线。每一回合均可读档，最后一步回到干净的一楼。
{
  const game=t.practice(), map=t.rows(-1), cells=[];
  map.forEach((row,y)=>row.forEach((k,x)=>{
    if(k==='#')return;
    const degree=[[0,1],[1,0],[-1,0],[0,-1]]
      .filter(([dx,dy])=>map[y+dy][x+dx]!=='#').length;
    assert.equal(degree,k==='P'||k==='U'?1:2);
    cells.push([x,y]);
  }));
  assert.equal(cells.length,36);
  assert.equal(t.path(game,6,10),null,'key must be collected before the door');
  const rounds=[],trail=[game.y*13+game.x];
  let entering;
  for(const {x,y,code} of t.lesson){
    assert.equal(t.tile(game,x,y),code);
    const route=t.path(game,x,y);
    assert.ok(route?.length);
    for(const p of route){
      trail.push(p.y*13+p.x);
      const start=structuredClone(game), k=t.tile(game,p.x,p.y);
      if(k==='U')entering=start;
      let n=0;
      do{
        const ev=t.step(game,p.x,p.y);
        assert.ok(ev.ok);
        assert.ok(t.valid(game));
        assert.deepEqual(t.migrate(JSON.parse(JSON.stringify(game))),game);
        if(ev.turn){
          assert.equal(ev.turn.number,++n);
          assert.equal(ev.turn.enemyHp,Math.max(0,t.enemies[k].hp-n*(game.atk-t.enemies[k].def)));
          if(game.duel){
            assert.equal(game.duel,ev.turn);
            assert.deepEqual([game.x,game.y,game.steps],[start.x,start.y,start.steps]);
            assert.equal(t.tile(game,p.x,p.y),k);
            assert.equal(t.valid({...game,hp:game.hp+1}),false);
            assert.equal(t.valid({...game,duel:{...game.duel,enemyHp:1}}),false);
            assert.equal(t.migrate({...game,duel:{...game.duel,number:0}}),null);
            assert.equal(t.migrate({...game,duel:{...game.duel,code:'X'}}),null);
            assert.equal(t.step(game,game.x,game.y).ok,false);
          }else{
            assert.equal(ev.loss,0);
            assert.equal(start.hp-game.hp,t.damage(start,k));
            assert.equal(n,t.counters(start,k)+1);
            rounds.push([n,start.hp-game.hp]);
          }
        }
      }while(game.duel);
    }
  }
  assert.equal(new Set(trail).size,36);
  assert.deepEqual(rounds,[[4,30],[3,16],[3,0]]);
  assert.deepEqual([entering.steps,entering.hp,entering.atk,entering.def],[34,244,17,10]);
  assert.deepEqual(game,t.initial());
  assert.equal(t.valid({...game,duel:{}}),false);
  console.log('PASS: 0F single corridor, 10 individual rounds, saves, clean 1F entry.');
}

assert.equal(t.maps.length, 8);
assert.equal(t.floors.length, 8);
assert.equal(t.initial().version,5);
assert.equal(globalThis.Tower, t);
for (const rows of t.maps) {
  assert.equal(rows.length, 13);
  for (const row of rows) {
    assert.equal(row.length, 13);
    for (const k of row) assert.ok(t.names[k]);
  }
}

const fast = [
  [0, '双红宝石', 'G11 G9 C9', 'C9 F9 F7 I7 I4 I7 E7 E4', 27, 215],
  [1, '直上三楼', 'E4 F4 F7 G7 G11', '', 9, 203],
  [2, '刺客', 'G11 G10 J10 J9 K9 K5 J5 J4 G4 G3', '', 16, 6]
];

function verifyRoute(route, checkpoints, end, expectedLosses) {
  const s = t.initial(), losses = [];
  for (const [f, title, first, last, steps, hp] of route) {
    const start = s.steps;
    assert.equal(s.f, f, title);
    const pts = (first + ' ' + last).trim().split(' ');
    assert.deepEqual([s.x, s.y], coord(pts.shift()));
    for (const name of pts) {
      const [x, y] = coord(name);
      assert.ok(x === s.x || y === s.y, name);
      while (s.x !== x || s.y !== y) {
        assert.equal(s.f, f, 'premature stair transition');
        const nextX = s.x + Math.sign(x - s.x), nextY = s.y + Math.sign(y - s.y);
        const resp = t.step(s, nextX, nextY);
        assert.equal(resp.ok, true, JSON.stringify({title, resp, s}));
        if (resp.loss) losses.push(resp.loss);
        assert.ok(t.valid(JSON.parse(JSON.stringify(s))), 'invalid save at ' + s.steps);
        if (s.f !== f) {
          assert.deepEqual([nextX, nextY], [x, y], 'premature warp');
          break;
        }
      }
    }
    assert.equal(s.hp, hp, title);
    assert.equal(s.steps - start, steps, title);
  }
  assert.deepEqual(losses, expectedLosses);
  assert.deepEqual([s.steps, s.hp, s.atk, s.def, s.keys, s.won], end);
  assert.deepEqual([s.f, s.x, s.y, s.baseAtk, s.baseDef], [3,6,10,s.atk,s.def]);
  const snapshot = structuredClone(s);
  assert.equal(go(s, 'G4').ok, false);
  assert.deepEqual(s, snapshot);
  // Run it again using only destination taps for every distinct event and stair.
  const viaTaps = t.initial();
  for (const name of checkpoints.split(' ')) {
    const p = via(viaTaps, name);
    assert.ok(p?.length, name);
    for (let i = 0; i < p.length; i++) {
      const {x,y} = p[i];
      if (i < p.length - 1) assert.equal(t.tile(viaTaps,x,y), '.');
      assert.ok(t.step(viaTaps,x,y).ok);
    }
  }
  assert.deepEqual(viaTaps, s);
  console.log('Walk and tap results:', JSON.stringify(end));
  return s;
}
const entrance = verifyRoute(phases,
  'G10 I9 K9 E6 E4 G9 G11 G10 G11 E4 I6 I4 E4 I4 K4 E4 E9 C9 E4 E8 C10 G11 C7 G3',
  [122,22,15,12,0,false], [24,12,7,25,40,20,110]);
const lowDef = verifyRoute(fast, 'G10 E9 C9 I6 I4 E6 E4 G9 G11 G10 K7 G3',
  [52,6,15,7,0,false], [25,20,12,32,165]);

// No unplanned interactions, bypasses or bounds violations.
const s = t.initial();
assert.deepEqual(via(s,'G11'), []);
assert.equal(t.tile(s,6,10), '.');
assert.equal(t.tile(s,6,9,2), 'b');
assert.equal(t.tile(s,-1,0), '#');
assert.equal(via(s,'G9'), null);
assert.equal(via(s,'G10').length, 1);
assert.equal(t.path(s, -1, 4), null);
assert.equal(t.path(s, 7.5, 5), null);
assert.equal(go(s,'G10').kind, 'item');
assert.equal(s.keys,1);
for (const [f, source, pairs] of [
  [0, 'G10', [['I9','K9'],['E9','C9'],['E6','E4'],['I6','I4']]],
  [1, 'E4', [['I4','K4'],['E8','C10'],['I8','K8'],['G9','G11']]],
  [2, 'G11', [['C7','G3'],['K7','G3']]]
]) {
  const [x,y] = coord(source);
  const branch = {...s,f,x,y};
  for (const [guard, treasure] of pairs) {
    assert.ok(via(branch,guard)?.length, guard);
    assert.equal(via(branch,treasure), null, treasure);
    const [gx,gy] = coord(guard);
    const removed = {...branch,cleared: branch.cleared.concat(f*169+gy*13+gx)};
    assert.ok(via(removed,treasure)?.length, treasure);
    if (f !== 2) for (const [other,target] of pairs) {
      if (other !== guard) assert.equal(via(removed,target), null, target);
    }
  }
}

function refusal(state, dest) {
  const snap = structuredClone(state);
  assert.equal(go(state,dest).kind,'blocked');
  assert.deepEqual(state,snap);
}
refusal(t.initial(),'F10'); // Diagonal
refusal(t.initial(),'G9');
refusal({...s,x:5,y:8,keys:0},'E9');
refusal({...s,x:4,y:6,hp:30},'E6'); // Exact lethal
refusal({...s,x:4,y:6,atk:4},'E6');
refusal({...s,x:6,y:9},'F10');
assert.equal(t.damage({...s, atk:4},'T'),Infinity);
assert.equal(t.damage({...s, atk:28},'T'),0);
assert.equal(t.damage({...s, def:15},'T'),0);
// Compare the closed-form threshold against successive one-point increases.
for (const k of [...Object.keys(t.names), 'unknown', 'constructor', null]) {
  if (!Object.hasOwn(t.enemies, k)) assert.equal(t.critical(s,k), 0);
}
assert.equal(t.critical({atk:2}, 'T'), 3);
assert.equal(t.critical({atk:4}, 'T'), 1);
assert.equal(t.critical({atk:10,def:15}, 'T'), 2); // Fewer rounds, even when already unharmed.
assert.equal(t.critical({atk:28}, 'T'), 0);
assert.deepEqual(t.criticals({atk:10}, 'T'), [2,6]);
assert.deepEqual(t.criticals({atk:4}, 'T'), [1,2]); // Pierce, then improve.
assert.deepEqual(t.criticals({atk:16}, 'T'), [12]);
assert.deepEqual(t.criticals({atk:28}, 'T'), []);
assert.deepEqual(t.criticals({atk:8}, 'm_e'), [1,2]); // One point can skip multiple rounds.
assert.equal(t.score(t.initial()),null);
for(const [hp,xp,expected,rank,gap] of [
  [1,33,5690,'B',310],[10,35,6000,'A',1500],[60,35,7500,'S',1500],
  [110,35,9000,'SS',1000],[157,34,10390,'SSS',0]
]){
  const state={won:true,hp,xp};
  const result=t.score(state);
  assert.deepEqual([result.total,result.rank,result.next?.gap||0],[expected,rank,gap]);
  assert.deepEqual(t.score({...state,steps:100000}),result);
}
let comparisons = 0;
for (const [k, enemy] of Object.entries(t.enemies)) {
  function rounds(atk) {
    if (atk <= enemy.def) return Infinity;
    return Math.ceil(enemy.hp / (atk - enemy.def));
  }
  for (let atk = 0; atk <= 200; atk++) {
    const current = rounds(atk);
    let extra = 0;
    if (current !== 1) {
      do { extra++; } while (rounds(atk + extra) >= current);
    }
    assert.equal(t.critical({atk}, k), extra, k + ' at ATK ' + atk);
    const expected=[];
    let previous=current;
    for(let plus=1;previous>1&&expected.length<2;plus++){
      const now=rounds(atk+plus);
      if(now<previous){expected.push(plus);previous=now}
    }
    assert.deepEqual(t.criticals({atk},k),expected,k+' next two at ATK '+atk);
    comparisons++;
  }
}
console.log('Critical thresholds compared:', comparisons);
assert.equal(t.potionHeal,30);
const potion = t.initial();
for (const dest of ['G10','E6','E4','I8','J8']) {
  for (const {x,y} of via(potion,dest)) assert.ok(t.step(potion,x,y).ok);
}
const before = structuredClone(potion);
assert.equal(t.tile(before,...coord('K8')), 'p');
const pickup = go(potion,'K8');
assert.equal(pickup.kind,'item');
assert.equal(pickup.message,'获得血瓶，生命 +'+t.potionHeal);
assert.equal(potion.hp,before.hp+t.potionHeal);
assert.equal(t.tile(potion,...coord('K8')), '.');
assert.equal(t.valid(potion),true);
go(potion,'J8');
assert.equal(go(potion,'K8').kind,'move');
assert.equal(potion.hp,before.hp+t.potionHeal);
assert.equal(t.valid(before),true);
assert.equal(t.tile(before,...coord('K8')), 'p');
const uncapped = {...before,hp:260};
go(uncapped,'K8');
assert.equal(uncapped.hp,290);
assert.equal(t.valid(t.initial()),true);
for(const sample of [null,{},[],{...s,won:true},{...s,steps:NaN},{...s,hp:9999},
   {...s,x:-1},{...s,f:8},{...s,cleared:[]},{...s,cleared:[0]},{...s,cleared:[123,123]},
   {...entrance, won:true}, {...entrance,cleared:[...entrance.cleared,100]}]) {
  assert.equal(t.valid(sample),false);
}
console.log('Pass: maps, route damage, gates, path safety, stairs, pickups and save corruption.');

// Genuine three-floor save from before the extension. A finished game becomes
// the first visit to 4F. An unfinished game must resume in place.
const legacy = {
  f:2, x:6, y:2, hp:22, atk:15, def:12, keys:0, steps:122, won:true,
  cleared:[123,112,114,69,279,461,73,47,216,218,108,106,264,288,418,370]
};
const legacyBackup = structuredClone(legacy);
const converted = t.migrate(legacy);
assert.deepEqual(legacy,legacyBackup);
assert.deepEqual(converted,entrance);
assert.ok(t.valid(converted));
const oldFirstKey = {
  f:0,x:6,y:9,hp:260,atk:10,def:5,keys:1,steps:1,cleared:[123],won:false
};
assert.deepEqual(t.migrate(oldFirstKey),s);
assert.equal(t.migrate({...legacy,hp:999}),null);

const lowAtk=t.migrate({
  ...legacy, hp:3, atk:13, steps:96,
  cleared:[123,112,114,73,47,69,279,461,264,288,216,218,268,270,418,370]
});
function walkTo(game,at){
  const path=via(game,at);
  assert.ok(path?.length,'unreachable '+at);
  let resp;
  for(const {x,y} of path){
    resp=t.step(game,x,y);
    assert.ok(resp.ok,at+' '+resp.message);
    assert.ok(t.valid(game));
  }
  return resp;
}

// The third tutorial key lies behind the 2F armoury guard. It may be spent
// on the remaining supply room or carried through the 3F -> 4F transition.
const hasThird=t.tile(t.initial(),...coord('C11'),1);
assert.equal(hasThird,'K');
for(const spend of [false,true]){
  const game=t.initial();
  const path='G10 I9 K9 E6 E4 G9 G11 G10 G11 E4 I6 I4 E4 I4 K4 E4 E9 C9 E4 E8 C10 C11';
  for(const at of path.split(' '))walkTo(game,at);
  assert.equal(game.keys,1);
  assert.equal(t.tile(game,...coord('C11')),'.');
  const legacyAtKey={...game,keys:0,cleared:game.cleared.slice(0,-1)};
  delete legacyAtKey.version;
  const original=structuredClone(legacyAtKey);
  assert.deepEqual(t.migrate(legacyAtKey),game);
  assert.deepEqual(legacyAtKey,original);
  assert.deepEqual(t.migrate(t.migrate(legacyAtKey)),game);
  if(spend){walkTo(game,'I8');walkTo(game,'K8')}
  for(const at of ['G11','C7','G3'])walkTo(game,at);
  assert.deepEqual([game.f,game.hp,game.atk,game.def,game.keys,game.xp],[3,spend?52:22,15,12,spend?0:1,0]);
  assert.deepEqual(t.migrate(game),game);
}

// Validate the preceding version's genuine early saves against the new rules.
const versionTwo={...legacy,f:3,x:6,y:9,steps:123,hp:102,won:false,cleared:legacy.cleared.concat(630),
  baseAtk:15,baseDef:12,blue:0,red:0,seals:0,level:1,xp:0};
const previous=structuredClone(versionTwo);
const restored=t.migrate(versionTwo);
assert.deepEqual(versionTwo,previous);
assert.ok(restored&&t.valid(restored));
assert.deepEqual(restored,{...entrance,steps:versionTwo.steps});
assert.equal(t.migrate({...versionTwo,cleared:[630]}),null);
assert.equal(t.migrate({...versionTwo,baseAtk:14}),null);
assert.equal(t.migrate({...versionTwo,cleared:versionTwo.cleared.concat(301)}),null);
assert.equal(t.migrate({...entrance,version:6}),null);
assert.deepEqual(t.migrate({...entrance,version:4}),entrance);
const priorTutorial = {...t.initial(),version:3};
assert.deepEqual(t.migrate(priorTutorial),t.initial());
assert.equal(priorTutorial.version,3);
assert.deepEqual(t.migrate({...entrance,version:3}),entrance);
const priorChapter = {...versionTwo,version:3};
assert.deepEqual(t.migrate(priorChapter),restored);
assert.equal(priorChapter.hp,102);

// Independent cumulative thresholds and pre-promotion damage oracle.
const thresholds=[0,4,9,14,20,29];
assert.deepEqual(t.thresholds,thresholds);
const levelFor=points=>thresholds.filter(min=>points>=min).length;
const gateArt={m_A5:'m_e',m_B5a:'m_f',m_B5b:'m_e',m_C5:'m_p',m_D5:'m_o'};
const firstStrike=code=>code==='m_e'||gateArt[code]==='m_e';
const chapterXP=code=>/^m_/.test(code)&&code!=='m_q'?1:0;
const stats=game=>[game.atk,game.def,game.level,game.xp];
for(const [key,e] of Object.entries(t.enemies)){
  assert.equal(e.xp,chapterXP(key),key+' XP');
  assert.equal(e.first,firstStrike(key),key+' initiative');
  assert.equal(!!e.gate,Object.hasOwn(gateArt,key),key+' gate flag');
  if(gateArt[key])assert.equal(e.art,gateArt[key],key+' artwork');
  const oneShot={atk:e.hp+e.def,def:0};
  assert.equal(t.counters(oneShot,key),Number(firstStrike(key)),key+' single strike');
  assert.equal(t.damage(oneShot,key),firstStrike(key)?e.atk:0,key+' opening hit');
  assert.equal(t.counters({atk:e.def},key),Infinity,key+' no penetration');
  assert.equal(t.damage({atk:e.def,def:e.atk},key),Infinity,key+' stalemate');
  assert.equal(t.critical(oneShot,key),0,key+' no further breakpoint');
}
for(const code of Object.keys(gateArt))assert.ok(t.enemies[code],code);

// Check compensation using two legal tutorial endings with different deficits.
// Both runs equip items and gems before promotion, which must be preserved.
for(const g of [lowDef,lowAtk]){
  assert.ok(g&&t.valid(g));
  assert.deepEqual([g.level,g.xp],[1,0]);
  const route='G10 G9 F9 H9 G6 I9 K10 K11 L11 K12 F7 E7 D7 C7 E9 C10 C11 B11 C12 I5';
  let raised=0;
  for(const at of route.split(' ')){
    const before=structuredClone(g);
    const code=t.tile(before,...coord(at));
    const resp=walkTo(g,at);
    if(resp.kind!=='fight')continue;
    assert.equal(resp.loss,combat(code,before).loss,at+' battle before upgrade');
    assert.equal(g.hp,before.hp-resp.loss);
    assert.equal(g.xp,before.xp+1);
    const promoted=Number(g.xp===thresholds[1]);
    assert.equal(resp.levels,promoted);
    if(promoted)raised++;
    assert.deepEqual(stats(g),[
      before.atk+promoted*(2+15-before.baseAtk),
      before.def+promoted*(2+12-before.baseDef),
      levelFor(g.xp),g.xp
    ],at+' first promotion');
  }
  assert.equal(raised,1);
  assert.deepEqual(stats(g),[23,20,2,4]);
}

// Every colour has the same number of physical keys and doors. The last
// gate checks three independent seals and never consumes a coloured key.
function counts(floors,codes){
  const ids=floors.flatMap(rows=>rows.flatMap(row=>[...row]));
  return codes.map(c=>ids.filter(v=>v===c).length);
}
const second=t.maps.slice(3);
assert.deepEqual(counts(t.maps.slice(0,3),['K','D']),[3,3]);
assert.deepEqual(counts(second,['D','blueDoor','redDoor']),[11,7,3]);
assert.deepEqual(counts(second,['i_y','i_b','i_r']),[11,7,3]);
assert.deepEqual(counts(second,['i_st','i_sf','i_sm','final']),[1,1,1,1]);
assert.equal(second.flat(2).filter(code=>Object.hasOwn(t.enemies,code)).length,36);
// A separate round-by-round oracle checks all combats, including the turn
// that earns a promotion. Loot and gate effects are read from tile codes.
function combat(code,game) {
  const foe=t.enemy(game,code);
  const damage=game.atk-foe.def;
  assert.ok(damage>0,'unbreakable '+code);
  let hp=foe.hp,returns=Number(firstStrike(code));
  while((hp-=damage)>0)returns++;
  return {returns,loss:returns*Math.max(0,foe.atk-game.def),xp:chapterXP(code)};
}
const loot={
  K:['keys',1],r:['atk',2],b:['def',2],S:['atk',3],H:['def',3],p:['hp',30],
  i_y:['keys',1],i_b:['blue',1],i_r:['red',1],
  i_st:['seals',1],i_sf:['seals',1],i_sm:['seals',1]
};
function item(code){
  if(loot[code])return loot[code];
  const match=/^i_([aSdHh])(\d+)$/.exec(code);
  assert.ok(match,code);
  return [{a:'atk',S:'atk',d:'def',H:'def',h:'hp'}[match[1]],Number(match[2])];
}
const gateResource={D:'keys',blueDoor:'blue',redDoor:'red',final:'seals'};
const stairs=new Map(),testedStairs=new Set(),testedDoors=new Set(),corridors=new Set();
for(const [f,up,down] of [
  [0,'E4','E4'],[1,'G11','G11'],[3,'G2','G11'],[4,'G3','F11'],[5,'I2','G7'],[6,'K2','G5']
]){
  stairs.set(f+':'+up,[f+1,...coord(down)]);
  stairs.set((f+1)+':'+down,[f,...coord(up)]);
}
const saved=game=>JSON.parse(JSON.stringify(game));
const roundStats={fights:0,turns:0,reloads:0,archers:0,promotions:0,warps:0,wins:0};
const roundFloors=new Set(),testedDuelSaves=new Set();
function rejectTurn(state,note){
  assert.equal(t.valid(state),false,note+' invalid turn accepted');
  assert.equal(t.migrate(state),null,note+' invalid turn migrated');
}

// Drive the same action a round at a time, reloading at every unfinished turn.
// Use pre-combat attributes even on the kill that grants a promotion or warps floors.
function byRounds(s,{x,y},fast,after,note){
  const code=t.tile(s,x,y),e=t.enemy(s,code);
  if(!e){
    assert.deepEqual(t.step(s,x,y,true),fast,note+' non-combat action');
    assert.deepEqual(s,after,note);
    return s;
  }
  const before=saved(s),hit=s.atk-e.def,counter=Math.max(0,e.atk-s.def);
  const total=Math.ceil(e.hp/hit);
  assert.ok(hit>0&&total>0);
  assert.ok(!Object.hasOwn(fast,'turn'),note+' fast mode includes a turn');
  if(fast.loss>0){
    const lethal={...before,hp:fast.loss};
    const blocked=t.step(lethal,x,y,true);
    assert.deepEqual(blocked,t.step({...before,hp:fast.loss},x,y),note+' lethal check');
    assert.equal(blocked.ok,false);
    assert.deepEqual(lethal,{...before,hp:fast.loss});
  }
  let hp=s.hp,enemyHp=e.hp;
  for(let number=1;number<=total;number++){
    if(e.first)hp-=counter;
    enemyHp=Math.max(0,enemyHp-hit);
    if(!e.first&&enemyHp)hp-=counter;
    const turn={x,y,code,number,start:before.hp,enemyHp};
    const event=number===1?t.step(s,x,y,true):t.step(s,x,y);
    roundStats.turns++;
    assert.deepEqual(event.turn,turn,note+' round '+number);
    assert.equal(s.hp,hp,note+' hero health');
    if(!enemyHp){
      assert.deepEqual(event,{...fast,turn},note+' final event');
      assert.deepEqual(s,after,note+' final state');
      assert.equal(event.loss,before.hp-hp);
      assert.equal(Object.hasOwn(s,'duel'),false);
      assert.deepEqual(t.score(s),t.score(after));
      roundStats.fights++;
      roundStats.archers+=Number(e.first);
      roundStats.promotions+=event.levels;
      roundStats.warps+=Number(event.kind==='chapter');
      roundStats.wins+=Number(event.kind==='win');
      roundFloors.add(before.f);
      continue;
    }
    assert.equal(event.turn,s.duel);
    assert.deepEqual([event.ok,event.kind,event.loss,event.xp,event.levels],[true,'round',counter,0,0]);
    assert.deepEqual(s,{...before,hp,duel:turn},note+' only health and duel may change');
    assert.equal(t.tile(s,x,y),code);
    const snapshot=saved(s);
    assert.equal(t.step(s,2*s.x-x,2*s.y-y).ok,false,note+' cannot leave mid-fight');
    assert.deepEqual(s,snapshot);
    assert.ok(t.valid(snapshot),note+' mid-fight save');
    s=t.migrate(snapshot);
    assert.deepEqual(s,snapshot,note+' restored duel');
    assert.notEqual(s.duel,snapshot.duel,'duel must not alias the saved object');
    assert.notEqual(s.cleared,snapshot.cleared);
    roundStats.reloads++;
    if(number===1&&!testedDuelSaves.has(before.f)){
      testedDuelSaves.add(before.f);
      for(const invalid of [null,[],{}, {...turn,x:s.x,y:s.y}, {...turn,code:'bad'},
        {...turn,code:{toString:null}},{...turn,enemyHp:0},
        {...turn,start:turn.start+1},{...turn,enemyHp:enemyHp+1},{...turn,number:total},
        {...turn,number:0},{...turn,number:1.5},{...turn,number:Number.MAX_SAFE_INTEGER},
        {...turn,extra:true}]){
        rejectTurn({...s,duel:invalid},note);
      }
      rejectTurn({...s,hp:s.hp+1},note);
      rejectTurn({...s,xp:s.xp+1},note);
      rejectTurn({...s,won:true},note);
      rejectTurn({...s,version:4},note);
      rejectTurn({...after,duel:turn},note);
    }
  }
  return s;
}
function checkReturn(game){
  const test=saved(game);
  const returnPath=game.f===6?['H7','G7','H2','I2']:['G6','G5','L2','K2'];
  for(const at of returnPath){
    const key=test.f+':'+at;
    const resp=walkTo(test,at);
    if(stairs.has(key)){
      assert.equal(resp.kind,'stairs');
      assert.deepEqual([test.f,test.x,test.y],stairs.get(key));
      testedStairs.add(key);
    }
  }
  assert.deepEqual(test,{...game,steps:game.steps+4});
}
function play(line) {
  let game=t.initial(),manual=t.initial(),warps=0,pots=0,bossLoss=0,gateOpen=false;
  const levels=new Set([1]),lifts=new Set(),seals=new Set(),foes=new Set();
  const keys=[0,0,0],doors=[0,0,0];
  let fights=0;
  for(const [i,tap] of line.taps.entries()){
    const {f,x,y,at,kind}=tap;
    const note=line.name+' #'+(i+1)+' '+(f+1)+'F '+at;
    assert.deepEqual([game.f,...coord(at)],[f,x,y],note);
    assert.equal(game.won,false,note);
    const before=saved(game);
    const path=t.path(game,x,y);
    assert.ok(path?.length,note+' unreachable');
    assert.deepEqual(game,before,note+' changed while planning');
    const code=t.tile(game,x,y);
    for(const [j,p] of path.entries()){
      const last=j===path.length-1;
      const expected=saved(game);
      const event=last?(kind==='chapter'?'fight':kind):'move';
      const fullCode=t.tile(game,p.x,p.y);
      if(!last)assert.equal(fullCode,'.',note+' unsafe intermediate');
      else assert.deepEqual([p.x,p.y,fullCode],[x,y,code],note);
      expected.x=p.x;expected.y=p.y;expected.steps++;
      if(!['stairs','move'].includes(event))expected.cleared.push(f*169+y*13+x);
      let loss=0,xp=0,promotions=0;
      if(event==='fight'||event==='win'){
        const calc=combat(code,game);
        loss=calc.loss;xp=calc.xp;
        assert.equal(t.damage(game,code),loss,note+' preview');
        assert.equal(t.counters(game,code),calc.returns,note+' counter count');
        if(loss>0)refusal({...game,hp:loss},at);
        expected.hp-=loss;
        assert.ok(expected.hp>0,note+' lethal event');
        expected.xp+=xp;
        expected.level=levelFor(expected.xp);
        promotions=expected.level-game.level;
        if(game.level===1&&promotions){
          expected.atk+=Math.max(0,15-game.baseAtk);
          expected.def+=Math.max(0,12-game.baseDef);
        }
        if(f>=3){fights++;foes.add(code)}
        expected.atk+=2*promotions;
        expected.def+=2*promotions;
        levels.add(expected.level);
        if(f===4&&['F5','H5'].includes(at))lifts.add(at);
        if(f===7&&['D6','J6'].includes(at))corridors.add(at);
        if(code==='X'){
          Object.assign(expected,{baseAtk:game.atk,baseDef:game.def,f:3,x:6,y:10});
          assert.deepEqual([expected.f,expected.x,expected.y,expected.level,expected.xp],[3,6,10,1,0]);
          warps++;
        }else if(event==='win'){
          assert.deepEqual([code,f,at,gateOpen,pots,game.seals],['m_q',7,'G2',true,4,3],note);
          expected.won=true;bossLoss=loss;
        }
      }else if(event==='door'){
        const stat=gateResource[code];
        assert.ok(stat,note);
        // Other key colours cannot substitute for the required key.
        refusal({...game,keys:1,blue:1,red:1,seals:3,[stat]:code==='final'?2:0},at);
        if(code==='final'){
          assert.deepEqual([...seals].sort(),['i_sf','i_sm','i_st']);
          assert.equal(game.seals,3);gateOpen=true;
        }else assert.ok(--expected[stat]>=0,note+' key deficit');
        if(f>=3&&code!=='final')doors[['D','blueDoor','redDoor'].indexOf(code)]++;
        testedDoors.add(code);
      }else if(event==='item'){
        const [stat,value]=item(code);
        const shown=t.item(game,code);
        assert.deepEqual([shown.stat,shown.value],[stat,value],note+' pickup');
        expected[stat]+=value;
        if(stat==='seals')seals.add(code);
        if(['i_y','i_b','i_r'].includes(code))keys[['i_y','i_b','i_r'].indexOf(code)]++;
        if(f===7&&['C4','E4','K4','I4'].includes(at)){
          assert.ok(gateOpen||t.tile(game,x<6?3:9,5,7)==='.',note+' must open matching corridor');assert.equal(value,10);pots++;
        }
      }else if(event==='stairs'){
        const key=f+':'+at;
        [expected.f,expected.x,expected.y]=stairs.get(key);
        testedStairs.add(key);
      }else assert.equal(event,'move');
      const resp=t.step(game,p.x,p.y);
      assert.ok(resp.ok,note+' '+resp.message);
      manual=byRounds(manual,p,resp,game,note);
      assert.equal(resp.kind,last&&code==='X'?'chapter':event,note);
      assert.deepEqual([resp.loss,resp.xp,resp.levels],[loss,xp,promotions],note);
      assert.deepEqual(game,expected,note+' state at step '+game.steps);
      if(event==='stairs'&&game.f===f+1&&game.f>=6)checkReturn(game);
      assert.equal(game.won,i===line.taps.length-1&&last,note+' victory timing');
      assert.ok(t.valid(saved(game)),note+' serialized state');
    }
    assert.equal(game.steps,before.steps+path.length,note+' step count');
    if(!['stairs','move'].includes(kind))assert.equal(t.tile(game,x,y,f),'.',note+' uncleared event');
    game=saved(game);
    assert.deepEqual(t.migrate(game),game,note+' save round-trip');
  }
  assert.equal(warps,1);
  assert.equal(game.won,true);
  const score=t.score(game);
  assert.equal(score.total,5000+line.end.hp*30+line.end.xp*20);
  assert.deepEqual(t.score(t.migrate(structuredClone(game))),score);
  assert.equal(game.hp,line.hp);
  assert.deepEqual([...levels],Array.from({length:game.level},(_,i)=>i+1));
  assert.equal(game.xp,fights-1,'one XP per non-boss chapter fight');
  for(const [k,v] of Object.entries(line.end))assert.equal(game[k],v,line.name+' '+k);
  refusal(game,'G3');
  for(const field of ['hp','atk','def','keys','blue','red','seals','xp','level','baseAtk','baseDef']){
    assert.equal(t.valid({...game,[field]:game[field]+1}),false,'tampered '+field);
  }
  assert.equal(t.valid({...game,won:false}),false);
  assert.equal(t.valid({...game,steps:game.cleared.length}),false);
  const doorsOpened=doors.reduce((a,b)=>a+b,0);
  const full=fights===36&&doorsOpened===21;
  if(full){
    assert.deepEqual(doors,[11,7,3]);
    assert.deepEqual(keys,doors);
    assert.equal(lifts.size,2);
    assert.deepEqual([game.keys,game.blue,game.red,game.seals,game.xp],[0,0,0,3,35]);
    for(const id of Object.keys(gateArt))assert.ok(foes.has(id),'missed '+id);
    for(let f=3;f<8;f++)for(let y=0;y<13;y++)for(let x=0;x<13;x++){
      assert.ok(['.','#','U','V'].includes(t.tile(game,x,y,f)),'remaining event at '+[f,x,y]);
    }
  }
  console.log(line.name+' | '+line.taps.length+' taps, '+game.steps+' steps, '+fights+' fights, '+doorsOpened+' doors, XP '+game.xp+', boss -'+bossLoss+', HP '+game.hp);
  return full;
}
const cleared=routes.map(play);
assert.equal(roundFloors.size,8);
assert.equal(testedDuelSaves.size,8);
assert.equal(roundStats.warps,routes.length);
assert.equal(roundStats.wins,routes.length);
assert.ok(roundStats.archers&&roundStats.promotions&&roundStats.reloads);
console.log('PASS: round/fast parity, including mid-fight reloads',roundStats);

// Even a lethal first sword stroke must allow one opening shot from an archer.
// Exercise the exact-HP boundary and an impenetrable enemy at the same location.
{
  const [x,y]=coord('G5'),code=t.maps[3][y][x],e=t.enemies[code];
  assert.ok(e.first);
  const hero={...t.initial(),f:3,x,y:y+1,atk:e.hp+e.def,def:0,hp:e.atk+1};
  const fast=saved(hero),slow=saved(hero);
  const result=t.step(fast,x,y);
  assert.equal(result.loss,e.atk);
  assert.deepEqual(t.step(slow,x,y,true),{...result,turn:{x,y,code,number:1,start:hero.hp,enemyHp:0}});
  assert.deepEqual(slow,fast);
  assert.equal(slow.hp,1);
  for(const invalid of [{...hero,hp:e.atk},{...hero,atk:e.def,def:e.atk}]){
    const manual=saved(invalid),normal=saved(invalid);
    const denied=t.step(manual,x,y,true);
    assert.deepEqual(denied,t.step(normal,x,y));
    assert.equal(denied.kind,'blocked');
    assert.deepEqual(manual,invalid);
  }
}
assert.ok(cleared.includes(true),'need a complete run clearing all 36 fights and 21 coloured doors');
assert.equal(testedStairs.size,stairs.size);
assert.deepEqual([...testedDoors].sort(),Object.keys(gateResource).sort());
assert.equal(corridors.size,2);
console.log('Pass: both chapters, inventory, sentries, bow initiative, cumulative XP, compensations, migrations and full clear.');

// Critical hits at the new decision points.
for(const [id,threshold,after] of [['m_A5',25,3],['m_B5a',33,3],['m_B5b',30,3],['m_C5',47,6],['m_D5',55,3],['m_o',60,1],['m_C6',45,0],['m_C3',45,1]]){
  assert.equal(t.critical({atk:threshold-1},id),1);
  assert.equal(t.counters({atk:threshold-1},id),after+1);
  assert.equal(t.counters({atk:threshold},id),after);
}
assert.deepEqual([t.maps[4][3][1],t.maps[4][9][11]],['m_f','m_f']);
assert.equal(t.maps[5].flat().filter(k=>k==='i_b').length,3);
assert.equal(t.maps[7].flat().filter(k=>k==='i_h10').length>=4,true);
assert.equal(t.maps[5][3][4],'redDoor');
assert.equal(t.maps[5][6][10],'redDoor');
assert.equal(t.maps[6][7][11],'D');
for(let r of routes.slice(0,2)){
 const s=t.initial(),order=[]
 let sixth,prior
 for(let c of r.taps){
    const code=t.tile(s,c.x,c.y)
    if(s.f===5&&t.enemy(s,code))order.push(code)
    for(let m of t.path(s,c.x,c.y))assert(t.step(s,m.x,m.y).ok)
    if(!sixth&&s.f===5){sixth=structuredClone(s);assert.deepEqual(t.migrate({...s,version:4}),s)}
    if(sixth&&!prior&&s.f===6)prior=structuredClone(s)
 }
 const ids=r===routes[0]?['m_f','m_C6','m_C3','m_e']:['m_e','m_C7','m_C3','m_f']
 assert.deepEqual(order.slice(0,4),ids)
 assert.deepEqual(t.migrate({...prior,version:4}),{...sixth,steps:prior.steps})
 assert.equal(t.migrate({...prior,version:4,baseAtk:99}),null)
}
console.log('PASS: 6F branches, red doors and version 4 progress.')
