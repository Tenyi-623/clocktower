// 回身取剑 · 地图和确定性规则。坐标及楼层均从 0 开始。
(() => {
  'use strict';

  const chapter = {"maps":[[["#","#","#","#","#","#","#","#","#","#","#","#","#"],["#",".",".",".","i_h5","#","U",".","#","#",".",".","#"],["#","i_h5",".","i_a2",".","#",".","#","i_y","i_b",".",".","#"],["#","#","#",".","#","#",".","#","i_st","#",".",".","#"],["#","#",".","m_a","#","#","m_A5","#","m_a","#","#","#","#"],["#","#","D","#","#",".","i_h30",".",".","#","#","i_h5","#"],["#",".","i_y","i_d1","i_a1","m_a",".",".","blueDoor","m_e",".","i_d2","#"],["#",".","#","#","#",".","#",".","#","#","#","i_h5","#"],["#","#",".",".","D","i_h20","i_y","i_h20","D",".",".","#","#"],["#","#","m_a","#","#",".","i_h80",".","#","#","m_a","#","#"],["#","i_h5","i_S5",".",".","#",".","#",".",".","i_H5","i_h5","#"],["#",".","i_h5",".",".","#","#","#",".",".","i_h5",".","#"],["#","#","#","#","#","#","#","#","#","#","#","#","#"]],[["#","#","#","#","#","#","#","#","#","#","#","#","#"],["#",".",".",".","#","#",".","#","#",".",".",".","#"],["#","blueDoor","i_h5","i_h5","#",".","U",".","#",".",".",".","#"],["#","m_f","#","i_d2","#",".","#",".","#","#","i_a3","#","#"],["#",".","#","m_e","#","m_B5a","#","m_B5b","#","i_sf","i_r","#","#"],["#",".","#","D",".",".","i_h10",".",".","m_f","#","i_h5","#"],["#","i_a2","i_h5","#",".","i_h5",".","i_y",".","#","i_h5",".","#"],["#","i_h5",".","#","#",".","#",".","#","#","#","i_d2","#"],["#","#","#","i_y","m_e",".",".",".","D",".","#",".","#"],["#","#","#","i_b","#","#","i_a1","#","#","m_a","#","m_f","#"],["#",".",".","i_h20",".","#","V","#","i_h20","i_h25",".","blueDoor","#"],["#",".",".",".",".","#","#","#",".","i_h20",".",".","#"],["#","#","#","#","#","#","#","#","#","#","#","#","#"]],[["#","#","#","#","#","#","#","#","#","#","#","#","#"],["#",".","i_h10","i_h5","i_a3","#",".",".","U","#",".",".","#"],["#","#","#","#","m_C6","#",".","#","#","#","#","i_h10","#"],["#",".","i_h10","i_h10","redDoor","#",".","#","#","m_e","i_H10","i_h10","#"],["#","#","#","i_S10","#","#","m_C5","#","#","blueDoor","#","#","#"],["#","#","#","m_f","blueDoor",".",".",".",".",".","#","#","#"],["#",".",".","#","#",".","i_y","#",".",".","redDoor","m_C7","#"],["#",".",".",".",".",".",".",".","#","#","#","i_d2","#"],["#","m_C3","#","#","i_b",".",".",".",".",".","#","i_h5","#"],["#","i_b","i_b","#",".","i_h70","#","D","#","#","#","i_h15","#"],["#","#","i_y","#",".","V","#","m_f","i_a1","i_h20","#",".","#"],["#",".",".","#",".",".","#","#","#","i_h20",".","#","#"],["#","#","#","#","#","#","#","#","#","#","#","#","#"]],[["#","#","#","#","#","#","#","#","#","#","#","#","#"],["#",".",".",".",".","#",".","i_h30","i_h25","#","U",".","#"],["#","#","i_d2","#","#","#",".","i_h30","#","#","#",".","#"],["#","#","i_r","i_sm","m_h","#","#","m_o","#",".","m_D5",".","#"],["#","#","#","#",".",".",".","blueDoor","#",".","#","#","#"],["#","i_y","m_h",".",".","#",".",".","i_h20",".",".","#","#"],["#","i_h15","#","#",".","i_y","V",".","#","#",".",".","#"],["#","i_a2",".",".","#","#",".","i_b","#","#","#","D","#"],["#","#","#","D","#","#","#",".","#","i_h15","i_d2","m_p","#"],["#","#","#","m_p","#",".","m_p","D","#","i_h15","#","#","#"],["#","i_h15","i_a3",".","#","i_a1","#","#","#",".",".",".","#"],["#",".","i_h15","#","#","i_d1","i_h25","#","#",".",".","#","#"],["#","#","#","#","#","#","#","#","#","#","#","#","#"]],[["#","#","#","#","#","#","#","#","#","#","#","#","#"],["#",".",".",".","#","#","m_q","#","#",".",".",".","#"],["#",".","#",".",".",".","final",".",".",".","#",".","#"],["#",".","i_h10","#","i_h10","#","#","#","i_h10","#","i_h10",".","#"],["#",".","#","#","#",".","V",".","#","#","#",".","#"],["#",".",".","m_C5","#","i_r",".","i_y","#","m_o",".",".","#"],["#","#","#",".","i_y",".",".",".","i_b",".","#","#","#"],["#","m_h",".","redDoor","#","D","#","blueDoor","#","D",".",".","#"],["#",".","#","#","#","m_o","#","m_h","#","#","#","m_o","#"],["#",".","#","#","#","i_h10","#","i_a1","#","#","#","i_h20","#"],["#","i_a2","i_d1","#",".","i_h5","#","i_h10",".","#","i_h15","i_h15","#"],["#","i_h25",".","#",".","i_h5","#","i_h10",".","#",".",".","#"],["#","#","#","#","#","#","#","#","#","#","#","#","#"]]],"thresholds":[0,4,9,14,20,29],"floors":["潮闸前庭","双炉工坊","蓄水回廊","悬链矿井","沉钟王座"],"enemies":{"m_a":{"name":"锈鳞虫","hp":29,"atk":20,"def":5,"xp":1,"trait":"薄甲 · 练级","first":false},"m_e":{"name":"巡塔弓手","hp":44,"atk":34,"def":6,"xp":1,"trait":"先攻 · 多射一箭","first":true},"m_f":{"name":"铁炉傀儡","hp":45,"atk":38,"def":16,"xp":1,"trait":"铁甲 · 先加攻","first":false},"m_h":{"name":"黑甲骑士","hp":82,"atk":49,"def":19,"xp":1,"trait":"重铠 · 攻防俱高","first":false},"m_o":{"name":"无面刀客","hp":86,"atk":71,"def":17,"xp":1,"trait":"高攻 · 60 攻减至 1 次反击","first":false},"m_p":{"name":"鸣钟兽","hp":172,"atk":52,"def":16,"xp":1,"trait":"厚血 · 优先加防","first":false},"m_q":{"name":"失声的铸王","hp":258,"atk":70,"def":24,"xp":0,"trait":"首领 · 三印开门","first":false},"m_A5":{"name":"潮闸弓手","hp":54,"atk":41,"def":7,"xp":1,"trait":"先攻 · 25 攻缩至 3 箭","first":true,"art":"m_e","gate":true},"m_B5a":{"name":"左井傀儡","hp":76,"atk":47,"def":14,"xp":1,"trait":"重甲 · 33 攻减至 3 次反击","first":false,"art":"m_f","gate":true},"m_B5b":{"name":"右井弓手","hp":72,"atk":50,"def":6,"xp":1,"trait":"先攻 · 30 攻缩至 3 箭","first":true,"art":"m_e","gate":true},"m_C5":{"name":"重甲鸣钟兽","hp":202,"atk":55,"def":18,"xp":1,"trait":"厚血 · 47 攻减至 6 次反击","first":false,"art":"m_p","gate":true},"m_D5":{"name":"锁链刀客","hp":144,"atk":81,"def":19,"xp":1,"trait":"高攻 · 55 攻减至 3 次反击","first":false,"art":"m_o","gate":true},"m_C6":{"name":"铸芯傀儡","hp":20,"atk":45,"def":25,"xp":1,"trait":"重甲 · 45 攻一击击破","first":false,"art":"m_f"},"m_C7":{"name":"回声兽","hp":145,"atk":46,"def":5,"xp":1,"trait":"厚血 · 防御越高越省血","first":false,"art":"m_p"},"m_C3":{"name":"井底铁卫","hp":52,"atk":61,"def":19,"xp":1,"trait":"重甲 · 45 攻减至 1 次反击","first":false,"art":"m_h"}}};
  const thresholds = chapter.thresholds;
  const floors = ['钟楼门厅', '旧军械库', '悬钟长廊', ...chapter.floors];
  const maps = [
    [
      '#############',
      '###..###..###',
      '##....#....##',
      '##..U.#.S..##',
      '###..###..###',
      '####T###B####',
      '##.#.....#.##',
      '#...#...#...#',
      '#.r.D...D.b.#',
      '#...##K##...#',
      '##.##.P.##.##',
      '#####...#####',
      '#############'
    ],
    [
      '#############',
      '##...####..##',
      '##.#..###...#',
      '##..V...J.K.#',
      '###.#.###...#',
      '###...#######',
      '#####...#...#',
      '##..A...D.p.#',
      '#...##W##...#',
      '#.H.#...##.##',
      '#.K.#.U.#####',
      '######.######',
      '#############'
    ],
    [
      '#############',
      '####.....####',
      '####..X..####',
      '###.......###',
      '##..##.##..##',
      '#..#######..#',
      '##L#######R##',
      '#..#######..#',
      '##..#####..##',
      '###...b...###',
      '####..V..####',
      '#####...#####',
      '#############'
    ],
    ...chapter.maps
  ];

  // 练习层使用独立的负楼层编号，保留正篇八层的格子编号和存档。
  const lesson = [
    [3,10,'K'], [6,10,'D'], [9,10,'T'], [11,8,'p'],
    [9,7,'r'], [6,7,'b'], [3,7,'T'], [1,5,'H'],
    [4,4,'i_S5'], [7,4,'B'], [10,4,'U']
  ].map(([x,y,code])=>({x,y,code}));
  const practiceMap = Array.from({length:13},()=>Array(13).fill('#'));
  for (const y of [4,7,10]) practiceMap[y].fill('.',1,y===4?11:12);
  for (const y of [5,6]) practiceMap[y][1]='.';
  for (const y of [8,9]) practiceMap[y][11]='.';
  practiceMap[10][1]='P';
  for (const {x,y,code} of lesson) practiceMap[y][x]=code;
  function rows(f) { return f === -1 ? practiceMap : maps[f]; }
  function practice() { return {...initial(),f:-1,x:1,y:10}; }

  const enemies = {
    T: { name: '石卫', hp: 24, atk: 15, def: 4, xp: 0, trait: '', first: false },
    B: { name: '守晶兽', hp: 36, atk: 10, def: 5, xp: 0, trait: '', first: false },
    J: { name: '狱卒', hp: 30, atk: 14, def: 8, xp: 0, trait: '', first: false },
    A: { name: '铁甲卫', hp: 35, atk: 17, def: 9, xp: 0, trait: '', first: false },
    W: { name: '洞蛛', hp: 30, atk: 11, def: 2, xp: 0, trait: '', first: false },
    L: { name: '重卫', hp: 40, atk: 16, def: 8, xp: 0, trait: '', first: false },
    R: { name: '刺客', hp: 30, atk: 39, def: 0, xp: 0, trait: '', first: false },
    X: { name: '钟楼领主', hp: 100, atk: 22, def: 6, xp: 0, trait: '', first: false },
    ...chapter.enemies
  };
  // 每个可拾取物各占一格。层间过渡只修改位置，不自动结算地图补给。
  const items = {
    K: ['黄钥匙', 'keys', 1, '黄钥匙'],
    r: ['中型红宝石', 'atk', 2, '攻击'],
    b: ['中型蓝宝石', 'def', 2, '防御'],
    S: ['大型红宝石', 'atk', 3, '攻击'],
    H: ['大型蓝宝石', 'def', 3, '防御'],
    p: ['血瓶', 'hp', 30, '生命'],
    i_y: ['黄钥匙', 'keys', 1, '黄钥匙'],
    i_b: ['蓝钥匙', 'blue', 1, '蓝钥匙'],
    i_r: ['红钥匙', 'red', 1, '红钥匙'],
    i_st: ['潮印', 'seals', 1, '封印'],
    i_sf: ['炉印', 'seals', 1, '封印'],
    i_sm: ['矿印', 'seals', 1, '封印'],
    i_S5: ['潮汐短剑', 'atk', 5, '攻击'],
    i_S10: ['王室长剑', 'atk', 10, '攻击'],
    i_H5: ['潮汐圆盾', 'def', 5, '防御'],
    i_H10: ['王室重盾', 'def', 10, '防御']
  };
  for (const amount of [1, 2, 3]) {
    const size = ['', '小型', '中型', '大型'][amount];
    items['i_a' + amount] = [size + '红宝石', 'atk', amount, '攻击'];
    items['i_d' + amount] = [size + '蓝宝石', 'def', amount, '防御'];
  }
  for (const code of new Set(chapter.maps.flat(2))) {
    if (/^i_h\d+$/.test(code)) items[code] = ['血瓶', 'hp', Number(code.slice(3)), '生命'];
  }
  const doors = { D: 'keys', blueDoor: 'blue', redDoor: 'red' };
  const names = {
    '#': '石墙', '.': '通道', P: '勇士', U: '上楼', V: '下楼',
    D: '黄门', blueDoor: '蓝门', redDoor: '红门', final: '三印门'
  };
  for (const [k, enemy] of Object.entries(enemies)) names[k] = enemy.name;
  for (const [k, item] of Object.entries(items)) names[k] = item[0];
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function item(s, k) {
    if (!own(items, k)) return null;
    const [name, stat, value, label] = items[k];
    return { name, stat, value, label };
  }

  function enemy(s, k) {
    return own(enemies, k) ? enemies[k] : null;
  }

  const side = maps[0].length;
  const area = side * side;
  const directions = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  const id = (f, x, y) => f * area + y * side + x;
  const locate = key => ({ f: Math.floor(key / area), x: key % side, y: Math.floor(key % area / side) });
  const nextChapter = id(3, 6, 10);
  const grid = maps.flatMap(rows => rows.flatMap(row => [...row]));
  const links = new Map();
  // 上层的下楼梯与下层的上楼梯不一定在同一坐标。
  for (let f = 1; f < maps.length; f++) {
    if (f === 3) continue;
    const up = grid.indexOf('U', (f - 1) * area);
    const down = grid.indexOf('V', f * area);
    links.set(up, down);
    links.set(down, up);
  }

  function initial() {
    return {
      version: 5, f: 0, x: 6, y: 10, hp: 260, atk: 10, def: 5, keys: 0, steps: 0, cleared: [], won: false,
      baseAtk: 10, baseDef: 5, blue: 0, red: 0, seals: 0, level: 1, xp: 0
    };
  }

  function tile(s, x, y, f = s.f) {
    const code = rows(f)?.[y]?.[x] || '#';
    if (code === '#') return '#';
    return code === 'P' || s.cleared.includes(id(f, x, y)) ? '.' : code;
  }

  // 即使每轮损血为零，仍返回真实的反击轮数。
  function counters(s, k) {
    const e = enemy(s, k);
    if (!e) return 0;
    const hit = s.atk - e.def;
    return hit <= 0 ? Infinity : Math.floor((e.hp - 1) / hit) + (e.first ? 1 : 0);
  }

  function damage(s, k) {
    const e = enemy(s, k);
    if (!e) return 0;
    const n = counters(s, k);
    return Number.isFinite(n) ? n * Math.max(0, e.atk - s.def) : Infinity;
  }

  // 少打一轮至少需要每击造成 ceil(怪物生命 / 目标回合数) 点伤害。
  function critical(s, k) {
    const e = enemy(s, k);
    if (!e) return 0;
    const hit = s.atk - e.def;
    if (hit <= 0) return 1 - hit;
    // 先攻额外出手一次，不影响勇士击杀所需轮数。
    const target = Math.ceil(e.hp / hit) - 1;
    return target > 0 ? Math.ceil(e.hp / target) - hit : 0;
  }

  // 两个不同的攻击临界，均相对当前攻击。跨过多轮时，按新轮数找下一档。
  function criticals(s, k) {
    const first = critical(s, k);
    if (!first) return [];
    const second = critical({atk: s.atk + first}, k);
    return second ? [first, first + second] : [first];
  }

  // 折返、读档和撤销不影响分数，结算只依赖通关时的角色状态。
  const ranks = [['B', 0], ['A', 6000], ['S', 7500], ['SS', 9000], ['SSS', 10000]];
  function score(s) {
    if (!s.won) return null;
    const base = 5000, health = s.hp * 30, experience = s.xp * 20;
    const total = base + health + experience;
    const next = ranks.findIndex(([, minimum]) => total < minimum);
    const rank = ranks[(next < 0 ? ranks.length : next) - 1][0];
    return {base, health, experience, total, rank,
      next: next < 0 ? null : {rank: ranks[next][0], gap: ranks[next][1] - total}};
  }

  // 只经过空地。门、怪物、道具和楼梯可以是目标，但不能成为中途的落脚点。
  function path(s, tx, ty) {
    if (!Number.isInteger(tx) || !Number.isInteger(ty) || tile(s, tx, ty) === '#') return null;
    const queue = [{ x: s.x, y: s.y, prev: null }];
    const seen = new Set([id(s.f, s.x, s.y)]);
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      if (p.x === tx && p.y === ty) {
        const route = [];
        for (let q = p; q.prev; q = q.prev) route.push({ x: q.x, y: q.y });
        return route.reverse();
      }
      for (const [dx, dy] of directions) {
        const x = p.x + dx, y = p.y + dy, key = id(s.f, x, y);
        if (seen.has(key)) continue;
        if ((x !== tx || y !== ty) && tile(s, x, y) !== '.') continue;
        seen.add(key);
        queue.push({ x, y, prev: p });
      }
    }
    return null;
  }

  function enterChapter(s) {
    s.baseAtk = s.atk;
    s.baseDef = s.def;
    s.won = false;
    Object.assign(s, locate(nextChapter));
  }

  // 逐回合时，先攻怪每轮都先出手。普通怪只有存活时才反击。
  // 击杀前勇士留在相邻格，击杀后由 step 统一结算经验、移动和过关。
  function fightRound(s, x, y, code) {
    const e = enemies[code], prev = s.duel;
    const number = (prev?.number ?? 0) + 1;
    const enemyHp = Math.max(0, e.hp - number * (s.atk - e.def));
    const turn = {x, y, code, number, start:prev?.start ?? s.hp, enemyHp};
    if (e.first || enemyHp > 0) s.hp -= Math.max(0, e.atk - s.def);
    if (enemyHp > 0) s.duel = turn;
    else delete s.duel;
    return turn;
  }

  function step(s, x, y, rounds = false) {
    const code = tile(s, x, y);
    const deny = message => ({ ok: false, kind: 'blocked', code, loss: 0, message });
    if (s.won) return deny('已击败失声的铸王');
    if (s.duel && (x !== s.duel.x || y !== s.duel.y || code !== s.duel.code)) return deny('请先结束当前战斗');
    if (!Number.isInteger(x) || !Number.isInteger(y) ||
        Math.abs(x - s.x) + Math.abs(y - s.y) !== 1) return deny('请移动到相邻格');
    if (code === '#') return deny('石墙挡住了去路');
    const here = id(s.f, x, y);
    if (s.f === -1 && code === 'U') {
      Object.assign(s,initial());
      return {ok:true,kind:'graduate',code,loss:0,message:'练习完成，进入钟楼门厅'};
    }
    let kind = 'move', message = '', loss = 0, xp = 0, levels = 0, turn;
    if (enemies[code]) {
      loss = damage(s, code);
      const start = s.duel?.start ?? s.hp;
      if (s.f === -1 && loss >= start) return deny('当前无法获胜');
      if (!Number.isFinite(loss)) return deny('攻击不足，无法破防');
      if (loss >= start) return deny('生命不足，无法获胜');
      if (s.f === -1 || rounds || s.duel) {
        const hp = s.hp;
        turn = fightRound(s, x, y, code);
        if (s.duel) {
          return {ok:true, kind:'round', code, loss:hp-s.hp, xp:0, levels:0, turn,
            message:'第 ' + turn.number + ' 回合，' + names[code] + ' 剩余生命 ' + turn.enemyHp};
        }
      } else {
        s.hp -= loss;
      }
      s.won = code === 'm_q';
      kind = s.won ? 'win' : code === 'X' ? 'chapter' : 'fight';
      message = '击败' + names[code] + (loss ? '，生命 −' + loss : '，未受伤');
      if (kind === 'chapter') message += '，进入' + floors[3];
      // 先按战前属性扣血。经验累计保留，跨过多个门槛时逐级结算攻防。
      xp = enemies[code].xp;
      if (xp) {
        const oldAtk = s.atk, oldDef = s.def;
        s.xp += xp;
        while (s.level < thresholds.length && s.xp >= thresholds[s.level]) {
          s.level++;
          // 初次升级补齐教程漏掉的攻防，不影响四层已经获得的装备与宝石。
          if (s.level === 2) {
            s.atk += Math.max(0, 15 - s.baseAtk);
            s.def += Math.max(0, 12 - s.baseDef);
          }
          s.atk += 2;
          s.def += 2;
          levels++;
        }
        message += '，经验 +' + xp;
        if (levels) message += '，升至 ' + s.level + ' 级，攻击 +' + (s.atk-oldAtk) + '，防御 +' + (s.def-oldDef);
      }
    } else if (items[code]) {
      const { name, stat, value, label } = item(s, code);
      s[stat] += value;
      kind = 'item';
      message = '获得' + name + '，' + label + ' +' + value;
      if (name === label) message = '获得' + name + ' ×1';
      if (stat === 'seals') message = '获得' + name + '，已集齐 ' + s.seals + '/3 印';
    } else if (doors[code]) {
      const stat = doors[code], keyName = names[code][0] + '钥匙';
      if (s[stat] < 1) return deny('需要一把' + keyName);
      s[stat]--;
      kind = 'door';
      message = '打开' + names[code] + '，' + keyName + ' −1';
    } else if (code === 'final') {
      if (s.seals !== 3) return deny('需集齐潮印、炉印和矿印，还缺 ' + (3 - s.seals) + ' 印');
      kind = 'door';
      message = '三印齐备，王座已开启';
    } else if (links.has(here)) {
      kind = 'stairs';
    }
    if (kind !== 'move' && kind !== 'stairs') s.cleared.push(here);
    if (kind === 'chapter') {
      enterChapter(s);
    } else if (kind === 'stairs') {
      Object.assign(s, locate(links.get(here)));
      message = '到达第 ' + (s.f + 1) + ' 层';
    } else {
      s.x = x;
      s.y = y;
    }
    s.steps++;
    // 练习层沿用原来的单轮损血。正篇末轮返回整场损血，和速战完全一致。
    if (turn && s.f === -1) return {ok:true, kind, code, loss:0, turn, message};
    const result = {ok:true, kind, code, loss, xp, levels, message};
    if (turn) result.turn = turn;
    return result;
  }

  // 仅接受单线走廊中按顺序走出的事件和回合，不能靠读档跳过反击或重复领取。
  function validPractice(s) {
    const sim=practice();
    const count=s.cleared.length;
    if(count>=lesson.length)return false;
    for(let i=0;i<count;i++){
      const {x,y,code}=lesson[i];
      const route=path(sim,x,y);
      if(!route?.length)return false;
      for(const p of route)if(!step(sim,p.x,p.y).ok)return false;
      while(sim.duel)step(sim,x,y);
      if(sim.cleared[i]!==s.cleared[i] || code==='U')return false;
    }
    if(!Object.keys(practice()).every(k=>['x','y','steps','cleared'].includes(k)||s[k]===sim[k]))return false;
    const extra=path(sim,s.x,s.y);
    return !!extra && sim.steps+extra.length<=s.steps;
  }

  // 先验证战前存档，再从相邻格重放每一击。末轮已结算的战斗不能恢复为进行中。
  function validDuel(s) {
    const d = s.duel;
    if (!d || typeof d !== 'object' || Array.isArray(d) ||
        Object.keys(d).length !== 6 || typeof d.code !== 'string') return false;
    const foe = enemy(s,d.code);
    if (!foe || ![d.x,d.y,d.number,d.start,d.enemyHp].every(Number.isSafeInteger) ||
        d.number < 1 || d.number >= foe.hp || d.enemyHp <= 0 || s.won) return false;
    const before = {...s, hp:d.start, cleared:s.cleared.slice()};
    delete before.duel;
    if (!valid(before) || tile(before,d.x,d.y) !== d.code) return false;
    for (let n=0; n<d.number; n++) {
      if (step(before,d.x,d.y,true).kind !== 'round') return false;
    }
    return s.hp === before.hp && Object.keys(before.duel).every(k=>own(d,k) && d[k]===before.duel[k]);
  }

  // 存档只记录事件顺序。两次事件之间，只有空地、已结算格和楼梯可供通行。
  const neighbours = grid.map((code, key) => {
    if (code === '#') return [];
    const { f, x, y } = locate(key);
    return directions.map(([dx, dy]) => id(f, x + dx, y + dy)).filter(k => grid[k] !== '#');
  });
  const free = new Uint8Array(grid.map(k => ['.', 'P', 'U', 'V'].includes(k) ? 1 : 0));
  function valid(s) {
    if (!s || !Array.isArray(s.cleared) || s.cleared.length > grid.length) return false;
    if (s.version !== 5 || own(s, 'fire') || own(s, 'ice') || own(s, 'silver')) return false;
    if (![s.f, s.x, s.y, s.steps].every(Number.isSafeInteger) || s.steps < s.cleared.length) return false;
    if (own(s,'duel')) return validDuel(s);
    if (s.f===-1) return tile(s,s.x,s.y)==='.' && validPractice(s);
    if (s.f<0 || s.f>=maps.length) return false;
    if (!['.', 'U', 'V'].includes(tile(s, s.x, s.y))) return false;
    const check = initial(), open = free.slice();
    const queue = new Uint16Array(grid.length), dist = new Int16Array(grid.length);
    function walk(target) {
      const start = id(check.f, check.x, check.y);
      if (target === start) return 0;
      if (check.won) return Infinity;
      dist.fill(-1);
      dist[start] = 0;
      queue[0] = start;
      for (let i = 0, end = 1; i < end; i++) {
        const pos = queue[i], n = dist[pos] + 1;
        for (const cell of neighbours[pos]) {
          const next = links.get(cell) ?? cell;
          if (next === target) return n;
          if (!open[cell] || dist[next] >= 0) continue;
          dist[next] = n;
          queue[end++] = next;
        }
      }
      return Infinity;
    }
    let minSteps = 0;
    for (const key of s.cleared) {
      if (!Number.isSafeInteger(key) || key < 0 || key >= grid.length || open[key] || grid[key] === '#') return false;
      minSteps += walk(key);
      if (minSteps > s.steps) return false;
      const { f, x, y } = locate(key);
      check.f = f;
      check.x = x - 1;
      check.y = y;
      if (!step(check, x, y).ok) return false;
      open[key] = 1;
    }
    if (minSteps + walk(id(s.f, s.x, s.y)) > s.steps) return false;
    return ['hp', 'atk', 'def', 'keys', 'won', 'blue', 'red', 'seals', 'level', 'xp', 'baseAtk', 'baseDef']
      .every(k => s[k] === check[k]);
  }

  // 旧八层地图已经改变，只保留打完三楼时的状态。按教程的真实事件顺序
  // 重算属性，避免把后五层的药水、装备和旧版火冰纹带入新章。
  function fromOldChapter(s) {
    const end = s.cleared.indexOf(id(2, 6, 2));
    if (end < 0 || s.cleared.length > grid.length || s.cleared.length > s.steps) return null;
    const back = initial();
    for (let i = 0; i <= end; i++) {
      const key = s.cleared[i];
      if (!Number.isSafeInteger(key) || key < 0 || key >= 3 * area) return null;
      const { f, x, y } = locate(key);
      back.f = f;
      back.x = x - 1;
      back.y = y;
      if (!step(back, x, y).ok || back.cleared.length !== i + 1) return null;
    }
    if (back.atk !== s.baseAtk || back.def !== s.baseDef) return null;
    if (s.cleared.slice(end + 1).some(k => !Number.isSafeInteger(k) || k < 3 * area || k >= grid.length)) return null;
    // 旧档没有分层步数记录，只能保留累计步数。valid 再检查每次事件的实际可达性。
    back.steps = s.steps;
    return valid(back) ? back : null;
  }

  function migrate(s) {
    if (!s || !Array.isArray(s.cleared) || s.cleared.length > grid.length) return null;
    if (![s.f, s.x, s.y, s.hp, s.atk, s.def, s.keys, s.steps].every(Number.isSafeInteger) ||
        typeof s.won !== 'boolean' || s.hp <= 0 || s.x < 0 || s.x >= side || s.y < 0 || s.y >= side) return null;
    const copy = { ...s, cleared: s.cleared.slice() };
    if (own(s,'duel')) {
      if (s.version !== 5 || !valid(s)) return null;
      copy.duel = {...s.duel};
      return copy;
    }
    if (copy.version === 4) {
      copy.version = 5;
      // 前五层完全相同。遇到旧六层事件时，只重放之前的事件，以免重复获得两条支路的物资。
      const cut = copy.cleared.findIndex(k => k >= 5 * area);
      if (cut < 0) return valid(copy) ? copy : null;
      if (copy.f < 3 || copy.f >= maps.length || copy.cleared.some(k => !Number.isSafeInteger(k) || k < 0 || k >= grid.length)) return null;
      const back = initial();
      for (const key of copy.cleared.slice(0,cut)) {
        const {f,x,y} = locate(key);
        Object.assign(back,{f,x:x-1,y});
        if (!step(back,x,y).ok) return null;
      }
      if (back.cleared.length !== cut || back.baseAtk !== copy.baseAtk || back.baseDef !== copy.baseDef) return null;
      Object.assign(back,locate(grid.indexOf('V',5*area)),{steps:copy.steps});
      return valid(back) ? back : null;
    }
    if (copy.version === 3) {
      if (copy.f >= 3 && copy.f < maps.length) return fromOldChapter(copy);
      copy.version = 5;
      return valid(copy) ? copy : null;
    }
    if (own(copy, 'version')) return valid(copy) ? copy : null;
    if (copy.cleared.includes(id(1, 2, 10))) return null;
    if (copy.f === 1 && copy.x === 2 && copy.y === 10) {
      // 旧版二楼 C11 是空地，勇士正好站在此格时补领一次黄钥匙。
      copy.cleared.push(id(1, 2, 10));
      copy.keys++;
    }
    if (own(copy, 'level') || own(copy, 'xp')) {
      if (![copy.level,copy.xp,copy.blue,copy.red,copy.seals].every(Number.isSafeInteger)) return null;
      if (copy.f >= 3 && copy.f < maps.length) return fromOldChapter(copy);
      copy.version = 5;
      return valid(copy) ? copy : null;
    }
    const oldFields = ['baseAtk', 'baseDef', 'blue', 'silver', 'seals', 'fire', 'ice'];
    const oldEight = oldFields.every(k => own(copy, k));
    if (!oldEight && oldFields.some(k => own(copy, k))) return null;
    if (s.f < 0 || s.f >= maps.length) return null;
    if (s.f >= 3) return oldEight ? fromOldChapter(s) : null;
    if (s.cleared.some(k => k >= 3 * area)) return null;
    if (oldEight && (s.fire !== 0 || s.ice !== 0 || s.won)) return null;
    // 原三层版的通关画面停在 X 所在格，仍直接衔接新版四层。
    delete copy.silver;
    delete copy.fire;
    delete copy.ice;
    const upgraded = { ...initial(), ...copy };
    if (s.won) {
      if (s.won !== true || s.f !== 2 || s.x !== 6 || s.y !== 2 ||
          s.cleared[s.cleared.length - 1] !== id(2, 6, 2)) return null;
      enterChapter(upgraded);
    }
    return valid(upgraded) ? upgraded : null;
  }

  globalThis.Tower = {
    maps, floors, enemies, names, thresholds, potionHeal: items.p[2], initial, tile, item, enemy,
    damage, critical, criticals, counters, score, path, step, valid, migrate, lesson, practice, rows
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.Tower;
})();
