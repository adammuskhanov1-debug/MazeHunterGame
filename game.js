/* ============================================================
   MAZE HUNTER — ПОЛНЫЙ КОД (3D Raycasting + Враг + Магазин)
   ============================================================ */

// ============================================================
// 1. НАВИГАЦИЯ И МЕНЮ
// ============================================================
const screens = {
  main: document.getElementById('screen-main'),
  campaign: document.getElementById('screen-campaign'),
  endless: document.getElementById('screen-endless'),
  shop: document.getElementById('screen-shop'),
  settings: document.getElementById('screen-settings'),
  game: document.getElementById('screen-game'),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  if (screens[name]) screens[name].classList.add('active');
}

document.querySelectorAll('[data-goto]').forEach(btn => {
  btn.addEventListener('click', () => showScreen(btn.dataset.goto));
});
document.getElementById('btn-exit').addEventListener('click', () => showScreen('main'));

// ============================================================
// 2. КАМПАНИЯ (Выбор уровней)
// ============================================================
const WORLDS = [
  { emoji:'🏭', name:'Заброшенный завод', range:'1–20' },
  { emoji:'🏥', name:'Клиника «Тихий сон»', range:'21–40' },
  { emoji:'🏙️', name:'Ночной город', range:'41–60' },
  { emoji:'🏰', name:'Древние катакомбы', range:'61–80' },
  { emoji:'👾', name:'Космическая станция', range:'81–100' },
];

const worldsList = document.getElementById('worlds-list');
const levelsContainer = document.getElementById('levels-container');
const levelsGrid = document.getElementById('levels-grid');

WORLDS.forEach((w, i) => {
  const card = document.createElement('div');
  card.className = 'world-card';
  card.innerHTML = `<span class="emoji">${w.emoji}</span><div class="name">${w.name}</div><div class="range">Уровни ${w.range}</div>`;
  card.addEventListener('click', () => {
    levelsContainer.style.display = 'block';
    levelsGrid.innerHTML = '';
    const start = i * 20 + 1;
    const end = start + 19;
    for (let lvl = start; lvl <= end; lvl++) {
      const b = document.createElement('div');
      b.className = 'level-btn';
      if (lvl === end) b.classList.add('boss');
      b.textContent = lvl;
      b.addEventListener('click', () => startGame(lvl, i)); // Запуск 3D игры
      levelsGrid.appendChild(b);
    }
  });
  worldsList.appendChild(card);
});

// ============================================================
// 3. БЕСКОНЕЧНЫЙ РЕЖИМ
// ============================================================
const MAPS = [
  { emoji:'🏭', name:'Завод' }, { emoji:'🏥', name:'Клиника' },
  { emoji:'🏙️', name:'Город' }, { emoji:'🏰', name:'Катакомбы' },
  { emoji:'👾', name:'Станция' }, { emoji:'🏜️', name:'Пустыня' },
  { emoji:'🌊', name:'Подводная база' }, { emoji:'🔥', name:'Ад' },
];
const mapsList = document.getElementById('maps-list');
let selectedMap = null;
MAPS.forEach(m => {
  const c = document.createElement('div');
  c.className = 'map-card';
  c.innerHTML = `<span class="emoji">${m.emoji}</span><div class="name">${m.name}</div>`;
  c.addEventListener('click', () => {
    document.querySelectorAll('.map-card').forEach(x => x.classList.remove('selected'));
    c.classList.add('selected');
    selectedMap = m.name;
  });
  mapsList.appendChild(c);
});

let selectedDiff = 'easy';
document.querySelectorAll('.diff-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    selectedDiff = b.dataset.diff;
  });
});

document.getElementById('btn-start-endless').addEventListener('click', () => {
  if (!selectedMap) { alert('Выбери карту!'); return; }
  startGame(1, 0, 'endless', selectedDiff);
});

// ============================================================
// 4. СОХРАНЕНИЯ И МАГАЗИН
// ============================================================
const DEFAULT_SAVE = {
  coins: 1500, ownedWeapons: ['Пистолет'], currentWeapon: 'Пистолет',
  ownedWeaponSkins: [], currentWeaponSkin: null,
  ownedPlayerSkins: ['Стандарт'], currentPlayerSkin: 'Стандарт',
  upgrades: { hp: 0, speed: 0, armor: 0, coins: 0 },
  completedLevels: [], bestEndless: { easy:0, normal:0, hard:0, nightmare:0 },
  settings: { graphics: 'medium', sound: 'on', volume: 70, controls: 'wasd' },
};

function loadSave() {
  try {
    const raw = localStorage.getItem('mazeHunterSave');
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_SAVE));
    return deepMerge(JSON.parse(JSON.stringify(DEFAULT_SAVE)), JSON.parse(raw));
  } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_SAVE)); }
}
function deepMerge(base, extra) {
  for (const k in extra) {
    if (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k])) base[k] = deepMerge(base[k] || {}, extra[k]);
    else base[k] = extra[k];
  }
  return base;
}
let SAVE = loadSave();
function persist() { localStorage.setItem('mazeHunterSave', JSON.stringify(SAVE)); }

const WEAPONS = {
  'Пистолет':  { price:0,    dmg:10,  rate: 300 },
  'Глок-17':   { price:500,  dmg:15,  rate: 200 },
  'Узи':       { price:800,  dmg:12,  rate: 100 },
  'Дробовик':  { price:1200, dmg:40,  rate: 600 },
  'AK':        { price:1800, dmg:22,  rate: 150 },
  'Снайперка': { price:2500, dmg:80,  rate: 900 },
  'РПГ':       { price:4000, dmg:150, rate: 1200 },
  'Плазмаган': { price:5000, dmg:35,  rate: 250 },
};
const WEAPON_SKINS = { 'Золотой':{price:600,color:'#fbbf24'}, 'Неоновый':{price:800,color:'#00e5ff'}, 'Кровавый':{price:1000,color:'#ff2d75'}, 'Радужный':{price:1500,color:'#a855f7'}, 'Ледяной':{price:1200,color:'#7dd3fc'} };
const PLAYER_SKINS = { 'Стандарт':{price:0,color:'#00e5ff'}, 'Ниндзя':{price:700,color:'#1e293b'}, 'Кибер':{price:1200,color:'#a855f7'}, 'Призрак':{price:1600,color:'#e2e8f0'}, 'Золотой':{price:2500,color:'#fbbf24'} };
const UPGRADES = { hp:{name:'+50 HP',max:3,prices:[800,1600,3000]}, speed:{name:'+10% скорость',max:3,prices:[700,1400,2600]}, armor:{name:'+10% броня',max:3,prices:[900,1800,3400]}, coins:{name:'+25% монет',max:3,prices:[600,1200,2400]} };

function refreshCoinDisplays() {
  const shopCoins = document.getElementById('shop-coins'); if (shopCoins) shopCoins.textContent = '💰 ' + SAVE.coins;
  const hudCoins = document.getElementById('hud-coins'); if (hudCoins) hudCoins.textContent = '💰 ' + SAVE.coins;
}
function spendCoins(n) {
  if (SAVE.coins < n) return false;
  SAVE.coins -= n; persist(); refreshCoinDisplays(); return true;
}
function flashNoMoney() {
  const c = document.getElementById('shop-coins'); if (!c) return;
  c.style.color = '#ff2d75'; c.textContent = '💰 Не хватает!';
  setTimeout(() => { c.style.color = '#fbbf24'; refreshCoinDisplays(); }, 700);
}

let currentShopTab = 'weapons';
function renderShop(tab) {
  currentShopTab = tab || currentShopTab;
  const grid = document.getElementById('shop-grid'); grid.innerHTML = '';
  if (currentShopTab === 'weapons') {
    for (const [name, w] of Object.entries(WEAPONS)) {
      const owned = SAVE.ownedWeapons.includes(name), equipped = SAVE.currentWeapon === name;
      const item = document.createElement('div'); item.className = 'shop-item' + (owned ? ' owned' : '');
      item.innerHTML = `<div class="iname">${name}</div><div class="istat">Урон: ${w.dmg}</div><div class="price">${w.price === 0 ? 'Бесплатно' : '💰 ' + w.price}</div><button ${owned ? (equipped ? 'disabled' : '') : ''}>${owned ? (equipped ? 'Экипировано' : 'Экипировать') : 'Купить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (owned) { SAVE.currentWeapon = name; persist(); renderShop(); }
        else if (spendCoins(w.price)) { SAVE.ownedWeapons.push(name); SAVE.currentWeapon = name; persist(); renderShop(); }
        else flashNoMoney();
      });
      grid.appendChild(item);
    }
  } else if (currentShopTab === 'skins-weapon') {
    for (const [name, s] of Object.entries(WEAPON_SKINS)) {
      const owned = SAVE.ownedWeaponSkins.includes(name), equipped = SAVE.currentWeaponSkin === name;
      const item = document.createElement('div'); item.className = 'shop-item' + (owned ? ' owned' : '');
      item.innerHTML = `<div class="iname" style="color:${s.color}">${name}</div><div class="istat">Скин</div><div class="price">💰 ${s.price}</div><button ${owned ? (equipped ? 'disabled' : '') : ''}>${owned ? (equipped ? 'Активен' : 'Применить') : 'Купить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (owned) { SAVE.currentWeaponSkin = name; persist(); renderShop(); }
        else if (spendCoins(s.price)) { SAVE.ownedWeaponSkins.push(name); SAVE.currentWeaponSkin = name; persist(); renderShop(); }
        else flashNoMoney();
      });
      grid.appendChild(item);
    }
  } else if (currentShopTab === 'skins-player') {
    for (const [name, s] of Object.entries(PLAYER_SKINS)) {
      const owned = SAVE.ownedPlayerSkins.includes(name), equipped = SAVE.currentPlayerSkin === name;
      const item = document.createElement('div'); item.className = 'shop-item' + (owned ? ' owned' : '');
      item.innerHTML = `<div class="iname" style="color:${s.color}">${name}</div><div class="istat">Скин</div><div class="price">💰 ${s.price}</div><button ${owned ? (equipped ? 'disabled' : '') : ''}>${owned ? (equipped ? 'Активен' : 'Применить') : 'Купить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (owned) { SAVE.currentPlayerSkin = name; persist(); renderShop(); }
        else if (spendCoins(s.price)) { SAVE.ownedPlayerSkins.push(name); SAVE.currentPlayerSkin = name; persist(); renderShop(); }
        else flashNoMoney();
      });
      grid.appendChild(item);
    }
  } else if (currentShopTab === 'upgrades') {
    for (const [key, u] of Object.entries(UPGRADES)) {
      const lvl = SAVE.upgrades[key] || 0, maxed = lvl >= u.max, price = maxed ? 0 : u.prices[lvl];
      const item = document.createElement('div'); item.className = 'shop-item' + (maxed ? ' owned' : '');
      item.innerHTML = `<div class="iname">${u.name}</div><div class="istat">Уровень: ${lvl}/${u.max}</div><div class="price">${maxed ? 'МАКС' : '💰 ' + price}</div><button ${maxed ? 'disabled' : ''}>${maxed ? 'Максимум' : 'Улучшить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (maxed) return;
        if (spendCoins(price)) { SAVE.upgrades[key] = lvl + 1; persist(); renderShop(); } else flashNoMoney();
      });
      grid.appendChild(item);
    }
  }
  refreshCoinDisplays();
}

document.querySelectorAll('.shop-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active'); renderShop(tab.dataset.tab);
  });
});

function applySettingsToUI() {
  const s = SAVE.settings;
  if (document.getElementById('set-graphics')) document.getElementById('set-graphics').value = s.graphics;
  if (document.getElementById('set-sound')) document.getElementById('set-sound').value = s.sound;
  if (document.getElementById('set-volume')) document.getElementById('set-volume').value = s.volume;
  if (document.getElementById('set-controls')) document.getElementById('set-controls').value = s.controls;
}
document.getElementById('set-graphics')?.addEventListener('change', e => { SAVE.settings.graphics = e.target.value; persist(); });
document.getElementById('set-sound')?.addEventListener('change', e => { SAVE.settings.sound = e.target.value; persist(); });
document.getElementById('set-volume')?.addEventListener('input', e => { SAVE.settings.volume = +e.target.value; persist(); });
document.getElementById('set-controls')?.addEventListener('change', e => { SAVE.settings.controls = e.target.value; persist(); });
document.getElementById('btn-reset')?.addEventListener('click', () => {
  if (confirm('Сбросить весь прогресс?')) { localStorage.removeItem('mazeHunterSave'); SAVE = loadSave(); persist(); applySettingsToUI(); renderShop(); refreshCoinDisplays(); alert('Сброшено.'); }
});
document.querySelector('[data-goto="shop"]')?.addEventListener('click', () => renderShop(currentShopTab));
applySettingsToUI(); renderShop('weapons'); refreshCoinDisplays();

// ============================================================
// 5. 3D ДВИЖОК (RAYCASTING) И ИГРА
// ============================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const hpBar = document.getElementById('hp-bar');
const hpText = document.getElementById('hp-text');

let G = null; // Игра
let gameLoopId = null;
const FOV = Math.PI / 3; // Угол обзора
const NUM_RAYS = 300; // Количество лучей

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function generateMaze(w, h) {
  const grid = Array(h).fill().map(() => Array(w).fill(1));
  const stack = [];
  let cx = 1, cy = 1;
  grid[cy][cx] = 0;
  const dirs = [ [0, -2], [2, 0], [0, 2], [-2, 0] ];
  while (true) {
    const neighbors = [];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx > 0 && nx < w-1 && ny > 0 && ny < h-1 && grid[ny][nx] === 1) neighbors.push({ x: nx, y: ny, dx, dy });
    }
    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[cy + next.dy/2][cx + next.dx/2] = 0;
      grid[next.y][next.x] = 0;
      stack.push({ x: cx, y: cy });
      cx = next.x; cy = next.y;
    } else if (stack.length > 0) {
      const last = stack.pop(); cx = last.x; cy = last.y;
    } else break;
  }
  return grid;
}

function startGame(level, worldIndex, mode = 'campaign', diff = 'easy') {
  showScreen('game');
  hud.classList.add('active');
  
  const worldColors = ['#1e293b', '#334155', '#1e1b4b', '#451a03', '#020617'];
  const wallColor = worldColors[worldIndex % 5] || '#1e293b';

  const mapW = 15 + Math.floor(level / 5); 
  const mapH = 15 + Math.floor(level / 5);
  const maze = generateMaze(mapW, mapH);

  const pX = 1.5, pY = 1.5;
  const enemies = [];
  let spawned = 0;
  while (spawned < 3) {
    const ex = Math.floor(Math.random() * (mapW - 2)) + 1;
    const ey = Math.floor(Math.random() * (mapH - 2)) + 1;
    if (maze[ey][ex] === 0 && (ex > 5 || ey > 5)) {
      enemies.push({ x: ex + 0.5, y: ey + 0.5, hp: 50 + level * 5, type: 'guard', lastAttack: 0 });
      spawned++;
    }
  }

  G = {
    level, mode, diff, mapW, mapH, maze, wallColor, enemies,
    player: {
      x: pX, y: pY, angle: 0,
      hp: 200 + (SAVE.upgrades.hp * 50), 
      maxHp: 200 + (SAVE.upgrades.hp * 50),
      speed: 3.0 + (SAVE.upgrades.speed * 0.3),
    },
    keys: {},
    mouse: { down: false },
    bullets: [],
    lastShot: 0,
    lastTime: performance.now()
  };
  
  window.onkeydown = (e) => { G.keys[e.code] = true; };
  window.onkeyup = (e) => { G.keys[e.code] = false; };
  canvas.onmousedown = () => { G.mouse.down = true; };
  canvas.onmouseup = () => { G.mouse.down = false; };
  
  canvas.requestPointerLock = canvas.requestPointerLock || canvas.mozRequestPointerLock;
  canvas.onclick = () => { canvas.requestPointerLock(); };
  document.onmousemove = (e) => {
    if (document.pointerLockElement === canvas) {
      G.player.angle += e.movementX * 0.002;
    }
  };

  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  G.lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function gameLoop(time) {
  if (!G) return;
  const dt = Math.min((time - G.lastTime) / 1000, 0.05);
  G.lastTime = time;
  updateGame(dt, time);
  draw3D();
  gameLoopId = requestAnimationFrame(gameLoop);
}

function updateGame(dt, time) {
  const p = G.player;
  
  let moveX = 0, moveY = 0;
  const ctrl = SAVE.settings.controls;
  const up = ctrl === 'wasd' ? 'KeyW' : 'ArrowUp';
  const down = ctrl === 'wasd' ? 'KeyS' : 'ArrowDown';
  const left = ctrl === 'wasd' ? 'KeyA' : 'ArrowLeft';
  const right = ctrl === 'wasd' ? 'KeyD' : 'ArrowRight';

  if (G.keys[up]) { moveX += Math.cos(p.angle); moveY += Math.sin(p.angle); }
  if (G.keys[down]) { moveX -= Math.cos(p.angle); moveY -= Math.sin(p.angle); }
  if (G.keys[left]) { moveX += Math.cos(p.angle - Math.PI/2); moveY += Math.sin(p.angle - Math.PI/2); }
  if (G.keys[right]) { moveX += Math.cos(p.angle + Math.PI/2); moveY += Math.sin(p.angle + Math.PI/2); }

  const nextX = p.x + moveX * p.speed * dt;
  const nextY = p.y + moveY * p.speed * dt;
  if (G.maze[Math.floor(nextY)]?.[Math.floor(p.x)] !== 1) p.y = nextY;
  if (G.maze[Math.floor(p.y)]?.[Math.floor(nextX)] !== 1) p.x = nextX;

  if (G.mouse.down && time > G.lastShot) {
    const w = WEAPONS[SAVE.currentWeapon];
    G.lastShot = time + w.rate;
    
    let hit = false;
    for (let enemy of G.enemies) {
      const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
      const angleToEnemy = Math.atan2(enemy.y - p.y, enemy.x - p.x);
      let angleDiff = angleToEnemy - p.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      
      if (dist < 15 && Math.abs(angleDiff) < 0.15) {
        enemy.hp -= w.dmg;
        hit = true;
        if (enemy.hp <= 0) {
          enemy.dead = true;
          SAVE.coins += 50;
          persist(); refreshCoinDisplays();
        }
        break;
      }
    }
    G.enemies = G.enemies.filter(e => !e.dead);
  }

  for (let enemy of G.enemies) {
    const dx = p.x - enemy.x;
    const dy = p.y - enemy.y;
    const dist = Math.hypot(dx, dy);
    
    if (dist > 1.2) {
      const angle = Math.atan2(dy, dx);
      const speed = 1.5 * (G.diff === 'nightmare' ? 2 : 1);
      const nextEx = enemy.x + Math.cos(angle) * speed * dt;
      const nextEy = enemy.y + Math.sin(angle) * speed * dt;
      
      if (G.maze[Math.floor(nextEy)]?.[Math.floor(enemy.x)] !== 1) enemy.y = nextEy;
      if (G.maze[Math.floor(enemy.y)]?.[Math.floor(nextEx)] !== 1) enemy.x = nextEx;
    } else {
      if (time > enemy.lastAttack + 1000) {
        enemy.lastAttack = time;
        p.hp -= 10;
      }
    }
  }

  hpBar.style.width = Math.max(0, (p.hp / p.maxHp * 100)) + '%';
  hpText.textContent = `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`;
  
  if (p.hp <= 0) {
    cancelAnimationFrame(gameLoopId);
    document.exitPointerLock();
    alert('Ты погиб!');
    showScreen('main');
    hud.classList.remove('active');
    G = null;
  }
}

function draw3D() {
  const p = G.player;
  
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, canvas.height / 2, canvas.width, canvas.height / 2);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height / 2);

  const rectW = canvas.width / NUM_RAYS;

  for (let i = 0; i < NUM_RAYS; i++) {
    const rayAngle = p.angle - (FOV / 2) + (i / NUM_RAYS) * FOV;
    let distance = castRay(p.x, p.y, rayAngle);
    distance *= Math.cos(rayAngle - p.angle);

    const wallHeight = Math.min(canvas.height, canvas.height / distance);
    const yOffset = (canvas.height - wallHeight) / 2;

    let shade = Math.max(0.2, 1 - distance / 15);
    ctx.fillStyle = adjustColor(G.wallColor, shade);
    ctx.fillRect(i * rectW, yOffset, rectW + 1, wallHeight);
  }

  drawEnemies(p);
  drawWeapon();
}

function castRay(px, py, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let dist = 0;
  const step = 0.05;
  
  while (dist < 20) {
    dist += step;
    const x = px + cos * dist;
    const y = py + sin * dist;
    const mapX = Math.floor(x);
    const mapY = Math.floor(y);
    
    if (mapX < 0 || mapX >= G.mapW || mapY < 0 || mapY >= G.mapH) return dist;
    if (G.maze[mapY][mapX] === 1) return dist;
  }
  return 20;
}

function drawEnemies(p) {
  for (let enemy of G.enemies) {
    const dx = enemy.x - p.x;
    const dy = enemy.y - p.y;
    const dist = Math.hypot(dx, dy);
    let angle = Math.atan2(dy, dx);
    
    let diff = angle - p.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    if (Math.abs(diff) < FOV / 2 + 0.2) {
      const wallDist = castRay(p.x, p.y, angle);
      if (dist < wallDist) {
        const screenX = (canvas.width / 2) + (diff / (FOV / 2)) * (canvas.width / 2);
        const size = Math.min(canvas.height, canvas.height / dist);
        const yOffset = (canvas.height - size) / 2;

        ctx.fillStyle = '#ff2d75';
        ctx.fillRect(screenX - size/4, yOffset + size*0.2, size/2, size*0.8);
        
        ctx.fillStyle = '#ffb3c6';
        ctx.beginPath();
        ctx.arc(screenX, yOffset + size*0.2, size/6, 0, Math.PI*2);
        ctx.fill();

        ctx.fillStyle = 'red';
        ctx.fillRect(screenX - size/4, yOffset, size/2, size*0.05);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(screenX - size/4, yOffset, (size/2) * Math.max(0, enemy.hp / 50), size*0.05);
      }
    }
  }
}

function drawWeapon() {
  const w = canvas.width;
  const h = canvas.height;
  
  let color = '#333';
  if (SAVE.currentWeaponSkin && WEAPON_SKINS[SAVE.currentWeaponSkin]) {
    color = WEAPON_SKINS[SAVE.currentWeaponSkin].color;
  }

  ctx.save();
  ctx.translate(w / 2 + 50, h);
  
  ctx.fillStyle = color;
  ctx.fillRect(-40, -100, 80, 100);
  ctx.fillStyle = '#222';
  ctx.fillRect(-50, -60, 100, 60);
  
  ctx.fillStyle = 'rgba(0, 229, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(-50, -h/2, 5, 0, Math.PI*2);
  ctx.fill();
  
  ctx.restore();
}

function adjustColor(hex, factor) {
  let r = parseInt(hex.substring(1, 3), 16);
  let g = parseInt(hex.substring(3, 5), 16);
  let b = parseInt(hex.substring(5, 7), 16);
  r = Math.floor(r * factor);
  g = Math.floor(g * factor);
  b = Math.floor(b * factor);
  return `rgb(${r},${g},${b})`;
}
